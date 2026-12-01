// Undo reverts a whole operation as a new operation (ADR 0007). It is refused when anything the
// operation touched has changed since, so it never overwrites later work.
import { changeLog, type EntityType, operations, type TransactionRow } from "@pocketbook/db";
import { asc, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { DomainError, isDomainError } from "../errors";
import { parseInput } from "../inputs";
import type { WriteContext, WriteOptions } from "./context";
import { sameState } from "./entities";
import {
  assertAccountEmpty,
  assertCategoryDeletable,
  assertTransactionReferencesLive,
} from "./integrity";
import { runOperation } from "./run";

export const UNDO_KIND = "operation.undo";

type Touched = {
  entityType: EntityType;
  entityId: string;
  /** State before the operation; null when the operation created the row. */
  before: Record<string, unknown> | null;
  /** State the operation left. */
  after: Record<string, unknown>;
};

export type UndoResult = {
  undoneOperationId: string;
  entities: { entityType: EntityType; entityId: string }[];
};

const undoInput = z.object({ operationId: z.uuid() });

export async function undoOperation(
  ctx: WriteContext,
  input: z.input<typeof undoInput>,
  options: WriteOptions = {},
) {
  const { operationId } = parseInput(undoInput, input);
  return runOperation(
    ctx,
    { kind: UNDO_KIND, params: { operationId }, request: input, undoesOperationId: operationId },
    options,
    async (op): Promise<UndoResult> => {
      // NO KEY UPDATE, not UPDATE: this undo's own row references the target (foreign key), which
      // takes a KEY SHARE lock on it. FOR UPDATE conflicts with that lock, so two concurrent undos
      // of the same operation deadlocked; FOR NO KEY UPDATE serializes them instead, and the
      // second one then sees `undone_at` and answers `already_undone`.
      const [target] = await op.tx
        .select()
        .from(operations)
        .where(eq(operations.id, operationId))
        .for("no key update");
      if (!target) {
        throw new DomainError("not_found", "No operation with this id", { id: operationId });
      }
      if (target.undoneAt) {
        throw new DomainError("already_undone", "This operation was already undone", {
          id: operationId,
        });
      }
      if (target.kind === UNDO_KIND) {
        throw new DomainError("not_undoable", "An undo cannot be undone", { id: operationId });
      }

      const changes = await op.tx
        .select()
        .from(changeLog)
        .where(eq(changeLog.operationId, operationId))
        .orderBy(asc(changeLog.seq));
      if (changes.length === 0) {
        throw new DomainError("not_undoable", "This operation changed nothing", {
          id: operationId,
        });
      }

      // First `before` and last `after` per entity, in the order the entities were first touched.
      const touched = new Map<string, Touched>();
      for (const change of changes) {
        const key = `${change.entityType}:${change.entityId}`;
        const seen = touched.get(key);
        if (seen) {
          seen.after = change.after ?? {};
        } else {
          touched.set(key, {
            entityType: change.entityType,
            entityId: change.entityId,
            before: change.before,
            after: change.after ?? {},
          });
        }
      }

      const conflicts: { entityType: EntityType; entityId: string }[] = [];
      for (const entity of touched.values()) {
        const current = await op.get(entity.entityType, entity.entityId, { includeDeleted: true });
        if (!sameState(current, entity.after)) {
          conflicts.push({ entityType: entity.entityType, entityId: entity.entityId });
        }
      }
      if (conflicts.length > 0) {
        throw new DomainError("undo_conflict", "Something this operation touched changed since", {
          id: operationId,
          conflicts,
        });
      }

      // Revert newest first, so entries go before the account or category they belong to.
      try {
        for (const entity of [...touched.values()].reverse()) {
          const { entityType, entityId, before } = entity;
          if (before === null || before.deletedAt != null) {
            if (entityType === "account") await assertAccountEmpty(op.tx, entityId);
            if (entityType === "category") await assertCategoryDeletable(op.tx, entityId);
          }
          const after =
            before === null
              ? await op.softDelete(entityType, entityId)
              : await op.revert(entityType, entityId, before);
          if (entityType === "transaction" && after.deletedAt == null) {
            await assertTransactionReferencesLive(op.tx, after as TransactionRow);
          }
        }
      } catch (error) {
        if (isDomainError(error) && (error.code === "in_use" || error.code === "not_found")) {
          throw new DomainError("undo_conflict", error.message, {
            id: operationId,
            reason: error.code,
            ...error.details,
          });
        }
        throw error;
      }

      await op.tx
        .update(operations)
        .set({ undoneAt: sql`now()`, undoneByOperationId: op.operationId })
        .where(eq(operations.id, operationId));

      return {
        undoneOperationId: operationId,
        entities: [...touched.values()].map(({ entityType, entityId }) => ({
          entityType,
          entityId,
        })),
      };
    },
  );
}
