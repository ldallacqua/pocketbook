// Rules that keep live rows pointing at live rows. Services and undo both go through them.
import {
  accounts,
  categories,
  type Transaction,
  type TransactionRow,
  transactions,
} from "@pocketbook/db";
import { and, count, eq, isNull } from "drizzle-orm";
import { DomainError } from "../errors";

async function liveTransactionCount(tx: Transaction, where: ReturnType<typeof eq>) {
  const [row] = await tx
    .select({ total: count() })
    .from(transactions)
    .where(and(where, isNull(transactions.deletedAt)));
  return row?.total ?? 0;
}

/** A category in use stays: the owner archives it or moves its entries first. */
export async function assertCategoryDeletable(tx: Transaction, categoryId: string): Promise<void> {
  const total = await liveTransactionCount(tx, eq(transactions.categoryId, categoryId));
  if (total > 0) {
    throw new DomainError("in_use", "This category still has entries", {
      entity: "category",
      id: categoryId,
      transactions: total,
    });
  }
}

/** Only an empty account can disappear (deleteAccount removes its entries first). */
export async function assertAccountEmpty(tx: Transaction, accountId: string): Promise<void> {
  const total = await liveTransactionCount(tx, eq(transactions.accountId, accountId));
  if (total > 0) {
    throw new DomainError("in_use", "This account still has entries", {
      entity: "account",
      id: accountId,
      transactions: total,
    });
  }
}

/** A live transaction needs a live account and, when categorized, a live category. */
export async function assertTransactionReferencesLive(
  tx: Transaction,
  row: Pick<TransactionRow, "id" | "accountId" | "categoryId">,
): Promise<void> {
  const [account] = await tx
    .select({ id: accounts.id })
    .from(accounts)
    .where(and(eq(accounts.id, row.accountId), isNull(accounts.deletedAt)));
  if (!account) {
    throw new DomainError("not_found", "The account of this entry was deleted", {
      entity: "account",
      id: row.accountId,
      transactionId: row.id,
    });
  }
  if (row.categoryId) {
    const [category] = await tx
      .select({ id: categories.id })
      .from(categories)
      .where(and(eq(categories.id, row.categoryId), isNull(categories.deletedAt)));
    if (!category) {
      throw new DomainError("not_found", "The category of this entry was deleted", {
        entity: "category",
        id: row.categoryId,
        transactionId: row.id,
      });
    }
  }
}
