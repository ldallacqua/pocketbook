import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  formatAmountInput,
  type KeypadKey,
  MAX_ENTRY_CENTS,
  parseAmountInput,
  pressKeypad,
} from "./entry";
import { formatMoney } from "./format";
import { money } from "./money";

const type = (keys: readonly KeypadKey[], start = 0) => keys.reduce(pressKeypad, start);

describe("pressKeypad (cents first)", () => {
  it("shifts digits in from the right, as in the design", () => {
    expect(type(["4"])).toBe(4);
    expect(type(["4", "5"])).toBe(45);
    expect(type(["4", "5", "9"])).toBe(459);
    expect(type(["4", "5", "9", "0"])).toBe(4590);
  });

  it("multiplies by 100 with 00", () => {
    expect(type(["4", "5", "00"])).toBe(4500);
    expect(type(["00"])).toBe(0);
  });

  it("removes the last digit with backspace and empties with clear", () => {
    expect(type(["4", "5", "9", "0", "backspace"])).toBe(459);
    expect(type(["backspace"])).toBe(0);
    expect(type(["4", "5", "clear"])).toBe(0);
  });

  it("ignores a press past R$ 9.999.999,99", () => {
    const max = type(["9", "9", "9", "9", "9", "9", "9", "9", "9"]);
    expect(max).toBe(MAX_ENTRY_CENTS);
    expect(pressKeypad(max, "1")).toBe(MAX_ENTRY_CENTS);
    expect(pressKeypad(10_000_000, "00")).toBe(10_000_000);
  });

  it("types any amount digit by digit, and backspace undoes each digit", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: MAX_ENTRY_CENTS }), (cents) => {
        const digits = String(cents).split("") as KeypadKey[];
        expect(type(digits)).toBe(cents);
        expect(
          type(
            digits.map(() => "backspace" as const),
            cents,
          ),
        ).toBe(0);
      }),
    );
  });
});

describe("parseAmountInput (natural entry)", () => {
  it.each([
    ["45", 4500],
    ["45,9", 4590],
    ["45.9", 4590],
    ["45,90", 4590],
    ["0,05", 5],
    [",5", 50],
    ["45,", 4500],
    ["1.234", 123_400],
    ["1,234", 123_400],
    ["45,999", 4_599_900],
    ["1.234,56", 123_456],
    ["1,234.56", 123_456],
    ["1.234.567,89", 123_456_789],
    ["R$ 1.234,56", 123_456],
    ["US$ 2.140,00", 214_000],
    ["$1,234.56", 123_456],
    ["  007,50 ", 750],
    ["0", 0],
    ["9.999.999,99", MAX_ENTRY_CENTS],
  ])("reads %j as %i cents", (text, cents) => {
    expect(parseAmountInput(text)).toBe(cents);
  });

  it.each([
    "",
    ",",
    "abc",
    "-45",
    "1,2345",
    "1.23.4",
    "12.34,5.6",
    "1.234.5678",
    "1,234,56",
    "10.000.000,00",
    "99999999999999999999",
  ])("refuses %j", (text) => {
    expect(parseAmountInput(text)).toBeNull();
  });

  it("reads back what formatMoney writes, in both locales", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: MAX_ENTRY_CENTS }),
        fc.constantFrom("pt-BR" as const, "en" as const),
        fc.constantFrom("BRL" as const, "USD" as const),
        (cents, locale, currency) => {
          expect(parseAmountInput(formatMoney(money(cents, currency), locale))).toBe(cents);
          expect(parseAmountInput(formatAmountInput(cents, locale))).toBe(cents);
        },
      ),
    );
  });
});

describe("formatAmountInput", () => {
  it("writes cents with the locale's decimal separator and no grouping", () => {
    expect(formatAmountInput(123_456, "pt-BR")).toBe("1234,56");
    expect(formatAmountInput(123_456, "en")).toBe("1234.56");
    expect(formatAmountInput(5, "pt-BR")).toBe("0,05");
    expect(formatAmountInput(-4590, "pt-BR")).toBe("45,90");
  });
});
