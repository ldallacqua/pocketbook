import {
  type Executor,
  type TransactionKind,
  type TransactionRow,
  type TransactionStatus,
  transactions,
} from "@pocketbook/db";
import { and, asc, desc, eq, gte, ilike, isNull, lte, sql } from "drizzle-orm";
import { type BusinessDate, isBusinessDate } from "../dates";
import { DomainError } from "../errors";
import { newId } from "../ids";
import {
  type CreateTransactionInput,
  type CreateTransferInput,
  createTransactionInput,
  createTransferInput,
  type IdInput,
  idInput,
  parseInput,
  type UpdateTransactionInput,
  updateTransactionInput,
} from "../inputs";
import type { WriteContext, WriteOptions } from "../operations/context";
import type { OperationScope } from "../operations/run";
import { runOperation } from "../operations/run";
import { decodeCursor, encodeCursor, likePattern } from "../read-helpers";

/** Same account, day and signed amount: what makes two entries likely duplicates on import. */
export function dedupeKey(occurredOn: BusinessDate, amountCents: number): string {
  return `${occurredOn}|${amountCents}`;
}

function signed(kind: TransactionKind, magnitudeOrSigned: number): number {
  return kind === "expense" ? -Math.abs(magnitudeOrSigned) : magnitudeOrSigned;
}

async function liveAccount(op: OperationScope, id: string) {
  const account = await op.get("account", id);
  if (account.archivedAt) {
    throw new DomainError("validation", "This account is archived; unarchive it first", { id });
  }
  return account;
}

/** Income needs an income category, an expense an expense category; adjustments take any. */
async function resolveCategory(
  op: OperationScope,
  categoryId: string | null | undefined,
  kind: TransactionKind,
): Promise<string | null> {
  if (!categoryId) return null;
  const category = await op.get("category", categoryId);
  if ((kind === "income" || kind === "expense") && category.kind !== kind) {
    throw new DomainError("validation", `This is not an ${kind} category`, { categoryId, kind });
  }
  return category.id;
}

/** Records income, an expense or a balance adjustment. Expenses are stored negative. */
export async function createTransaction(
  ctx: WriteContext,
  input: CreateTransactionInput,
  options: WriteOptions = {},
) {
  const data = parseInput(createTransactionInput, input);
  const amountCents = signed(data.kind, data.amountCents);
  return runOperation(
    ctx,
    {
      kind: "transaction.create",
      params: { kind: data.kind, amountCents, description: data.description },
      request: input,
    },
    options,
    async (op) => {
      const account = await liveAccount(op, data.accountId);
      const categoryId = await resolveCategory(op, data.categoryId, data.kind);
      if (data.externalId) {
        const [existing] = await op.tx
          .select({ id: transactions.id })
          .from(transactions)
          .where(
            and(
              eq(transactions.source, ctx.source),
              eq(transactions.accountId, account.id),
              eq(transactions.externalId, data.externalId),
            ),
          );
        if (existing) {
          throw new DomainError("duplicate", "This entry was already imported", {
            externalId: data.externalId,
            transactionId: existing.id,
          });
        }
      }
      const transaction = await op.insert("transaction", {
        id: newId(),
        accountId: account.id,
        currency: account.currency,
        kind: data.kind,
        status: data.status,
        amountCents,
        occurredOn: data.occurredOn,
        description: data.description,
        notes: data.notes ?? null,
        categoryId,
        paymentMethod: data.paymentMethod ?? null,
        source: ctx.source,
        externalId: data.externalId ?? null,
        dedupeKey: dedupeKey(data.occurredOn, amountCents),
      });
      return { transaction };
    },
  );
}

/**
 * Moves money between two accounts of the same currency: two linked entries, negative in the
 * source and positive in the destination. BRL ↔ USD is an FX conversion, not a transfer.
 */
