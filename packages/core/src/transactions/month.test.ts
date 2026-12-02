import { describe, expect, it } from "vitest";
import { ensureDefaultCategories, listCategories } from "../categories/service";
import { expectDomainError, newAccount, setupTestDatabase } from "../test-support";
import { countTransactions, listMonth, totalsOf } from "./month";
import { createTransaction, createTransfer, deleteTransaction } from "./service";

const db = setupTestDatabase();

async function categoryId(systemKey: string) {
  await ensureDefaultCategories(db.ctx);
  const found = (await listCategories(db.t.db)).find((c) => c.systemKey === systemKey);
  return found?.id as string;
}

async function setup() {
  const checking = await newAccount(db.ctx, { openingBalanceCents: 100_000 });
  const savings = await newAccount(db.ctx, { name: "Reserva", type: "savings" });
  const usd = await newAccount(db.ctx, { name: "Dólar", type: "usd_wallet", currency: "USD" });
  const restaurants = await categoryId("restaurants");
  const salary = await categoryId("salary");
  const entry = (
    overrides: Partial<Parameters<typeof createTransaction>[1]> & { occurredOn: string },
  ) =>
    createTransaction(db.ctx, {
      accountId: checking.id,
      kind: "expense",
      amountCents: 4590,
      ...overrides,
    });
  await entry({
    occurredOn: "2026-11-30",
    description: "Delivery de pizza",
    categoryId: restaurants,
  });
  await entry({ occurredOn: "2026-11-28", description: "Farmácia", amountCents: 6780 });
  await entry({ occurredOn: "2026-10-31", description: "Mês passado" });
  await entry({ occurredOn: "2026-12-01", description: "Mês que vem" });
  await createTransaction(db.ctx, {
    accountId: usd.id,
    kind: "income",
    amountCents: 320_000,
    occurredOn: "2026-11-26",
    description: "Pagamento do cliente",
    categoryId: salary,
  });
  await createTransfer(db.ctx, {
    fromAccountId: checking.id,
    toAccountId: savings.id,
    amountCents: 50_000,
    occurredOn: "2026-11-27",
    description: "Aporte na reserva",
  });
  return { checking, savings, usd, restaurants };
}

describe("listMonth", () => {
  it("lists one month newest first, a transfer once, with its other account", async () => {
    const { checking, savings } = await setup();
    const { items, truncated } = await listMonth(db.t.db, { month: "2026-11" });
    expect(items.map((item) => item.description)).toEqual([
      "Delivery de pizza",
      "Farmácia",
      "Aporte na reserva",
      "Pagamento do cliente",
      "",
    ]);
    expect(items[4]).toMatchObject({ systemKey: "opening_balance", amountCents: 100_000 });
    const transfer = items.find((item) => item.kind === "transfer");
    expect(transfer).toMatchObject({
      accountId: checking.id,
      amountCents: -50_000,
      counterpartAccountId: savings.id,
    });
    expect(items.find((item) => item.kind === "expense")?.counterpartAccountId).toBeNull();
    expect(truncated).toBe(false);
  });

  it("shows the filtered account's own leg of a transfer", async () => {
    const { checking, savings } = await setup();
    const { items } = await listMonth(db.t.db, { month: "2026-11", accountId: savings.id });
    expect(items.map((item) => [item.description, item.amountCents])).toEqual([
      ["Aporte na reserva", 50_000],
    ]);
    expect(items[0]?.counterpartAccountId).toBe(checking.id);
  });

  it("totals income and expenses per currency, BRL first, without transfers or adjustments", async () => {
    await setup();
    const { totals } = await listMonth(db.t.db, { month: "2026-11" });
    expect(totals).toEqual([
      { currency: "BRL", incomeCents: 0, expenseCents: 11_370, netCents: -11_370 },
      { currency: "USD", incomeCents: 320_000, expenseCents: 0, netCents: 320_000 },
    ]);
  });

  it("filters by category, uncategorized, kind and search", async () => {
    const { restaurants } = await setup();
    const month = "2026-11";
    const descriptions = async (filter: Omit<Parameters<typeof listMonth>[1], "month">) =>
      (await listMonth(db.t.db, { month, ...filter })).items.map((item) => item.description);
    expect(await descriptions({ categoryId: restaurants })).toEqual(["Delivery de pizza"]);
    expect(await descriptions({ categoryId: null })).toEqual(["Farmácia"]);
    expect(await descriptions({ kind: "income" })).toEqual(["Pagamento do cliente"]);
    expect(await descriptions({ search: "PIZZA" })).toEqual(["Delivery de pizza"]);
    expect(await descriptions({ search: "67,80" })).toEqual(["Farmácia"]);
    expect(await descriptions({ search: "  " })).toHaveLength(5);
    expect(await descriptions({ search: "100%" })).toEqual([]);
  });

  it("counts uncategorized entries whatever the filters, and skips deleted ones", async () => {
    const { restaurants } = await setup();
    const list = await listMonth(db.t.db, { month: "2026-11", categoryId: restaurants });
    expect(list.uncategorizedCount).toBe(1);
    const farmacia = (await listMonth(db.t.db, { month: "2026-11", categoryId: null })).items[0];
    await deleteTransaction(db.ctx, { id: farmacia?.id as string });
    const after = await listMonth(db.t.db, { month: "2026-11" });
    expect(after.uncategorizedCount).toBe(0);
    expect(after.items.some((item) => item.description === "Farmácia")).toBe(false);
  });

  it("refuses a malformed month or filter", async () => {
    await expectDomainError(listMonth(db.t.db, { month: "2026-13" }), "validation");
    await expectDomainError(listMonth(db.t.db, { month: "2026-11", accountId: "x" }), "validation");
  });

  it("counts live entries of a kind", async () => {
    await setup();
    expect(await countTransactions(db.t.db, "expense")).toBe(4);
    expect(await countTransactions(db.t.db, "transfer")).toBe(2);
  });
});

describe("totalsOf", () => {
  it("is empty without income or expenses", () => {
    expect(totalsOf([{ kind: "transfer", currency: "BRL", amountCents: -100 }])).toEqual([]);
  });
});
