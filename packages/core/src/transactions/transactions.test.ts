import { describe, expect, it } from "vitest";
import { getAccount } from "../accounts/service";
import { ensureDefaultCategories, listCategories } from "../categories/service";
import type { WriteContext } from "../operations/context";
import { expectDomainError, newAccount, setupTestDatabase } from "../test-support";
import {
  createTransaction,
  createTransfer,
  deleteTransaction,
  getTransaction,
  listTransactions,
  updateTransaction,
} from "./service";

const db = setupTestDatabase();

async function categoryId(systemKey: string) {
  await ensureDefaultCategories(db.ctx);
  const found = (await listCategories(db.t.db)).find((c) => c.systemKey === systemKey);
  return found?.id as string;
}

describe("transactions", () => {
  it("stores expenses negative and income positive, from positive input", async () => {
    const account = await newAccount(db.ctx);
    const base = { accountId: account.id, occurredOn: "2026-11-30" };
    const out = await createTransaction(db.ctx, { ...base, kind: "expense", amountCents: 4590 });
    const inc = await createTransaction(db.ctx, { ...base, kind: "income", amountCents: 100_000 });
    expect(out.result.transaction.amountCents).toBe(-4590);
    expect(inc.result.transaction.amountCents).toBe(100_000);
    expect(out.result.transaction.currency).toBe("BRL");
    expect((await getAccount(db.t.db, account.id))?.balanceCents).toBe(95_410);
  });

  it("asks for a positive amount and a real date", async () => {
    const account = await newAccount(db.ctx);
    const base = { accountId: account.id, kind: "expense" as const };
    await expectDomainError(
      createTransaction(db.ctx, { ...base, amountCents: -4590, occurredOn: "2026-11-30" }),
      "validation",
    );
    await expectDomainError(
      createTransaction(db.ctx, { ...base, amountCents: 0, occurredOn: "2026-11-30" }),
      "validation",
    );
    await expectDomainError(
      createTransaction(db.ctx, { ...base, amountCents: 45.9, occurredOn: "2026-11-30" }),
      "validation",
    );
    await expectDomainError(
      createTransaction(db.ctx, { ...base, amountCents: 100, occurredOn: "2026-02-30" }),
      "validation",
    );
  });

  it("allows a negative adjustment (balance correction)", async () => {
    const account = await newAccount(db.ctx, { openingBalanceCents: 1000 });
    await createTransaction(db.ctx, {
      accountId: account.id,
      kind: "adjustment",
      amountCents: -250,
      occurredOn: "2026-11-30",
    });
    expect((await getAccount(db.t.db, account.id))?.balanceCents).toBe(750);
  });

  it("matches the category kind to the entry", async () => {
    const account = await newAccount(db.ctx);
    await expectDomainError(
      createTransaction(db.ctx, {
        accountId: account.id,
        kind: "expense",
        amountCents: 100,
        occurredOn: "2026-11-30",
        categoryId: await categoryId("salary"),
      }),
      "validation",
    );
  });

  it("never imports the same external row twice", async () => {
    const account = await newAccount(db.ctx);
    const imported: WriteContext = { ...db.ctx, source: "import" };
    const line = {
      accountId: account.id,
      kind: "expense" as const,
      amountCents: 4590,
      occurredOn: "2026-11-30",
      externalId: "nubank-2026-11-30-001",
    };
    await createTransaction(imported, line);
    await expectDomainError(createTransaction(imported, line), "duplicate");
  });

  it("switching expense ↔ income flips the sign and drops a category of the other kind", async () => {
    const account = await newAccount(db.ctx);
    const created = await createTransaction(db.ctx, {
      accountId: account.id,
      kind: "expense",
      amountCents: 3000,
      occurredOn: "2026-11-30",
      categoryId: await categoryId("restaurants"),
    });
    const { result } = await updateTransaction(db.ctx, {
      id: created.result.transaction.id,
      kind: "income",
    });
    expect(result.transaction).toMatchObject({
      kind: "income",
      amountCents: 3000,
      categoryId: null,
    });
  });

  it("moves an entry only to an account with the same currency", async () => {
    const brl = await newAccount(db.ctx);
    const usd = await newAccount(db.ctx, { name: "Dólar", type: "usd_wallet", currency: "USD" });
    const created = await createTransaction(db.ctx, {
      accountId: brl.id,
      kind: "expense",
      amountCents: 100,
      occurredOn: "2026-11-30",
    });
    await expectDomainError(
      updateTransaction(db.ctx, { id: created.result.transaction.id, accountId: usd.id }),
      "currency_mismatch",
    );
  });
});

