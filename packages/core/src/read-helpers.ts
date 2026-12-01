import { isBusinessDate } from "./dates";
import { DomainError } from "./errors";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Read functions take ids from the UI and the MCP server; a malformed one is a `validation`
 * error, not a raw database error.
 */
export function assertId(value: string, field = "id"): string {
  if (!UUID.test(value))
    throw new DomainError("validation", `Invalid ${field}`, { [field]: value });
  return value;
}

/**
 * Converts a SQL integer aggregate (Postgres returns `sum(bigint)` as text) into safe integer
 * cents, refusing instead of silently losing precision.
 */
export function centsFromSql(value: unknown): number {
  const cents = typeof value === "number" ? value : Number(value ?? 0);
  if (!Number.isSafeInteger(cents)) {
    throw new DomainError("invalid_money", "Total is outside the safe integer range", {
      value: String(value),
    });
  }
  return cents === 0 ? 0 : cents;
}

/** Keyset cursor for lists ordered by (date desc, id desc). */
export function encodeCursor(date: string, id: string): string {
  return `${date}_${id}`;
}

export function decodeCursor(cursor: string): { date: string; id: string } {
  const [date, id, ...rest] = cursor.split("_");
  if (!date || !id || rest.length > 0 || !isBusinessDate(date) || !UUID.test(id)) {
    throw new DomainError("validation", "Invalid cursor", { cursor });
  }
  return { date, id };
}

/** Escapes LIKE wildcards so a search for "50%" matches the text "50%". */
export function likePattern(term: string): string {
  return `%${term.replace(/[\\%_]/g, (char) => `\\${char}`)}%`;
}