export async function createTransfer(
  ctx: WriteContext,
  input: CreateTransferInput,
  options: WriteOptions = {},
) {
  const data = parseInput(createTransferInput, input);
  return runOperation(
    ctx,
    {
      kind: "transfer.create",
      params: { amountCents: data.amountCents, description: data.description },
      request: input,
    },
    options,
    async (op) => {
      // Lock in a fixed order so two opposite transfers cannot deadlock.
      const [firstId, secondId] = [data.fromAccountId, data.toAccountId].sort();
      const first = await liveAccount(op, firstId as string);
      const second = await liveAccount(op, secondId as string);
      const from = first.id === data.fromAccountId ? first : second;
      const to = from === first ? second : first;
      if (from.currency !== to.currency) {
        throw new DomainError(
          "currency_mismatch",
          "Both accounts of a transfer use the same currency; BRL ↔ USD is a conversion",
          { from: from.currency, to: to.currency },
        );
      }
      const transferGroupId = newId();
      const common = {
        kind: "transfer" as const,
        currency: from.currency,
        status: data.status,
        occurredOn: data.occurredOn,
        description: data.description,
        notes: data.notes ?? null,
        paymentMethod: data.paymentMethod ?? null,
        transferGroupId,
        source: ctx.source,
      };
      const out = await op.insert("transaction", {
        ...common,
        id: newId(),
        accountId: from.id,
        amountCents: -data.amountCents,
        dedupeKey: dedupeKey(data.occurredOn, -data.amountCents),
      });
      const into = await op.insert("transaction", {
        ...common,
        id: newId(),
        accountId: to.id,
        amountCents: data.amountCents,
        dedupeKey: dedupeKey(data.occurredOn, data.amountCents),
      });
      return { transferGroupId, fromTransactionId: out.id, toTransactionId: into.id };
    },
  );
}

async function transferLegs(op: OperationScope, transferGroupId: string) {
  return op.tx
    .select()
    .from(transactions)
    .where(and(eq(transactions.transferGroupId, transferGroupId), isNull(transactions.deletedAt)))
    .orderBy(asc(transactions.id))
    .for("update");
}

/** Edits an entry. On a transfer, amount, date and texts change on both legs together. */
export async function updateTransaction(
  ctx: WriteContext,
  input: UpdateTransactionInput,
  options: WriteOptions = {},
) {
  const data = parseInput(updateTransactionInput, input);
  return runOperation(
    ctx,
    { kind: "transaction.update", params: { id: data.id }, request: input },
    options,
    async (op) => {
      const current = await op.get("transaction", data.id);
      const shared = {
        occurredOn: data.occurredOn,
        description: data.description,
        notes: data.notes,
        paymentMethod: data.paymentMethod,
        status: data.status,
      };

      if (current.kind === "transfer") {
        if (data.kind || data.accountId || data.categoryId) {
          throw new DomainError(
            "validation",
            "A transfer keeps its kind, accounts and no category; delete it and create a new one",
            { id: data.id },
          );
        }
        if (data.amountCents !== undefined && data.amountCents < 0) {
          throw new DomainError("validation", "Send the transfer amount as a positive number");
        }
        const legs = await transferLegs(op, current.transferGroupId as string);
        let updated = current;
        for (const leg of legs) {
          const sign = leg.amountCents < 0 ? -1 : 1;
          const amountCents =
            data.amountCents === undefined ? leg.amountCents : sign * data.amountCents;
          const row = await op.update("transaction", leg.id, {
            ...shared,
            amountCents,
            dedupeKey: dedupeKey(data.occurredOn ?? leg.occurredOn, amountCents),
          });
          if (leg.id === current.id) updated = row;
        }
        return { transaction: updated };
      }

      if (data.kind && current.kind === "adjustment") {
        throw new DomainError("validation", "An adjustment keeps its kind", { id: data.id });
      }
      const kind = data.kind ?? current.kind;
      let amountCents = current.amountCents;
      if (data.amountCents !== undefined) {
        if (kind !== "adjustment" && data.amountCents < 0) {
          throw new DomainError("validation", "Send the amount as a positive number");
        }
        amountCents = signed(kind, data.amountCents);
      } else if (kind !== current.kind) {
        amountCents = -current.amountCents;
      }

      let accountId = current.accountId;
      if (data.accountId && data.accountId !== current.accountId) {
        const account = await liveAccount(op, data.accountId);
        if (account.currency !== current.currency) {
          throw new DomainError("currency_mismatch", "The new account uses another currency", {
            from: current.currency,
            to: account.currency,
          });
        }
        accountId = account.id;
      }

      let categoryId = current.categoryId;
      if (data.categoryId !== undefined) {
        categoryId = await resolveCategory(op, data.categoryId, kind);
      } else if (kind !== current.kind && categoryId) {
        // Switching income ↔ expense drops a category of the other kind.
        const category = await op.get("category", categoryId);
        if (category.kind !== kind) categoryId = null;
      }

      const transaction = await op.update("transaction", current.id, {
        ...shared,
        kind,
        amountCents,
        accountId,
        categoryId,
        dedupeKey: dedupeKey(data.occurredOn ?? current.occurredOn, amountCents),
      });
      return { transaction };
    },
  );
}

