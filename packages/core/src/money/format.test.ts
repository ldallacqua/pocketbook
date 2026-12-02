import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { formatMoney, formatMoneyName, formatMoneyParts, MINUS_SIGN } from "./format";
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

describe("formatMoneyParts", () => {
  it("splits the formatted text without changing it", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: -1_000_000_000, max: 1_000_000_000 }),
        fc.constantFrom("pt-BR" as const, "en" as const),
        fc.constantFrom("BRL" as const, "USD" as const),
        fc.constantFrom("auto" as const, "always" as const, "never" as const),
        (cents, locale, currency, sign) => {
          const amount = money(cents, currency);
          const parts = formatMoneyParts(amount, locale, sign);
          expect(parts.map((part) => part.value).join("")).toBe(formatMoney(amount, locale, sign));
        },
      ),
    );
  });

  it("keeps the integer with its group separators in one part", () => {
    expect(formatMoneyParts(money(-123_456, "BRL"), "pt-BR")).toEqual([
      { type: "sign", value: MINUS_SIGN },
      { type: "currency", value: "R$" },
      { type: "literal", value: NBSP },
      { type: "integer", value: "1.234" },
      { type: "decimal", value: "," },
      { type: "fraction", value: "56" },
    ]);
    expect(formatMoneyParts(money(4590, "USD"), "en", "always")).toEqual([
      { type: "sign", value: "+" },
      { type: "currency", value: "$" },
      { type: "integer", value: "45" },
      { type: "decimal", value: "." },
      { type: "fraction", value: "90" },
    ]);
  });
});

describe("formatMoneyName", () => {
  it("spells the currency out, without a sign", () => {
    expect(formatMoneyName(money(-4590, "BRL"), "pt-BR")).toMatch(/^45,90 reais/i);
    expect(formatMoneyName(money(4590, "USD"), "en")).toBe("45.90 US dollars");
  });
});
