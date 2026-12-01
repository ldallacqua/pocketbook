import { v7 } from "uuid";

/** A new UUIDv7: time-ordered, known before insert, generated here and nowhere else (ADR 0006). */
export function newId(): string {
  return v7();
}