/** Deletes an entry (both legs of a transfer). Soft delete: undo brings it back. */
export async function deleteTransaction(
  ctx: WriteContext,
  input: IdInput,
  options: WriteOptions = {},
) {
  const { id } = parseInput(idInput, input);
  return runOperation(
    ctx,
    { kind: "transaction.delete", params: { id }, request: input },
    options,
    async (op) => {
      const current = await op.get("transaction", id);
      const rows = current.transferGroupId
        ? await transferLegs(op, current.transferGroupId)
        : [current];
      for (const row of rows) await op.softDelete("transaction", row.id);
      return { deletedIds: rows.map((row) => row.id) };
    },
  );
}

export type TransactionFilter = {
  accountId?: string;
  /** A category id, or null for "A classificar" (income and expenses without a category). */
  categoryId?: string | null;
  kind?: TransactionKind;
  status?: TransactionStatus;
  from?: BusinessDate;
  to?: BusinessDate;
  search?: string;
  /** 1 to 200, default 50. */
  limit?: number;
  cursor?: string;
};

export type TransactionPage = { items: TransactionRow[]; nextCursor: string | null };

/** Newest first (by business date, then creation order), paginated with a cursor. */
export async function listTransactions(
  db: Executor,
  filter: TransactionFilter = {},
): Promise<TransactionPage> {
  const limit = Math.min(Math.max(filter.limit ?? 50, 1), 200);
  for (const date of [filter.from, filter.to]) {
    if (date !== undefined && !isBusinessDate(date)) {
      throw new DomainError("validation", "Invalid date filter", { date });
    }
  }
  const cursor = filter.cursor ? decodeCursor(filter.cursor) : undefined;
  const search = filter.search?.trim();
  const t = transactions;

  const rows = await db
    .select()
    .from(t)
    .where(
      and(
        isNull(t.deletedAt),
        filter.accountId ? eq(t.accountId, filter.accountId) : undefined,
        filter.categoryId === null
          ? and(isNull(t.categoryId), sql`${t.kind} in ('income', 'expense')`)
          : filter.categoryId
            ? eq(t.categoryId, filter.categoryId)
            : undefined,
        filter.kind ? eq(t.kind, filter.kind) : undefined,
        filter.status ? eq(t.status, filter.status) : undefined,
        filter.from ? gte(t.occurredOn, filter.from) : undefined,
        filter.to ? lte(t.occurredOn, filter.to) : undefined,
        search ? ilike(t.description, likePattern(search)) : undefined,
        cursor ? sql`(${t.occurredOn}, ${t.id}) < (${cursor.date}, ${cursor.id})` : undefined,
      ),
    )
    .orderBy(desc(t.occurredOn), desc(t.id))
    .limit(limit + 1);

  const items = rows.slice(0, limit);
  const last = items.at(-1);
  return {
    items,
    nextCursor: rows.length > limit && last ? encodeCursor(last.occurredOn, last.id) : null,
  };
}

export async function getTransaction(db: Executor, id: string): Promise<TransactionRow | null> {
  const [row] = await db
    .select()
    .from(transactions)
    .where(and(eq(transactions.id, id), isNull(transactions.deletedAt)));
  return row ?? null;
}
