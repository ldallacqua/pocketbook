/** UI locales. pt-BR is the default; every UI string exists in both. */
export const SUPPORTED_LOCALES = ["pt-BR", "en"] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "pt-BR";

/**
 * Business dates (transaction dates, statement closing and due dates) are calendar days in this
 * time zone, stored without a time component.
 */
export const BUSINESS_TIME_ZONE = "America/Sao_Paulo";

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (SUPPORTED_LOCALES as readonly string[]).includes(value);
}
