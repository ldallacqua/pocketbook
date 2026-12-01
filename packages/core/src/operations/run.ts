// Every write is an operation (ADR 0007): one database transaction that records who wrote, from
// where, an optional idempotency key, and a before/after change log row per entity it touched.
// Services can only write through the scope below, so nothing escapes the log.
import {
  type ChangeAction,
  changeLog,
  type EntityType,
  operations,
  type Transaction,
} from "@pocketbook/db";
import { and, eq, sql } from "drizzle-orm";
import { DomainError } from "../errors";
import { newId } from "../ids";
import type { OperationOutcome, WriteContext, WriteOptions } from "./context";
import {
  type EntityInserts,
  type EntityRows,
  IMMUTABLE_FIELDS,
  type LifecycleTable,
  tableOf,
} from "./entities";
import { hashRequest } from "./hash";

export type OperationScope = {
  readonly tx: Transaction;
  readonly operationId: string;
  /** Locks the row for this transaction and returns it; fails with not_found if missing or deleted. */
  get<E extends EntityType>(
    entity: E,
    id: string,
    options?: { includeDeleted?: boolean },
  ): Promise<EntityRows[E]>;
  insert<E extends EntityType>(entity: E, values: EntityInserts[E]): Promise<EntityRows[E]>;
  /** Changes the given fields; a patch that changes nothing writes and logs nothing. */
  update<E extends EntityType>(
    entity: E,
    id: string,
    patch: Partial<EntityInserts[E]>,
  ): Promise<EntityRows[E]>;
  softDelete<E extends EntityType>(entity: E, id: string): Promise<EntityRows[E]>;
  /** Writes a whole earlier snapshot back, deleted or not. Used by undo. */
  revert<E extends EntityType>(
    entity: E,
    id: string,
    snapshot: Record<string, unknown>,
  ): Promise<EntityRows[E]>;
};

export type OperationSpec = {
  /** Stable key the UI translates, such as `transaction.create`. */
  readonly kind: string;
  /** Small, display-only details for the Activity screen. */
  readonly params?: Record<string, unknown>;
  /** The caller's request as received; hashed to detect a reused idempotency key. */
  readonly request: unknown;
  readonly undoesOperationId?: string;
};

const MAX_IDEMPOTENCY_KEY_LENGTH = 200;

/** Deadlock and serialization failure: Postgres asks the client to run the transaction again. */
const RETRYABLE_SQLSTATES = new Set(["40P01", "40001"]);
const MAX_ATTEMPTS = 3;

/** The Postgres error behind `error`, which Drizzle wraps in its own query error. */
function databaseError(error: unknown): { code: string; constraint?: string } | undefined {
  let current: unknown = error;
  for (let depth = 0; current && depth < 4; depth++) {
    const candidate = current as {
      code?: unknown;
      constraint_name?: unknown;
      constraint?: unknown;
    };
    if (typeof candidate.code === "string" && /^[0-9A-Z]{5}$/.test(candidate.code)) {
      const constraint = candidate.constraint_name ?? candidate.constraint;
      return {
        code: candidate.code,
        constraint: typeof constraint === "string" ? constraint : undefined,
      };
    }
    current = (current as { cause?: unknown }).cause;
  }
  return undefined;
}

function normalizeKey(key: string | undefined): string | null {
  if (key === undefined) return null;
  const trimmed = key.trim();
  if (trimmed === "" || trimmed.length > MAX_IDEMPOTENCY_KEY_LENGTH) {
    throw new DomainError("validation", "Idempotency keys have 1 to 200 characters");
  }
  return trimmed;
}

async function lockRow(
  tx: Transaction,
  table: LifecycleTable,
  id: string,
): Promise<Record<string, unknown> | undefined> {
  const [row] = await tx.select().from(table).where(eq(table.id, id)).for("update");
  return row as Record<string, unknown> | undefined;
}

