import { describe, expect, it } from "vitest";
import type { AccountOption } from "@/lib/entries";
import {
  accountsForMethod,
  defaultChoice,
  incomeAccounts,
  mainAccount,
  paymentOptions,
  resolveChoice,
  transferTargets,
} from "./choices";

const account = (id: string, type: AccountOption["type"], currency: "BRL" | "USD" = "BRL") => ({
  id,
  name: id,
  type,
  currency,
});
const savings = account("savings", "savings");
const checking = account("checking", "checking");
const card = account("card", "credit_card");
const cash = account("cash", "cash");
const usd = account("usd", "usd_wallet", "USD");
const all = [savings, usd, card, checking, cash];

describe("quick-add choices", () => {
  it("pays Pix, débito and boleto from bank accounts, checking first", () => {
    expect(accountsForMethod(all, "pix").map((a) => a.id)).toEqual(["checking", "savings"]);
    expect(accountsForMethod(all, "credit").map((a) => a.id)).toEqual(["card"]);
    expect(accountsForMethod(all, "cash").map((a) => a.id)).toEqual(["cash"]);
    expect(accountsForMethod([checking], "cash").map((a) => a.id)).toEqual(["checking"]);
    expect(mainAccount(all)?.id).toBe("checking");
    expect(mainAccount([usd, card])?.id).toBe("usd");
  });

  it("keeps a remembered choice only while it still fits", () => {
    expect(resolveChoice(all, { paymentMethod: "pix", accountId: "savings" })).toEqual({
      paymentMethod: "pix",
      accountId: "savings",
    });
    expect(resolveChoice(all, { paymentMethod: "pix", accountId: "card" })).toEqual({
      paymentMethod: "pix",
      accountId: "checking",
    });
    expect(resolveChoice([checking], { paymentMethod: "credit", accountId: "card" })).toBeNull();
  });

  it("defaults to the last method, then Pix from the main account", () => {
    expect(defaultChoice(all, { paymentMethod: "credit", accountId: "card" })).toEqual({
      paymentMethod: "credit",
      accountId: "card",
    });
    expect(defaultChoice(all, null)).toEqual({ paymentMethod: "pix", accountId: "checking" });
    expect(defaultChoice([card], null)).toEqual({ paymentMethod: "credit", accountId: "card" });
    expect(defaultChoice([], null)).toBeNull();
  });

  it("lists payment chips in the design's order, one per card", () => {
    expect(paymentOptions(all).map((option) => option.key)).toEqual([
      "pix",
      "debit",
      "credit:card",
      "boleto",
      "cash",
    ]);
    expect(paymentOptions([card]).map((option) => option.key)).toEqual(["credit:card"]);
  });

  it("receives income outside cards and transfers within one currency", () => {
    expect(incomeAccounts(all).map((a) => a.id)).toEqual(["savings", "usd", "checking", "cash"]);
    expect(transferTargets(all, "checking").map((a) => a.id)).toEqual(["savings", "card", "cash"]);
    expect(transferTargets(all, "usd")).toEqual([]);
  });
});