describe("transfers", () => {
  it("moves money between two accounts as two linked entries", async () => {
    const checking = await newAccount(db.ctx, { openingBalanceCents: 300_000 });
    const savings = await newAccount(db.ctx, { name: "Reserva", type: "savings" });
    const { result } = await createTransfer(db.ctx, {
      fromAccountId: checking.id,
      toAccountId: savings.id,
      amountCents: 50_000,
      occurredOn: "2026-11-30",
      description: "Aporte na reserva",
    });
    const out = await getTransaction(db.t.db, result.fromTransactionId);
    const into = await getTransaction(db.t.db, result.toTransactionId);
    expect(out).toMatchObject({ kind: "transfer", amountCents: -50_000 });
    expect(into).toMatchObject({ kind: "transfer", amountCents: 50_000 });
    expect(out?.transferGroupId).toBe(into?.transferGroupId);
    expect((await getAccount(db.t.db, checking.id))?.balanceCents).toBe(250_000);
    expect((await getAccount(db.t.db, savings.id))?.balanceCents).toBe(50_000);
  });

  it("refuses BRL → USD: that is a conversion", async () => {
    const brl = await newAccount(db.ctx);
    const usd = await newAccount(db.ctx, { name: "Dólar", type: "usd_wallet", currency: "USD" });
    await expectDomainError(
      createTransfer(db.ctx, {
        fromAccountId: usd.id,
        toAccountId: brl.id,
        amountCents: 100,
        occurredOn: "2026-11-30",
      }),
      "currency_mismatch",
    );
  });

  it("edits and deletes both legs together", async () => {
    const a = await newAccount(db.ctx);
    const b = await newAccount(db.ctx, { name: "B" });
    const { result } = await createTransfer(db.ctx, {
      fromAccountId: a.id,
      toAccountId: b.id,
      amountCents: 1000,
      occurredOn: "2026-11-30",
    });
    await updateTransaction(db.ctx, { id: result.toTransactionId, amountCents: 1500 });
    expect((await getAccount(db.t.db, a.id))?.balanceCents).toBe(-1500);
    expect((await getAccount(db.t.db, b.id))?.balanceCents).toBe(1500);
    await expectDomainError(
      updateTransaction(db.ctx, { id: result.toTransactionId, accountId: a.id }),
      "validation",
    );

    const { result: removed } = await deleteTransaction(db.ctx, { id: result.fromTransactionId });
    expect(removed.deletedIds).toHaveLength(2);
    expect((await getAccount(db.t.db, b.id))?.balanceCents).toBe(0);
  });
});

describe("listing", () => {
  it("pages newest first without skipping or repeating", async () => {
    const account = await newAccount(db.ctx);
    const days = ["2026-11-28", "2026-11-30", "2026-11-29", "2026-11-30", "2026-11-28"];
    for (const [i, day] of days.entries()) {
      await createTransaction(db.ctx, {
        accountId: account.id,
        kind: "expense",
        amountCents: 100 + i,
        occurredOn: day,
      });
    }
    const seen: string[] = [];
    let cursor: string | undefined;
    do {
      const page = await listTransactions(db.t.db, { accountId: account.id, limit: 2, cursor });
      seen.push(...page.items.map((t) => `${t.occurredOn}:${-t.amountCents}`));
      cursor = page.nextCursor ?? undefined;
    } while (cursor);
    expect(seen).toEqual([
      "2026-11-30:103",
      "2026-11-30:101",
      "2026-11-29:102",
      "2026-11-28:104",
      "2026-11-28:100",
    ]);
  });

  it("filters by date, search (wildcards are literal) and uncategorized", async () => {
    const account = await newAccount(db.ctx);
    const groceries = await categoryId("groceries");
    const add = (description: string, occurredOn: string, category?: string) =>
      createTransaction(db.ctx, {
        accountId: account.id,
        kind: "expense",
        amountCents: 100,
        occurredOn,
        description,
        categoryId: category,
      });
    await add("Mercado 50% off", "2026-11-10", groceries);
    await add("Mercado do bairro", "2026-11-20");
    await add("Padaria", "2026-10-31");

    const november = await listTransactions(db.t.db, { from: "2026-11-01", to: "2026-11-30" });
    expect(november.items.map((t) => t.description)).toEqual([
      "Mercado do bairro",
      "Mercado 50% off",
    ]);
    const literal = await listTransactions(db.t.db, { search: "50%" });
    expect(literal.items.map((t) => t.description)).toEqual(["Mercado 50% off"]);
    const uncategorized = await listTransactions(db.t.db, { categoryId: null });
    expect(uncategorized.items.map((t) => t.description)).toEqual(["Mercado do bairro", "Padaria"]);
  });
});