function createScope(tx: Transaction, operationId: string): OperationScope {
  const log = async (
    entityType: EntityType,
    entityId: string,
    action: ChangeAction,
    before: Record<string, unknown> | null,
    after: Record<string, unknown> | null,
  ) => {
    await tx.insert(changeLog).values({ operationId, entityType, entityId, action, before, after });
  };

  const get = async (
    entity: EntityType,
    id: string,
    options: { includeDeleted?: boolean } = {},
  ) => {
    const row = await lockRow(tx, tableOf(entity), id);
    if (!row || (!options.includeDeleted && row.deletedAt != null)) {
      throw new DomainError("not_found", `No ${entity} with this id`, { entity, id });
    }
    return row;
  };

  const write = async (entity: EntityType, id: string, values: Record<string, unknown>) => {
    const table = tableOf(entity);
    const [after] = await tx
      .update(table)
      .set({ ...values, updatedAt: sql`now()` } as never)
      .where(eq(table.id, id))
      .returning();
    return after as Record<string, unknown>;
  };

  const scope = {
    tx,
    operationId,
    get,
    async insert(entity: EntityType, values: Record<string, unknown>) {
      const id = typeof values.id === "string" ? values.id : newId();
      const [after] = await tx
        .insert(tableOf(entity))
        .values({ ...values, id } as never)
        .returning();
      const row = after as Record<string, unknown>;
      await log(entity, id, "create", null, row);
      return row;
    },
    async update(entity: EntityType, id: string, patch: Record<string, unknown>) {
      const before = await get(entity, id);
      const changes = Object.fromEntries(
        Object.entries(patch).filter(
          ([key, value]) =>
            value !== undefined && !IMMUTABLE_FIELDS.has(key) && (before[key] ?? null) !== value,
        ),
      );
      if (Object.keys(changes).length === 0) return before;
      const after = await write(entity, id, changes);
      await log(entity, id, "update", before, after);
      return after;
    },
    async softDelete(entity: EntityType, id: string) {
      const before = await get(entity, id);
      const after = await write(entity, id, { deletedAt: sql`now()` });
      await log(entity, id, "delete", before, after);
      return after;
    },
    async revert(entity: EntityType, id: string, snapshot: Record<string, unknown>) {
      const before = await get(entity, id, { includeDeleted: true });
      const values = Object.fromEntries(
        Object.entries(snapshot).filter(
          ([key]) => !IMMUTABLE_FIELDS.has(key) && key !== "updatedAt",
        ),
      );
      const after = await write(entity, id, values);
      const restored = before.deletedAt != null && after.deletedAt == null;
      const deleted = before.deletedAt == null && after.deletedAt != null;
      await log(entity, id, restored ? "restore" : deleted ? "delete" : "update", before, after);
      return after;
    },
  };
  return scope as unknown as OperationScope;
}

/**
 * Runs `work` as one operation. With an idempotency key, a repeated call (same actor, same key,
 * same request) returns the stored result without writing; the same key with a different request
 * is refused. `work` must return JSON-serializable data: replays read it back from the database.
 * `work` may run more than once: a transaction Postgres aborts for a deadlock is retried whole.
 */
export async function runOperation<T>(
  ctx: WriteContext,
  spec: OperationSpec,
  options: WriteOptions,
  work: (scope: OperationScope) => Promise<T>,
): Promise<OperationOutcome<T>> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await attemptOperation(ctx, spec, options, work);
    } catch (error) {
      const database = databaseError(error);
      if (database && RETRYABLE_SQLSTATES.has(database.code) && attempt < MAX_ATTEMPTS) continue;
      if (database?.code === "23505" && database.constraint === "transactions_external_id_unique") {
        // Two imports of the same row raced past the friendly check; the database caught it.
        throw new DomainError("duplicate", "This entry was already imported");
      }
      throw error;
    }
  }
}

async function attemptOperation<T>(
  ctx: WriteContext,
  spec: OperationSpec,
  options: WriteOptions,
  work: (scope: OperationScope) => Promise<T>,
): Promise<OperationOutcome<T>> {
  const idempotencyKey = normalizeKey(options.idempotencyKey);
  const requestHash = idempotencyKey ? hashRequest(spec.kind, spec.request) : null;
  const actorId = ctx.actor.id ?? "";

  return ctx.db.transaction(async (tx) => {
    const operationId = newId();
    // A concurrent call with the same key waits here until the first one commits or rolls back.
    const inserted = await tx
      .insert(operations)
      .values({
        id: operationId,
        kind: spec.kind,
        actorType: ctx.actor.type,
        actorId,
        source: ctx.source,
        idempotencyKey,
        requestHash,
        params: spec.params ?? {},
        undoesOperationId: spec.undoesOperationId ?? null,
      })
      .onConflictDoNothing()
      .returning({ id: operations.id });

    if (inserted.length === 0 && idempotencyKey) {
      const [earlier] = await tx
        .select()
        .from(operations)
        .where(
          and(
            eq(operations.actorType, ctx.actor.type),
            eq(operations.actorId, actorId),
            eq(operations.idempotencyKey, idempotencyKey),
          ),
        );
      if (!earlier || earlier.requestHash !== requestHash) {
        throw new DomainError(
          "idempotency_key_reused",
          "This idempotency key was already used for a different request",
          { idempotencyKey },
        );
      }
      return { operationId: earlier.id, replayed: true, result: earlier.result as T };
    }

    const result = await work(createScope(tx, operationId));
    await tx
      .update(operations)
      .set({ result: result ?? null })
      .where(eq(operations.id, operationId));
    return { operationId, replayed: false, result };
  });
}
