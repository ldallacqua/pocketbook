import type { ActorType, Database, Source } from "@pocketbook/db";

/** Who is writing: the owner (UI), an MCP token, or the system (seed, worker jobs). */
export type Actor = { readonly type: ActorType; readonly id?: string };

export const OWNER: Actor = { type: "owner" };
export const SYSTEM: Actor = { type: "system" };

/** Everything a write needs besides its input. Built by the caller (server action, MCP, job). */
export type WriteContext = {
  readonly db: Database;
  readonly actor: Actor;
  readonly source: Source;
};

export type WriteOptions = {
  /** A repeated call with the same key returns the first result instead of writing again. */
  readonly idempotencyKey?: string;
};

export type OperationOutcome<T> = {
  readonly operationId: string;
  /** True when this call matched an earlier one by idempotency key and wrote nothing. */
  readonly replayed: boolean;
  readonly result: T;
};
