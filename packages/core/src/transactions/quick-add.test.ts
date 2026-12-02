import { describe, expect, it } from "vitest";
import { ensureDefaultCategories, listCategories } from "../categories/service";
import { addDays } from "../dates";
import { newAccount, setupTestDatabase } from "../test-support";
import { getQuickAddContext, kindContext, type RecentUse, rankRecents } from "./quick-add";
import { createTransaction, deleteTransaction } from "./service";

const TODAY = "2026-11-30";
let sequence = 0;

function use(overrides: Partial<RecentUse> & Pick<RecentUse, "occurredOn">): RecentUse {
  sequence += 1;
  return {
    id: `00000000-0000-7000-8000-${String(sequence).padStart(12, "0")}`,
    kind: "expense",
    description: "Café da padaria",
    categoryId: "cat-restaurants",
    paymentMethod: "cash",
    accountId: "acc-cash",
    currency: "BRL",
    amountCents: -750,
    ...overrides,
  };
}

describe("rankRecents", () => {
  it("groups by description, category and method, ignoring case and spaces", () => {
    const recents = rankRecents(
      [
        use({ occurredOn: "2026-11-29" }),
        use({ occurredOn: "2026-11-28", description: "  café da PADARIA " }),
        use({ occurredOn: "2026-11-27", paymentMethod: "pix", accountId: "acc-checking" }),
      ],
      TODAY,
    );
    expect(
      recents.map((recent) => [recent.description, recent.paymentMethod, recent.uses]),
    ).toEqual([
      ["Café da padaria", "cash", 2],
      ["Café da padaria", "pix", 1],
    ]);
  });

  it("ranks frequent and recent places first", () => {
    const daysAgo = (days: number) => addDays(TODAY, -days);
    const recents = rankRecents(
      [
        // Three uses, the last 20 days ago: 3 / (1 + 20/14) ≈ 1.24
        ...[20, 25, 30].map((days) => use({ occurredOn: daysAgo(days), description: "Mercado" })),
        // One use yesterday: 1 / (1 + 1/14) ≈ 0.93
        use({ occurredOn: daysAgo(1), description: "Farmácia" }),
        // Two uses this week, the last 2 days ago: 2 / (1 + 2/14) = 1.75
        use({ occurredOn: daysAgo(2), description: "Delivery" }),
        use({ occurredOn: daysAgo(6), description: "Delivery" }),
      ],
      TODAY,
    );
    expect(recents.map((recent) => recent.description)).toEqual([
      "Delivery",
      "Mercado",
      "Farmácia",
    ]);
  });

  it("offers an amount only when it repeats in 2 of the last 3 uses", () => {
    const coffee = rankRecents(
      [
        use({ occurredOn: "2026-11-29", amountCents: -750 }),
        use({ occurredOn: "2026-11-28", amountCents: -800 }),
        use({ occurredOn: "2026-11-27", amountCents: -750 }),
        use({ occurredOn: "2026-11-26", amountCents: -900 }),
      ],
      TODAY,
    );
    expect(coffee[0]?.amountCents).toBe(750);
    const market = rankRecents(
      [
        use({ occurredOn: "2026-11-29", amountCents: -31_000 }),
        use({ occurredOn: "2026-11-28", amountCents: -29_500 }),
        use({ occurredOn: "2026-11-27", amountCents: -33_100 }),
        use({ occurredOn: "2026-11-20", amountCents: -31_000 }),
      ],
      TODAY,
    );
    expect(market[0]?.amountCents).toBeNull();
  });

  it("skips entries with neither description nor category, and stops at the limit", () => {
    const uses = [
      use({ occurredOn: "2026-11-29", description: "", categoryId: null }),
      ...Array.from({ length: 12 }, (_, index) =>
        use({ occurredOn: "2026-11-20", description: `Lugar ${index}` }),
      ),
    ];
    const recents = rankRecents(uses, TODAY);
    expect(recents).toHaveLength(8);
    expect(recents.every((recent) => recent.description !== "")).toBe(true);
  });

  it("keeps a category-only entry, labelled by its category in the UI", () => {
    const [recent] = rankRecents([use({ occurredOn: "2026-11-29", description: " " })], TODAY);
    expect(recent).toMatchObject({ description: "", categoryId: "cat-restaurants" });
  });
});

describe("kindContext", () => {
  it("lists the most used categories and the last method, overall and per category", () => {
    const context = kindContext(
      [
        use({
          occurredOn: "2026-11-29",
          categoryId: "cat-transport",
          paymentMethod: "pix",
          accountId: "acc-checking",
        }),
        use({ occurredOn: "2026-11-28" }),
        use({ occurredOn: "2026-11-27" }),
        use({
          occurredOn: "2026-11-26",
          categoryId: "cat-transport",
          paymentMethod: "debit",
          accountId: "acc-checking",
        }),
        use({
          occurredOn: "2026-11-25",
          categoryId: "cat-groceries",
          paymentMethod: "credit",
          accountId: "acc-card",
        }),
        use({
          occurredOn: "2026-11-24",
          kind: "income",
          categoryId: "cat-salary",
          amountCents: 100,
        }),
      ],
      "expense",
      TODAY,
    );
    expect(context.topCategoryIds).toEqual(["cat-transport", "cat-restaurants", "cat-groceries"]);
    expect(context.last).toEqual({ paymentMethod: "pix", accountId: "acc-checking" });
    expect(context.byCategory).toEqual({
      "cat-transport": { paymentMethod: "pix", accountId: "acc-checking" },
      "cat-restaurants": { paymentMethod: "cash", accountId: "acc-cash" },
      "cat-groceries": { paymentMethod: "credit", accountId: "acc-card" },
    });
  });

  it("has nothing to suggest without history", () => {
    expect(kindContext([], "income", TODAY)).toEqual({
      recents: [],
      topCategoryIds: [],
      last: null,
      byCategory: {},
    });
  });
});

describe("getQuickAddContext", () => {
  const db = setupTestDatabase();

  it("reads the last 60 days of live income and expenses", async () => {
    const account = await newAccount(db.ctx, { openingBalanceCents: 100_000 });
    await ensureDefaultCategories(db.ctx);
    const categories = await listCategories(db.t.db);
    const restaurants = categories.find((c) => c.systemKey === "restaurants")?.id;
    const entry = (occurredOn: string, description: string) =>
      createTransaction(db.ctx, {
        accountId: account.id,
        kind: "expense",
        amountCents: 750,
        occurredOn,
        description,
        categoryId: restaurants,
        paymentMethod: "pix",
      });
    await entry("2026-11-29", "Café da padaria");
    await entry("2026-11-28", "Café da padaria");
    await entry("2026-09-30", "Antigo demais");
    const deleted = await entry("2026-11-27", "Apagado");
    await deleteTransaction(db.ctx, { id: deleted.result.transaction.id });

    const context = await getQuickAddContext(db.t.db, TODAY);
    expect(
      context.expense.recents.map((recent) => [recent.description, recent.amountCents]),
    ).toEqual([["Café da padaria", 750]]);
    expect(context.expense.topCategoryIds).toEqual([restaurants]);
    expect(context.expense.last).toEqual({ paymentMethod: "pix", accountId: account.id });
    expect(context.income.recents).toEqual([]);
  });
});
