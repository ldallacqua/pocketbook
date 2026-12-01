import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { formatMoney, MINUS_SIGN } from "./format";
import { money } from "./money";

const NBSP = " ";

describe("formatMoney", () => {
  it.each([
    [123456, "BRL", "pt-BR", `R$${NBSP}1.234,56`],
    [123456, "USD", "en", "$1,234.56"],
    [123456, "USD", "pt-BR", `US$${NBSP}1.234,56`],
    [123456, "BRL", "en", "R$1,234.56"],
    [5, "BRL", "pt-BR", `R$${NBSP}0,05`],
    [0, "BRL", "pt-BR", `R$${NBSP}0,00`],
    [-4590, "BRL", "pt-BR", `${MINUS_SIGN}R$${NBSP}45,90`],
    [-4590, "USD", "en", `${MINUS_SIGN}$45.90`],
  ] as const)("%i %s in %s is %j", (cents, currency, locale, expected) => {
    expect(formatMoney(money(cents, currency), locale)).toBe(expected);
  });

  it("uses U+2212, never a hyphen, for negatives", () => {
    const text = formatMoney(money(-1, "BRL"), "pt-BR");
    expect(text.startsWith(MINUS_SIGN)).toBe(true);
    expect(text).not.toContain("-");
  });

  it("shows a sign on demand, but never on zero", () => {
    expect(formatMoney(money(4590, "BRL"), "pt-BR", "always")).toBe(`+R$${NBSP}45,90`);
    expect(formatMoney(money(-4590, "BRL"), "pt-BR", "always")).toBe(`${MINUS_SIGN}R$${NBSP}45,90`);
    expect(formatMoney(money(0, "BRL"), "pt-BR", "always")).toBe(`R$${NBSP}0,00`);
    expect(formatMoney(money(-4590, "BRL"), "pt-BR", "never")).toBe(`R$${NBSP}45,90`);
  });

  it("stays exact beyond floating point precision", () => {
    expect(formatMoney(money(Number.MAX_SAFE_INTEGER, "BRL"), "pt-BR")).toBe(
      `R$${NBSP}90.071.992.547.409,91`,
    );
  });

  it("always shows exactly the digits of the cents", () => {
    fc.assert(
      fc.property(fc.integer({ min: -(2 ** 53 - 1), max: 2 ** 53 - 1 }), (cents) => {
        for (const locale of ["pt-BR", "en"] as const) {
          const digits = formatMoney(money(cents, "BRL"), locale).replace(/\D/g, "");
          expect(digits.replace(/^0+(?=\d{3})/, "")).toBe(String(Math.abs(cents)).padStart(3, "0"));
        }
      }),
      { numRuns: 1000 },
    );
  });
});
