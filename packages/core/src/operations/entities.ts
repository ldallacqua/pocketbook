import {
  type AccountRow,
  accounts,
  type CategoryRow,
  categories,
  type EntityType,
  type TransactionRow,
  transactions,
} from "@pocketbook/db";
import type { PgColumn, PgTable } from "drizzle-orm/pg-core";

/** The tables an operation can change, by the entity name used in the change log. */
export const ENTITY_TABLES = {
  account: accounts,
  category: categories,
  transaction: transactions,
} as const;

export type EntityRows = {
  account: AccountRow;
  category: CategoryRow;
  transaction: TransactionRow;
};

export type EntityInserts = {
  account: typeof accounts.$inferInsert;
  category: typeof categories.$inferInsert;
  transaction: typeof transactions.$inferInsert;
};

/** What every entity table shares, for the generic write helpers. */
export type LifecycleTable = PgTable & {
  id: PgColumn;
  updatedAt: PgColumn;
  deletedAt: PgColumn;
};

export function tableOf(entity: EntityType): LifecycleTable {
  return ENTITY_TABLES[entity] as unknown as LifecycleTable;
}

/** Columns a write may never change. */
export const IMMUTABLE_FIELDS = new Set(["id", "createdAt"]);

/**
 * Two snapshots describe the same state when every field matches, ignoring when the row was
 * touched and comparing deletion and archiving only as yes/no. That keeps the comparison
 * independent of how the driver prints timestamps.
 */
export function sameState(a: Record<string, unknown>, b: Record<string, unknown>): boolean {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const key of keys) {
    if (key === "createdAt" || key === "updatedAt") continue;
    if (key === "deletedAt" || key === "archivedAt") {
      if ((a[key] == null) !== (b[key] == null)) return false;
      continue;
    }
    if ((a[key] ?? null) !== (b[key] ?? null)) return false;
  }
  return true;
}
