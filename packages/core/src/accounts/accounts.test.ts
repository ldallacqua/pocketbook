import { describe, expect, it } from "vitest";
import { expectDomainError, newAccount, setupTestDatabase } from "../test-support";
import { createTransaction, createTransfer, listTransactions } from "../transactions/service";
import { createAccount, deleteAccount, getAccount, listAccounts, updateAccount } from "./service";

const db = setupTestDatabase();

describe("accounts", () => {
  it("stores the opening balance as an opening adjustment", async () => {
    const { result } = await createAccount(db.ctx, {
      name: "  Reserva  ",
      type: "savings",
      currency: "BRL",
      openingBalanceCents: 800_000,
      openingDate: "2026-11-01",
    });
    expect(result.account.name).toBe("Reserva");
    const { items } = await listTransactions(db.t.db, { accountId: result.account.id });
    expect(items).toMatchObject([
      {
        kind: "adjustment",
        amountCents: 800_000,
        systemKey: "opening_balance",
        occurredOn: "2026-11-01",
      },
    ]);
    expect((await getAccount(db.t.db, result.account.id))?.balanceCents).toBe(800_000);
  });

  it("allows a negative opening balance (a card's current bill) and no entry for zero", async () => {
    const card = await newAccount(db.ctx, {
      name: "Cartão",
      type: "credit_card",
      openingBalanceCents: -118_040,
    });
    expect((await getAccount(db.t.db, card.id))?.balanceCents).toBe(-118_040);
    const empty = await newAccount(db.ctx, { name: "Carteira", type: "cash" });
    expect((await listTransactions(db.t.db, { accountId: empty.id })).items).toEqual([]);
  });

  it("counts only posted, not deleted entries in the balance", async () => {
    const account = await newAccount(db.ctx, { openingBalanceCents: 10_000 });
    const entry = { accountId: account.id, kind: "expense" as const, occurredOn: "2026-11-30" };
    await createTransaction(db.ctx, { ...entry, amountCents: 1_000 });
    await createTransaction(db.ctx, { ...entry, amountCents: 2_000, status: "pending" });
    expect((await getAccount(db.t.db, account.id))?.balanceCents).toBe(9_000);
  });

  it("lists accounts in order, hiding archived ones unless asked", async () => {
    const a = await newAccount(db.ctx, { name: "A" });
    const b = await newAccount(db.ctx, { name: "B" });
    await updateAccount(db.ctx, { id: a.id, archived: true });
    expect((await listAccounts(db.t.db)).map((x) => x.name)).toEqual(["B"]);
    expect((await listAccounts(db.t.db, { includeArchived: true })).map((x) => x.id)).toEqual([
      a.id,
      b.id,
    ]);
  });

  it("refuses entries in an archived account", async () => {
    const account = await newAccount(db.ctx);
    await updateAccount(db.ctx, { id: account.id, archived: true });
    await expectDomainError(
      createTransaction(db.ctx, {
        accountId: account.id,
        kind: "expense",
        amountCents: 100,
        occurredOn: "2026-11-30",
      }),
      "validation",
    );
  });

  it("deletes an account with its entries and the other leg of its transfers", async () => {
    const checking = await newAccount(db.ctx, { openingBalanceCents: 50_000 });
    const savings = await newAccount(db.ctx, { name: "Reserva", type: "savings" });
    await createTransfer(db.ctx, {
      fromAccountId: checking.id,
      toAccountId: savings.id,
      amountCents: 20_000,
      occurredOn: "2026-11-30",
    });
    const { result } = await deleteAccount(db.ctx, { id: checking.id });
    expect(result.deletedTransactions).toBe(3);
    expect((await getAccount(db.t.db, savings.id))?.balanceCents).toBe(0);
  });

  it("validates input and reports every problem", async () => {
    const error = await expectDomainError(
      createAccount(db.ctx, {
        name: " ",
        type: "piggy_bank" as "cash",
        currency: "EUR" as "BRL",
        openingBalanceCents: 12.5,
      }),
      "validation",
    );
    const paths = (error as { details: { issues: { path: string }[] } }).details.issues.map(
      (i) => i.path,
    );
    expect(paths).toEqual(
      expect.arrayContaining(["name", "type", "currency", "openingBalanceCents"]),
    );
  });
});
