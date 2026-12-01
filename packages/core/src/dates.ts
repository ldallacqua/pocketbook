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

/** Whole days from `from` to `to` (negative when `to` is earlier). */
export function daysBetween(from: BusinessDate, to: BusinessDate): number {
  const start = toUtcMs(assertBusinessDate(from)) as number;
  const end = toUtcMs(assertBusinessDate(to)) as number;
  return (end - start) / DAY_MS;
}

/** A calendar month, "YYYY-MM", as the transactions list pages through them. */
export type Month = string;

const ISO_MONTH = /^(\d{4})-(0[1-9]|1[0-2])$/;

export function isMonth(value: unknown): value is Month {
  if (typeof value !== "string") return false;
  const match = ISO_MONTH.exec(value);
  return match !== null && Number(match[1]) >= 1900 && Number(match[1]) <= 2999;
}

export function monthOf(date: BusinessDate): Month {
  return assertBusinessDate(date).slice(0, 7);
}

function monthParts(month: Month): [number, number] {
  if (!isMonth(month)) {
    throw new DomainError("validation", "Expected a month like 2026-11", { month });
  }
  return [Number(month.slice(0, 4)), Number(month.slice(5, 7))];
}

export function addMonths(month: Month, months: number): Month {
  const [year, number] = monthParts(month);
  if (!Number.isInteger(months)) {
    throw new DomainError("validation", "Invalid month arithmetic", { month, months });
  }
  const index = year * 12 + (number - 1) + months;
  const next = `${String(Math.floor(index / 12)).padStart(4, "0")}-${String((index % 12) + 1).padStart(2, "0")}`;
  if (!isMonth(next)) {
    throw new DomainError("validation", "Month out of range", { month, months });
  }
  return next;
}

/** First and last day of a month, both inclusive. */
export function monthRange(month: Month): { from: BusinessDate; to: BusinessDate } {
  const [year, number] = monthParts(month);
  const lastDay = new Date(Date.UTC(year, number, 0)).getUTCDate();
  return { from: `${month}-01`, to: `${month}-${String(lastDay).padStart(2, "0")}` };
}
