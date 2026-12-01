import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { isDomainError } from "../errors";
import {
  add,
  compare,
  money,
  moneyFromDecimal,
  negate,
  subtract,
  sum,
  toDecimalString,
} from "./money";

const SAFE = Number.MAX_SAFE_INTEGER;
// Amounts small enough that adding or subtracting two of them never overflows.
const cents = fc.integer({ min: -(2 ** 50), max: 2 ** 50 });
const anyCents = fc.integer({ min: -SAFE, max: SAFE });

function expectCode(fn: () => unknown, code: string) {
  try {
    fn();
  } catch (error) {
    expect(isDomainError(error) && error.code).toBe(code);
    return;
  }
  throw new Error(`expected DomainError ${code}`);
}

describe("money", () => {
  it("accepts only safe integer cents", () => {
    expect(money(4590, "BRL").amountCents).toBe(4590);
    for (const bad of [0.1, 45.9, Number.NaN, Number.POSITIVE_INFINITY, SAFE + 1]) {
      expectCode(() => money(bad, "BRL"), "invalid_money");
    }
  });

  it("rejects unknown currencies", () => {
    expectCode(() => money(100, "EUR" as "BRL"), "invalid_money");
  });

  it("normalizes negative zero", () => {
    expect(Object.is(money(-0, "BRL").amountCents, 0)).toBe(true);
    expect(Object.is(negate(money(0, "USD")).amountCents, 0)).toBe(true);
  });

  it("never mixes currencies", () => {
    expectCode(() => add(money(1, "BRL"), money(1, "USD")), "currency_mismatch");
    expectCode(() => compare(money(1, "BRL"), money(1, "USD")), "currency_mismatch");
  });

  it("refuses to overflow instead of losing cents", () => {
    expectCode(() => add(money(SAFE, "BRL"), money(1, "BRL")), "invalid_money");
    expectCode(() => subtract(money(-SAFE, "BRL"), money(1, "BRL")), "invalid_money");
  });

  it("adds without floating point drift", () => {
    // 0.1 + 0.2 in floating point is 0.30000000000000004; in cents it is exactly 30.
    expect(add(money(10, "BRL"), money(20, "BRL")).amountCents).toBe(30);
    const thousandCoffees = sum(
      "BRL",
      Array.from({ length: 1000 }, () => money(10, "BRL")),
    );
    expect(thousandCoffees.amountCents).toBe(10_000);
  });

  it("add is commutative and subtract undoes it", () => {
    fc.assert(
      fc.property(cents, cents, (a, b) => {
        const x = money(a, "BRL");
        const y = money(b, "BRL");
        expect(add(x, y)).toEqual(add(y, x));
        expect(subtract(add(x, y), y)).toEqual(x);
      }),
    );
  });

  it("sum equals adding one by one, in any order", () => {
    fc.assert(
      fc.property(fc.array(fc.integer({ min: -(2 ** 40), max: 2 ** 40 })), (values) => {
        const amounts = values.map((v) => money(v, "USD"));
        const total = values.reduce((acc, v) => acc + v, 0);
        expect(sum("USD", amounts).amountCents).toBe(total === 0 ? 0 : total);
        expect(sum("USD", [...amounts].reverse())).toEqual(sum("USD", amounts));
      }),
    );
  });
});

describe("decimal strings", () => {
  it.each([
    ["1234.56", 123456],
    ["0.5", 50],
    ["0.05", 5],
    ["-0.05", -5],
    ["+3", 300],
    ["  45.90 ", 4590],
    ["0", 0],
    ["90071992547409.91", SAFE],
  ])("parses %j as %i cents", (input, expected) => {
    expect(moneyFromDecimal(input, "BRL").amountCents).toBe(expected);
  });

  it.each([
    "1,23",
    "1.234,56",
    "1.234",
    ".5",
    "5.",
    "1e3",
    "",
    " ",
    "0.001",
    "R$ 10",
    "90071992547409.92",
  ])("rejects %j", (input) => {
    expectCode(() => moneyFromDecimal(input, "BRL"), "invalid_money");
  });

  it.each([
    [123456, "1234.56"],
    [5, "0.05"],
    [-5, "-0.05"],
    [-100, "-1.00"],
    [0, "0.00"],
    [SAFE, "90071992547409.91"],
    [-SAFE, "-90071992547409.91"],
  ])("writes %i cents as %j", (input, expected) => {
    expect(toDecimalString(money(input, "BRL"))).toBe(expected);
  });

  it("round-trips every safe amount exactly", () => {
    fc.assert(
      fc.property(anyCents, (value) => {
        const original = money(value, "BRL");
        expect(moneyFromDecimal(toDecimalString(original), "BRL")).toEqual(original);
      }),
      { numRuns: 2000 },
    );
  });
});
