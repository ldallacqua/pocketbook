"use server";

import {
  type BusinessDate,
  type DomainErrorCode,
  isDomainError,
  type PaymentMethod,
  type UpdateTransactionInput,
} from "@pocketbook/core";
import {
  countTransactions,
  createTransaction,
  createTransfer,
  deleteTransaction,
  OWNER,
  undoOperation,
  updateTransaction,
  type WriteContext,
} from "@pocketbook/core/server";
import { revalidatePath } from "next/cache";
import { getDb } from "@/server/db";
import { requireOwner } from "@/server/session";

// Server actions behind the transaction screens. Each one checks the session, calls core (which
// validates everything and records the operation) and answers with plain data: an error code the
// UI turns into kind words, never a stack trace.

export type ActionResult<T extends object = object> =
  | ({ ok: true } & T)
  | { ok: false; code: DomainErrorCode | "unexpected" };

export type NewEntry =
  | {
      type: "expense" | "income";
      accountId: string;
      amountCents: number;
      categoryId: string | null;
      paymentMethod: PaymentMethod | null;
      occurredOn: BusinessDate;
      description: string;
    }
  | {
      type: "transfer";
      fromAccountId: string;
      toAccountId: string;
      amountCents: number;
      occurredOn: BusinessDate;
      description: string;
    };

async function ownerContext(): Promise<WriteContext> {
  await requireOwner();
  return { db: getDb(), actor: OWNER, source: "manual" };
}

async function attempt<T extends object>(work: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { ok: true, ...(await work()) };
  } catch (error) {
    if (isDomainError(error)) return { ok: false, code: error.code };
    console.error(error);
    return { ok: false, code: "unexpected" };
  }
}

const refreshEverything = () => revalidatePath("/", "layout");

/**
 * Saves a quick-add entry. The idempotency key comes from the sheet, so "Tentar de novo" after a
 * lost answer never writes twice. The client refreshes the page itself once it has the new id, so
 * the optimistic row and the saved one line up (see the quick-add provider).
 */
export async function createEntry(
  entry: NewEntry,
  idempotencyKey: string,
): Promise<ActionResult<{ operationId: string; transactionId: string; first: boolean }>> {
  const ctx = await ownerContext();
  return attempt(async () => {
    if (entry.type === "transfer") {
      const { operationId, result } = await createTransfer(
        ctx,
        {
          fromAccountId: entry.fromAccountId,
          toAccountId: entry.toAccountId,
          amountCents: entry.amountCents,
          occurredOn: entry.occurredOn,
          description: entry.description,
        },
        { idempotencyKey },
      );
      return { operationId, transactionId: result.fromTransactionId, first: false };
    }
    const { operationId, replayed, result } = await createTransaction(
      ctx,
      {
        kind: entry.type,
        accountId: entry.accountId,
        amountCents: entry.amountCents,
        categoryId: entry.categoryId,
        paymentMethod: entry.paymentMethod,
        occurredOn: entry.occurredOn,
        description: entry.description,
      },
      { idempotencyKey },
    );
    const first =
      entry.type === "expense" && !replayed && (await countTransactions(ctx.db, "expense")) === 1;
    return { operationId, transactionId: result.transaction.id, first };
  });
}

export async function updateEntry(
  input: UpdateTransactionInput,
): Promise<ActionResult<{ operationId: string }>> {
  const ctx = await ownerContext();
  const result = await attempt(async () => {
    const { operationId } = await updateTransaction(ctx, input);
    return { operationId };
  });
  refreshEverything();
  return result;
}

export async function deleteEntry(id: string): Promise<ActionResult<{ operationId: string }>> {
  const ctx = await ownerContext();
  const result = await attempt(async () => {
    const { operationId } = await deleteTransaction(ctx, { id });
    return { operationId };
  });
  refreshEverything();
  return result;
}

export async function undoEntryOperation(operationId: string): Promise<ActionResult> {
  const ctx = await ownerContext();
  const result = await attempt(async () => {
    await undoOperation(ctx, { operationId });
    return {};
  });
  refreshEverything();
  return result;
}
