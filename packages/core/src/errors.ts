/**
 * Why a core function refused. The UI and the MCP server map each code to a kind, specific
 * message; `message` is for logs and developers only.
 */
export type DomainErrorCode =
  | "validation"
  | "not_found"
  | "invalid_money"
  | "currency_mismatch"
  | "in_use"
  | "duplicate"
  | "idempotency_key_reused"
  | "already_undone"
  | "not_undoable"
  | "undo_conflict";

export class DomainError extends Error {
  readonly code: DomainErrorCode;
  readonly details: Record<string, unknown>;

  constructor(code: DomainErrorCode, message: string, details: Record<string, unknown> = {}) {
    super(message);
    this.name = "DomainError";
    this.code = code;
    this.details = details;
  }
}

export function isDomainError(error: unknown, code?: DomainErrorCode): error is DomainError {
  return error instanceof DomainError && (code === undefined || error.code === code);
}
