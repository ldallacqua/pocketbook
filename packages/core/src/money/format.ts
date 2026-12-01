// Formatting happens only at the presentation edge (ADR 0005): pt-BR "R$ 1.234,56", en
// "$1,234.56", with U+2212 as the minus sign. Intl receives an exact decimal string, never a float.
import type { Locale } from "../locale";
import { type Money, toDecimalString } from "./money";

export const MINUS_SIGN = "−";

/** "auto": minus only when negative; "always": + or − (zero has none); "never": no sign. */
export type MoneySign = "auto" | "always" | "never";

const SIGN_DISPLAY = { auto: "auto", always: "exceptZero", never: "never" } as const;

const formatters = new Map<string, Intl.NumberFormat>();

function formatter(locale: Locale, currency: Money["currency"], sign: MoneySign) {
  const key = `${locale}|${currency}|${sign}`;
  let cached = formatters.get(key);
  if (!cached) {
    cached = new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      currencyDisplay: "symbol",
      signDisplay: SIGN_DISPLAY[sign],
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    formatters.set(key, cached);
  }
  return cached;
}

/**
 * Formats an amount for display. pt-BR keeps Intl's no-break space after the symbol
 * ("R$ 1.234,56"), so an amount never wraps across lines.
 */
export function formatMoney(amount: Money, locale: Locale, sign: MoneySign = "auto"): string {
  const decimal = toDecimalString(amount) as Intl.StringNumericLiteral;
  return formatter(locale, amount.currency, sign).format(decimal).replace("-", MINUS_SIGN);
}

/** A piece of a formatted amount, for rendering the symbol and cents in their own style. */
export type MoneyPart = {
  readonly type: "sign" | "currency" | "integer" | "decimal" | "fraction" | "literal";
  readonly value: string;
};

const PART_TYPES: Record<string, MoneyPart["type"]> = {
  minusSign: "sign",
  plusSign: "sign",
  currency: "currency",
  integer: "integer",
  group: "integer",
  decimal: "decimal",
  fraction: "fraction",
};

/**
 * The same text as `formatMoney`, split into parts in locale order (design §3.3): sign, symbol,
 * integer with its group separators, decimal separator, cents, and the literal space between.
 */
export function formatMoneyParts(
  amount: Money,
  locale: Locale,
  sign: MoneySign = "auto",
): MoneyPart[] {
  const decimal = toDecimalString(amount) as Intl.StringNumericLiteral;
  const parts: MoneyPart[] = [];
  for (const part of formatter(locale, amount.currency, sign).formatToParts(decimal)) {
    const type = PART_TYPES[part.type] ?? "literal";
    const value = part.type === "minusSign" ? MINUS_SIGN : part.value;
    const previous = parts.at(-1);
    if (type === "integer" && previous?.type === "integer") {
      parts[parts.length - 1] = { type, value: previous.value + value };
    } else {
      parts.push({ type, value });
    }
  }
  return parts;
}

const nameFormatters = new Map<string, Intl.NumberFormat>();

/**
 * The amount without its sign, with the currency spelled out for screen readers: "45,90 reais",
 * "45.90 Brazilian reals". The UI adds "menos" / "minus" for negatives.
 */
export function formatMoneyName(amount: Money, locale: Locale): string {
  const key = `${locale}|${amount.currency}`;
  let cached = nameFormatters.get(key);
  if (!cached) {
    cached = new Intl.NumberFormat(locale, {
      style: "currency",
      currency: amount.currency,
      currencyDisplay: "name",
      signDisplay: "never",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    nameFormatters.set(key, cached);
  }
  return cached.format(toDecimalString(amount) as Intl.StringNumericLiteral);
}
