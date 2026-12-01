import {
  type ChangeLogRow,
  changeLog,
  type Executor,
  type OperationRow,
  operations,
} from "@pocketbook/db";
import { and, asc, desc, eq, lt } from "drizzle-orm";

/** Newest first. Operation ids are UUIDv7, so id order is creation order. */
export async function listOperations(
  db: Executor,
  options: { limit?: number; before?: string } = {},
): Promise<{ items: OperationRow[]; nextBefore: string | null }> {
  const limit = Math.min(Math.max(options.limit ?? 50, 1), 200);
  const rows = await db
    .select()
    .from(operations)
    .where(and(options.before ? lt(operations.id, options.before) : undefined))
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
    .where(eq(changeLog.operationId, operationId))
    .orderBy(asc(changeLog.seq));
}
