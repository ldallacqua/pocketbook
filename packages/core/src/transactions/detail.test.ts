import { describe, expect, it } from "vitest";
import { SYSTEM } from "../operations/context";
import { expectDomainError, newAccount, setupTestDatabase } from "../test-support";
import { getTransactionDetail } from "./detail";
import { createTransaction, createTransfer, deleteTransaction } from "./service";

const db = setupTestDatabase();

describe("getTransactionDetail", () => {
  it("returns the entry and who created it", async () => {
    const account = await newAccount(db.ctx);
    const base = { accountId: account.id, kind: "expense" as const, occurredOn: "2026-11-30" };
    const mine = await createTransaction(db.ctx, { ...base, amountCents: 1840 });
    const system = await createTransaction(
      { ...db.ctx, actor: SYSTEM },
      { ...base, amountCents: 750 },
    );
    const detail = await getTransactionDetail(db.t.db, mine.result.transaction.id);
    expect(detail).toMatchObject({
      transaction: { amountCents: -1840 },
      counterpart: null,
      createdBy: "owner",
    });
    expect((await getTransactionDetail(db.t.db, system.result.transaction.id))?.createdBy).toBe(
      "system",
    );
  });

  it("includes the other leg of a transfer", async () => {
    const from = await newAccount(db.ctx);
    const to = await newAccount(db.ctx, { name: "Reserva", type: "savings" });
    const { result } = await createTransfer(db.ctx, {
      fromAccountId: from.id,
      toAccountId: to.id,
      amountCents: 50_000,
      occurredOn: "2026-11-28",
    });
    const detail = await getTransactionDetail(db.t.db, result.fromTransactionId);
    expect(detail?.counterpart).toMatchObject({ id: result.toTransactionId, accountId: to.id });
  });

  it("finds nothing for a deleted entry and refuses a malformed id", async () => {
    const account = await newAccount(db.ctx);
    const { result } = await createTransaction(db.ctx, {
      accountId: account.id,
      kind: "expense",
      amountCents: 100,
      occurredOn: "2026-11-30",
    });
    await deleteTransaction(db.ctx, { id: result.transaction.id });
    expect(await getTransactionDetail(db.t.db, result.transaction.id)).toBeNull();
    await expectDomainError(getTransactionDetail(db.t.db, "nope"), "validation");
  });
});
