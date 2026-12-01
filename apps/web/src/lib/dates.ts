// Date and time formatting at the presentation edge. Business dates are calendar days with no
// time zone ("2026-11-30"), so they are formatted as UTC noon; instants (created_at) are shown in
// São Paulo time.
import {
  addDays,
  BUSINESS_TIME_ZONE,
  type BusinessDate,
  type Locale,
  type Month,
} from "@pocketbook/core";

const formatters = new Map<string, Intl.DateTimeFormat>();

function formatter(locale: Locale, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = `${locale}|${JSON.stringify(options)}`;
  let cached = formatters.get(key);
  if (!cached) {
    cached = new Intl.DateTimeFormat(locale, options);
    formatters.set(key, cached);
  }
  return cached;
}

const calendarDay = (date: BusinessDate) => new Date(`${date}T12:00:00Z`);

/** "Hoje", "Ontem", or "sex., 27 de nov." (design §6.3). */
export function formatDayLabel(
  date: BusinessDate,
  today: BusinessDate,
  locale: Locale,
  words: { today: string; yesterday: string },
): string {
  if (date === today) return words.today;
  if (date === addDays(today, -1)) return words.yesterday;
  return formatter(locale, {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(calendarDay(date));
}

/** "novembro", or "novembro de 2025" outside the current year. */
export function formatMonthLabel(month: Month, today: BusinessDate, locale: Locale): string {
  const sameYear = month.slice(0, 4) === today.slice(0, 4);
  return formatter(locale, {
    month: "long",
    year: sameYear ? undefined : "numeric",
    timeZone: "UTC",
  }).format(calendarDay(`${month}-01`));
}

/** "12/11/2026" (pt-BR), "11/12/2026" (en). */
export function formatDate(date: BusinessDate, locale: Locale): string {
  return formatter(locale, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  }).format(calendarDay(date));
}

/** "12/11" (pt-BR), "11/12" (en). */
export function formatDayMonth(date: BusinessDate, locale: Locale): string {
  return formatter(locale, { day: "2-digit", month: "2-digit", timeZone: "UTC" }).format(
    calendarDay(date),
  );
}

/** Postgres timestamps arrive as "2026-11-30 17:02:11.123456+00". */
export function parseTimestamp(value: string): Date {
  return new Date(value.replace(" ", "T").replace(/([+-]\d{2})$/, "$1:00"));
}

/** Date and time of an instant, in São Paulo: { date: "30/11/2026", time: "14:02" }. */
export function formatInstant(value: string, locale: Locale): { date: string; time: string } {
  const instant = parseTimestamp(value);
  return {
    date: formatter(locale, {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      timeZone: BUSINESS_TIME_ZONE,
    }).format(instant),
    time: formatter(locale, {
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
      timeZone: BUSINESS_TIME_ZONE,
    }).format(instant),
  };
}
