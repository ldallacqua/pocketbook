// Typing an amount in the UI (docs/design.md §6.5). The phone keypad fills cents first, like Pix
// apps: 4 → 0,04; 5 → 0,45; 9 → 4,59; 0 → 45,90. A hardware keyboard types natural decimals
// ("45,9", "45.9", "1.234,56"). Both give integer cents; nothing here ever builds a float.
import type { Locale } from "../locale";
import { money, toDecimalString } from "./money";

/** R$ 9.999.999,99: the largest amount the quick-add sheet accepts. */
export const MAX_ENTRY_CENTS = 999_999_999;

export const KEYPAD_DIGITS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;
export type KeypadKey = (typeof KEYPAD_DIGITS)[number] | "0" | "00" | "backspace" | "clear";

/**
 * The amount after one keypad press. Digits shift in from the right, `00` multiplies by 100,
 * backspace drops the last digit and clear (long-press on backspace) empties it. A press that
 * would pass the maximum is ignored.
 */
export function pressKeypad(cents: number, key: KeypadKey): number {
  if (key === "backspace") return (cents - (cents % 10)) / 10;
  if (key === "clear") return 0;
  const next = key === "00" ? cents * 100 : cents * 10 + Number(key);
  return next > MAX_ENTRY_CENTS ? cents : next;
}

const IGNORED = /US\$|R\$|\$|\s/g;
const MAX_UNIT_DIGITS = String(Math.floor(MAX_ENTRY_CENTS / 100)).length;

/** Digits of an integer part written with or without a thousands separator ("1.234", "1234"). */
function integerDigits(part: string, decimalSeparator?: string): string | null {
  if (part === "") return "0";
  if (/^\d+$/.test(part)) return part;
  const separators = new Set(part.replace(/\d/g, ""));
  const [separator] = [...separators];
  if (separators.size !== 1 || !separator || separator === decimalSeparator) return null;
  const [head = "", ...groups] = part.split(separator);
  if (!/^\d{1,3}$/.test(head) || !groups.every((group) => /^\d{3}$/.test(group))) return null;
  return head + groups.join("");
}

/**
 * Reads what a person typed into an amount field, in either locale: "45" → 4500, "45,9" and
 * "45.9" → 4590, "1.234,56" and "1,234.56" → 123456, "1.234" → 123400 (money has two decimals,
 * so three digits after a separator are a thousands group). Currency symbols and spaces are
 * ignored. Returns null for anything else or above the maximum.
 */
export function parseAmountInput(text: string): number | null {
  const cleaned = text.replace(IGNORED, "");
  if (!/^[\d.,]+$/.test(cleaned) || !/\d/.test(cleaned)) return null;

  const last = Math.max(cleaned.lastIndexOf(","), cleaned.lastIndexOf("."));
  const tail = last === -1 ? "" : cleaned.slice(last + 1);
  let units: string | null;
  let fraction = "";
  if (last === -1 || (last > 0 && /^\d{3}$/.test(tail))) {
    units = integerDigits(cleaned);
  } else if (/^\d{0,2}$/.test(tail)) {
    units = integerDigits(cleaned.slice(0, last), cleaned[last]);
    fraction = tail;
  } else {
    return null;
  }
  if (units === null) return null;

  const trimmed = units.replace(/^0+(?=\d)/, "");
  if (trimmed.length > MAX_UNIT_DIGITS) return null;
  const cents = Number(trimmed) * 100 + Number(fraction.padEnd(2, "0"));
  return cents > MAX_ENTRY_CENTS ? null : cents;
}

const decimalSeparators = new Map<Locale, string>();

function decimalSeparator(locale: Locale): string {
  let separator = decimalSeparators.get(locale);
  if (!separator) {
    const parts = new Intl.NumberFormat(locale).formatToParts(1.5);
    separator = parts.find((part) => part.type === "decimal")?.value ?? ".";
    decimalSeparators.set(locale, separator);
  }
  return separator;
}

/** Cents as an editable field value, without grouping: 4590 → "45,90" (pt-BR), "45.90" (en). */
export function formatAmountInput(cents: number, locale: Locale): string {
  return toDecimalString(money(Math.abs(cents), "BRL")).replace(".", decimalSeparator(locale));
}
