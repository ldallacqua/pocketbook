// The database itself enforces the money invariants, so a bug in core cannot store bad data.
import { sql } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { accounts, categories, transactions } from "./schema";
import { createTestDatabase, type TestDatabase } from "./testing";

let t: TestDatabase;
beforeAll(async () => {
  t = await createTestDatabase();
});
afterAll(() => t.close());
beforeEach(() => t.reset());

const BRL_ACCOUNT = "0192d4e0-0000-7000-8000-000000000001";
const USD_ACCOUNT = "0192d4e0-0000-7000-8000-000000000002";

async function seedAccounts() {
  await t.db.insert(accounts).values([
    { id: BRL_ACCOUNT, name: "Conta", type: "checking", currency: "BRL" },
    { id: USD_ACCOUNT, name: "Dólar", type: "usd_wallet", currency: "USD" },
  ]);
}

const base = {
  accountId: BRL_ACCOUNT,
  currency: "BRL" as const,
  occurredOn: "2026-11-30",
};

async function insertFails(values: Partial<typeof transactions.$inferInsert>) {
  await expect(
    t.db.insert(transactions).values({
      id: "0192d4e0-0000-7000-8000-0000000000aa",
      kind: "expense",
      amountCents: -100,
      ...base,
      ...values,
    }),
  ).rejects.toThrow();
}

describe("schema constraints", () => {
  it("stores amounts as exact integer cents", async () => {
    await seedAccounts();
    await t.db.insert(transactions).values({
      id: "0192d4e0-0000-7000-8000-000000000010",
      kind: "expense",
      amountCents: -9_007_199_254_740_991,
      ...base,
    });
    const [row] = await t.db.select().from(transactions);
    expect(row?.amountCents).toBe(-9_007_199_254_740_991);
    expect(row?.occurredOn).toBe("2026-11-30");
  });

  it("keeps a transaction in its account's currency", async () => {
    await seedAccounts();
    await insertFails({ currency: "USD" });
    await insertFails({ accountId: USD_ACCOUNT });
  });

  it("keeps expenses negative, income positive and nothing zero", async () => {
    await seedAccounts();
    await insertFails({ kind: "expense", amountCents: 100 });
    await insertFails({ kind: "income", amountCents: -100 });
    await insertFails({ kind: "adjustment", amountCents: 0 });
  });

  it("requires transfers, and only transfers, to have a group", async () => {
    await seedAccounts();
    await insertFails({ kind: "transfer", amountCents: -100 });
    await insertFails({ transferGroupId: "0192d4e0-0000-7000-8000-0000000000bb" });
  });

  it("never accepts the same imported row twice", async () => {
    await seedAccounts();
    const imported = {
      kind: "expense" as const,
      amountCents: -100,
      ...base,
      source: "import" as const,
    };
    await t.db.insert(transactions).values({
      id: "0192d4e0-0000-7000-8000-000000000011",
      ...imported,
      externalId: "bank-123",
    });
    await expect(
      t.db.insert(transactions).values({
        id: "0192d4e0-0000-7000-8000-000000000012",
        ...imported,
        externalId: "bank-123",
      }),
    ).rejects.toThrow();
  });

  it("requires every category to have a name or a system key", async () => {
    await expect(
      t.db.insert(categories).values({
        id: "0192d4e0-0000-7000-8000-000000000020",
        kind: "expense",
        icon: "tag",
      }),
    ).rejects.toThrow();
    await expect(
      t.db.execute(
        sql`insert into categories (id, kind, icon, name) values ('0192d4e0-0000-7000-8000-000000000021', 'expense', 'tag', '  ')`,
      ),
    ).rejects.toThrow();
  });
});
