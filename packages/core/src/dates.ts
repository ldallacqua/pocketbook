// Business dates are calendar days in America/Sao_Paulo, written "YYYY-MM-DD" and stored as SQL
// `date` (ADR 0006). They never carry a time, so there is no time zone to get wrong once stored.
import { DomainError } from "./errors";
import { BUSINESS_TIME_ZONE } from "./locale";

/** A calendar day, "YYYY-MM-DD". Validate outside input with `isBusinessDate`. */
export type BusinessDate = string;

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const DAY_MS = 86_400_000;

function toUtcMs(value: string): number | undefined {
  const match = ISO_DATE.exec(value);
  if (!match) return undefined;
  const [, y, m, d] = match.map(Number) as [number, number, number, number];
  const ms = Date.UTC(y, m - 1, d);
  const check = new Date(ms);
  const sameDay =
    check.getUTCFullYear() === y && check.getUTCMonth() === m - 1 && check.getUTCDate() === d;
  return sameDay && y >= 1900 && y <= 2999 ? ms : undefined;
}

function fromUtcMs(ms: number): BusinessDate {
  return new Date(ms).toISOString().slice(0, 10);
}

export function isBusinessDate(value: unknown): value is BusinessDate {
  return typeof value === "string" && toUtcMs(value) !== undefined;
}

export function assertBusinessDate(value: string): BusinessDate {
  if (!isBusinessDate(value)) {
    throw new DomainError("validation", "Expected a date like 2026-11-30", { value });
  }
  return value;
}

const dayParts = new Intl.DateTimeFormat("en-US", {
  timeZone: BUSINESS_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Today in São Paulo, whatever the server's own time zone is. */
export function todayBusinessDate(now: Date = new Date()): BusinessDate {
  const parts = Object.fromEntries(dayParts.formatToParts(now).map((p) => [p.type, p.value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}

export function addDays(date: BusinessDate, days: number): BusinessDate {
  const ms = toUtcMs(assertBusinessDate(date));
  if (ms === undefined || !Number.isInteger(days)) {
    throw new DomainError("validation", "Invalid date arithmetic", { date, days });
  }
  return fromUtcMs(ms + days * DAY_MS);
}
