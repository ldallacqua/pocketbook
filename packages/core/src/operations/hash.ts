import { createHash } from "node:crypto";

/** JSON with object keys sorted, so equal requests always serialize the same way. */
export function stableStringify(value: unknown): string {
  return JSON.stringify(value, (_key, current: unknown) => {
    if (current && typeof current === "object" && !Array.isArray(current)) {
      return Object.fromEntries(
        Object.entries(current).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)),
      );
    }
    return current;
  });
}

export function hashRequest(kind: string, request: unknown): string {
  return createHash("sha256").update(stableStringify({ kind, request })).digest("hex");
}
