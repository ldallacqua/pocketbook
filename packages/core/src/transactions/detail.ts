// The detail of one entry (docs/design.md §6.4): the row, the other leg of a transfer, and who
// created it ("Anotado por você", "pelo assistente"), read from the operation that inserted it.
import {
  type ActorType,
  changeLog,
  type Executor,
  operations,
  type TransactionRow,
  transactions,
} from "@pocketbook/db";
import { and, asc, eq, isNull, ne } from "drizzle-orm";
import { assertId } from "../read-helpers";

export type TransactionDetail = {
  transaction: TransactionRow;
  /** The other leg of a transfer; null for anything else. */
  counterpart: TransactionRow | null;
  /** Who created the entry; null if the history does not say. */
  createdBy: ActorType | null;
};

export async function getTransactionDetail(
  db: Executor,
  id: string,
): Promise<TransactionDetail | null> {
  const [transaction] = await db
    .select()
    .from(transactions)
    .where(and(eq(transactions.id, assertId(id)), isNull(transactions.deletedAt)));
  if (!transaction) return null;

  const [counterpart] = transaction.transferGroupId
    ? await db
        .select()
        .from(transactions)
        .where(
          and(
            eq(transactions.transferGroupId, transaction.transferGroupId),
            ne(transactions.id, transaction.id),
            isNull(transactions.deletedAt),
          ),
        )
    : [];

  const [creation] = await db
    .select({ actorType: operations.actorType })
    .from(changeLog)
    .innerJoin(operations, eq(operations.id, changeLog.operationId))
    .where(
      and(
        eq(changeLog.entityType, "transaction"),
        eq(changeLog.entityId, transaction.id),
        eq(changeLog.action, "create"),
      ),
    )
    .orderBy(asc(changeLog.seq))
    .limit(1);

  return {
    transaction,
    counterpart: counterpart ?? null,
    createdBy: creation?.actorType ?? null,
  };
}
