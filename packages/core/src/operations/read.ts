import {
  type ChangeLogRow,
  changeLog,
  type Executor,
  type OperationRow,
  operations,
} from "@pocketbook/db";
import { and, asc, desc, eq, lt } from "drizzle-orm";
import { assertId } from "../read-helpers";

/** Newest first. Operation ids are UUIDv7, so id order is creation order. */
export async function listOperations(
  db: Executor,
  options: { limit?: number; before?: string } = {},
): Promise<{ items: OperationRow[]; nextBefore: string | null }> {
  const limit = Number.isInteger(options.limit)
    ? Math.min(Math.max(options.limit as number, 1), 200)
    : 50;
  const rows = await db
    .select()
    .from(operations)
    .where(and(options.before ? lt(operations.id, assertId(options.before, "before")) : undefined))
    .orderBy(desc(operations.id))
    .limit(limit + 1);
  const items = rows.slice(0, limit);
  return { items, nextBefore: rows.length > limit ? (items.at(-1)?.id ?? null) : null };
}

/** The before/after rows an operation wrote, in order: the "what changed" of the Activity screen. */
export async function listChanges(db: Executor, operationId: string): Promise<ChangeLogRow[]> {
  return db
    .select()
    .from(changeLog)
    .where(eq(changeLog.operationId, assertId(operationId, "operationId")))
    .orderBy(asc(changeLog.seq));
}
