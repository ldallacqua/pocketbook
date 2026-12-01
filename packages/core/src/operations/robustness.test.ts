// What callers get for bad input and for the failures Postgres asks clients to retry.
import { describe, expect, it } from "vitest";
import { createAccount, getAccount } from "../accounts/service";
import { expectDomainError, newAccount, setupTestDatabase } from "../test-support";
import { getTransaction, listTransactions } from "../transactions/service";
import { listChanges, listOperations } from "./read";
import { runOperation } from "./run";
import { undoOperation } from "./undo";

const db = setupTestDatabase();

/** The shape Drizzle gives a Postgres error: its own error with the driver's error as `cause`. */
function postgresError(code: string, constraint?: string) {
  return Object.assign(new Error("Failed query: …"), {
    cause: Object.assign(new Error("postgres"), { code, constraint_name: constraint }),
  });
}

describe("malformed ids and filters are validation errors, not database errors", () => {
  it.each([
    ["getAccount", () => getAccount(db.t.db, "abc")],
    ["getTransaction", () => getTransaction(db.t.db, "1; drop table accounts")],
    ["listChanges", () => listChanges(db.t.db, "abc")],
    ["listOperations", () => listOperations(db.t.db, { before: "abc" })],
    ["listTransactions accountId", () => listTransactions(db.t.db, { accountId: "abc" })],
    ["listTransactions cursor", () => listTransactions(db.t.db, { cursor: "x_y" })],
    ["listTransactions kind", () => listTransactions(db.t.db, { kind: "refund" as "income" })],
    ["listTransactions limit", () => listTransactions(db.t.db, { limit: Number.NaN })],
    ["listTransactions date", () => listTransactions(db.t.db, { from: "2026-02-30" })],
    ["undoOperation", () => undoOperation(db.ctx, { operationId: "abc" })],
  ])("%s", async (_name, call) => {
    await expectDomainError(call(), "validation");
  });

  it("finds nothing (not an error) for a well-formed id that does not exist", async () => {
    expect(await getAccount(db.t.db, "0192d4e0-0000-7000-8000-000000000000")).toBeNull();
  });
});

describe("account rules", () => {
  it("keeps a USD wallet in US dollars", async () => {
    await expectDomainError(
      createAccount(db.ctx, { name: "Dólar", type: "usd_wallet", currency: "BRL" }),
      "validation",
    );
  });
});

describe("retries and database guards", () => {
  it("runs the whole operation again after a deadlock, with a fresh operation", async () => {
    const account = await newAccount(db.ctx);
    const seen: string[] = [];
    const outcome = await runOperation(
      db.ctx,
      { kind: "test.retry", request: {} },
      {},
      async (op) => {
        seen.push(op.operationId);
        if (seen.length === 1) throw postgresError("40P01");
        await op.update("account", account.id, { name: "Depois do retry" });
        return { ok: true };
      },
    );
    expect(seen).toHaveLength(2);
    expect(new Set(seen).size).toBe(2);
    expect(outcome.operationId).toBe(seen[1]);
    expect((await getAccount(db.t.db, account.id))?.name).toBe("Depois do retry");
  });

  it("gives up after three attempts", async () => {
    let attempts = 0;
    const failing = runOperation(db.ctx, { kind: "test.retry", request: {} }, {}, async () => {
      attempts += 1;
      throw postgresError("40001");
    });
    await expect(failing).rejects.toThrow("Failed query");
    expect(attempts).toBe(3);
  });

  it("does not retry other database errors", async () => {
    let attempts = 0;
    const failing = runOperation(db.ctx, { kind: "test.retry", request: {} }, {}, async () => {
      attempts += 1;
      throw postgresError("23514");
    });
    await expect(failing).rejects.toThrow("Failed query");
    expect(attempts).toBe(1);
  });

  it("turns an import race caught by the unique index into a duplicate error", async () => {
    const failing = runOperation(db.ctx, { kind: "test.race", request: {} }, {}, async () => {
      throw postgresError("23505", "transactions_external_id_unique");
    });
    await expectDomainError(failing, "duplicate");
  });
});
