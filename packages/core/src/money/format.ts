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
