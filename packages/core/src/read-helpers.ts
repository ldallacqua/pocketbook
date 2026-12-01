import { DomainError } from "./errors";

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
  if (!date || !id || rest.length > 0) {
    throw new DomainError("validation", "Invalid cursor", { cursor });
  }
  return { date, id };
}

/** Escapes LIKE wildcards so a search for "50%" matches the text "50%". */
export function likePattern(term: string): string {
  return `%${term.replace(/[\\%_]/g, (char) => `\\${char}`)}%`;
}
