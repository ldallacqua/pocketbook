import { type AccountRow, accounts, type Executor, transactions } from "@pocketbook/db";
import { and, asc, eq, getTableColumns, inArray, isNull, max, ne, sql } from "drizzle-orm";
import { todayBusinessDate } from "../dates";
import { newId } from "../ids";
import {
  type CreateAccountInput,
  createAccountInput,
  type IdInput,
  idInput,
  parseInput,
  type UpdateAccountInput,
  updateAccountInput,
} from "../inputs";
import type { WriteContext, WriteOptions } from "../operations/context";
import { runOperation } from "../operations/run";
import { assertId, centsFromSql } from "../read-helpers";

export type AccountWithBalance = AccountRow & { balanceCents: number };

/**
 * Adds an account. A non-zero opening balance becomes an `adjustment` entry marked
 * `opening_balance`, so a balance is always just the sum of its posted entries.
 */
export async function createAccount(
  ctx: WriteContext,
  input: CreateAccountInput,
  options: WriteOptions = {},
) {
  const data = parseInput(createAccountInput, input);
  return runOperation(
    ctx,
    { kind: "account.create", params: { name: data.name }, request: input },
    options,
    async (op) => {
      const [last] = await op.tx
        .select({ value: max(accounts.sortOrder) })
        .from(accounts)
        .where(isNull(accounts.deletedAt));
      const account = await op.insert("account", {
        id: newId(),
        name: data.name,
        type: data.type,
        currency: data.currency,
        institution: data.institution ?? null,
        sortOrder: (last?.value ?? -1) + 1,
      });
      let openingTransactionId: string | null = null;
      if (data.openingBalanceCents !== 0) {
        const opening = await op.insert("transaction", {
          id: newId(),
          accountId: account.id,
          currency: account.currency,
          kind: "adjustment",
          amountCents: data.openingBalanceCents,
          occurredOn: data.openingDate ?? todayBusinessDate(),
          systemKey: "opening_balance",
          source: ctx.source,
        });
        openingTransactionId = opening.id;
      }
      return { account, openingTransactionId };
    },
  );
}

/** Renames, reorders, archives or unarchives. Currency and type never change. */
export async function updateAccount(
  ctx: WriteContext,
  input: UpdateAccountInput,
  options: WriteOptions = {},
) {
  const data = parseInput(updateAccountInput, input);
  return runOperation(
    ctx,
    { kind: "account.update", params: { id: data.id }, request: input },
    options,
    async (op) => {
      const current = await op.get("account", data.id);
      const archivedAt =
        data.archived === undefined
          ? undefined
          : data.archived
            ? (current.archivedAt ?? new Date().toISOString())
            : null;
      const account = await op.update("account", data.id, {
        name: data.name,
        institution: data.institution,
        sortOrder: data.sortOrder,
        archivedAt,
      });
      return { account };
    },
  );
}

/**
 * Deletes an account with all its entries. A transfer goes as a whole: its leg in the other
 * account is deleted too. Everything is soft-deleted and comes back with undo.
 */
export async function deleteAccount(ctx: WriteContext, input: IdInput, options: WriteOptions = {}) {
  const { id } = parseInput(idInput, input);
  return runOperation(
    ctx,
    { kind: "account.delete", params: { id }, request: input },
    options,
    async (op) => {
      await op.get("account", id);
      const own = await op.tx
        .select({ id: transactions.id, transferGroupId: transactions.transferGroupId })
        .from(transactions)
        .where(and(eq(transactions.accountId, id), isNull(transactions.deletedAt)))
        .orderBy(asc(transactions.id));
      const groups = [...new Set(own.flatMap((row) => row.transferGroupId ?? []))];
      const otherLegs =
        groups.length === 0
          ? []
          : await op.tx
              .select({ id: transactions.id })
              .from(transactions)
              .where(
                and(
                  inArray(transactions.transferGroupId, groups),
                  ne(transactions.accountId, id),
                  isNull(transactions.deletedAt),
                ),
              )
              .orderBy(asc(transactions.id));
      // Entries first, the account last: undo then restores the account before its entries.
      for (const row of [...own, ...otherLegs]) await op.softDelete("transaction", row.id);
      await op.softDelete("account", id);
      return { accountId: id, deletedTransactions: own.length + otherLegs.length };
    },
  );
}

const balance = sql<number>`coalesce(sum(${transactions.amountCents}) filter (where ${transactions.status} = 'posted'), 0)`;

function accountsWithBalance(db: Executor) {
  return db
    .select({ ...getTableColumns(accounts), balanceCents: balance.mapWith(centsFromSql) })
    .from(accounts)
    .leftJoin(
      transactions,
      and(eq(transactions.accountId, accounts.id), isNull(transactions.deletedAt)),
    )
    .groupBy(accounts.id)
    .$dynamic();
}

/** Accounts with their balance: the sum of posted, not deleted entries. */
export async function listAccounts(
  db: Executor,
  options: { includeArchived?: boolean } = {},
): Promise<AccountWithBalance[]> {
  return accountsWithBalance(db)
    .where(
      and(
        isNull(accounts.deletedAt),
        options.includeArchived ? undefined : isNull(accounts.archivedAt),
      ),
    )
    .orderBy(asc(accounts.sortOrder), asc(accounts.id));
}

export async function getAccount(db: Executor, id: string): Promise<AccountWithBalance | null> {
  const [row] = await accountsWithBalance(db).where(
    and(eq(accounts.id, assertId(id)), isNull(accounts.deletedAt)),
  );
  return row ?? null;
}
