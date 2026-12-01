// Money is integer cents with its currency (ADR 0005). No floating point touches an amount: cents
// are safe integers, arithmetic is checked, and decimal text is converted digit by digit.
import { CURRENCIES, type Currency } from "@pocketbook/db/enums";
import { DomainError } from "../errors";

declare const moneyBrand: unique symbol;

/** An amount of money. Create it with `money()` or `moneyFromDecimal()`, never by hand. */
export type Money = {
  readonly amountCents: number;
  readonly currency: Currency;
  readonly [moneyBrand]: true;
};

export function isCurrency(value: unknown): value is Currency {
  return typeof value === "string" && (CURRENCIES as readonly string[]).includes(value);
}

function checkedCents(value: number, what: string): number {
  if (!Number.isSafeInteger(value)) {
    throw new DomainError("invalid_money", `${what} must be a safe integer number of cents`, {
      value: String(value),
    });
  }
  // Normalize -0 so it never prints as "−R$ 0,00".
  return value === 0 ? 0 : value;
}

export function money(amountCents: number, currency: Currency): Money {
  if (!isCurrency(currency)) {
    throw new DomainError("invalid_money", "Unsupported currency", { currency });
  }
  return Object.freeze({ amountCents: checkedCents(amountCents, "Amount"), currency }) as Money;
}

export function zero(currency: Currency): Money {
  return money(0, currency);
}

export function assertSameCurrency(a: Money, b: Money): void {
  if (a.currency !== b.currency) {
    throw new DomainError("currency_mismatch", "Cannot combine amounts in different currencies", {
      left: a.currency,
      right: b.currency,
    });
  }
}

export function add(a: Money, b: Money): Money {
  assertSameCurrency(a, b);
  return money(checkedCents(a.amountCents + b.amountCents, "Sum"), a.currency);
}

export function subtract(a: Money, b: Money): Money {
  assertSameCurrency(a, b);
  return money(checkedCents(a.amountCents - b.amountCents, "Difference"), a.currency);
}

export function negate(a: Money): Money {
  return money(-a.amountCents, a.currency);
}

export function abs(a: Money): Money {
  return money(Math.abs(a.amountCents), a.currency);
}

/** Adds many amounts of one currency; an empty list is zero. */
export function sum(currency: Currency, amounts: readonly Money[]): Money {
  return amounts.reduce((total, item) => add(total, item), zero(currency));
}

export function compare(a: Money, b: Money): -1 | 0 | 1 {
  assertSameCurrency(a, b);
  return a.amountCents < b.amountCents ? -1 : a.amountCents > b.amountCents ? 1 : 0;
}

export function equals(a: Money, b: Money): boolean {
  return a.currency === b.currency && a.amountCents === b.amountCents;
}

export const isZero = (a: Money): boolean => a.amountCents === 0;
export const isPositive = (a: Money): boolean => a.amountCents > 0;
export const isNegative = (a: Money): boolean => a.amountCents < 0;

const DECIMAL = /^([+-])?(\d+)(?:\.(\d{1,2}))?$/;

/**
 * Parses a plain decimal string with a dot and at most two decimals ("1234.5", "-0.05"), the
 * format used by the MCP server and file import. Locale-formatted input ("1.234,56") is the UI's
 * job and is rejected here.
 */
export function moneyFromDecimal(value: string, currency: Currency): Money {
  const match = DECIMAL.exec(value.trim());
  if (!match) {
    throw new DomainError("invalid_money", "Expected a decimal like 1234.56", { value });
  }
  const [, sign, units = "0", fraction = ""] = match;
  const cents = BigInt(units) * 100n + BigInt(fraction.padEnd(2, "0"));
  if (cents > BigInt(Number.MAX_SAFE_INTEGER)) {
    throw new DomainError("invalid_money", "Amount is too large", { value });
  }
  return money(sign === "-" ? -Number(cents) : Number(cents), currency);
}

/** Exact decimal text with two decimals and a dot: "1234.56", "-0.05". */
export function toDecimalString(a: Money): string {
  const absolute = Math.abs(a.amountCents);
  const cents = absolute % 100;
  // Both operands are safe integers and the division is exact, so no rounding can happen.
  const units = (absolute - cents) / 100;
  return `${a.amountCents < 0 ? "-" : ""}${units}.${String(cents).padStart(2, "0")}`;
}
