import { changeLog, operations, transactions } from "@pocketbook/db";
import { eq } from "drizzle-orm";
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { createAccount, deleteAccount, getAccount } from "../accounts/service";
import { createCategory, deleteCategory } from "../categories/service";
import { expectDomainError, newAccount, setupTestDatabase } from "../test-support";
import {
  createTransaction,
  deleteTransaction,
  getTransaction,
  updateTransaction,
} from "../transactions/service";
import type { WriteContext } from "./context";
import { listChanges, listOperations } from "./read";
import { undoOperation } from "./undo";

const db = setupTestDatabase();

function expense(ctx: WriteContext, accountId: string, amountCents: number, key?: string) {
  return createTransaction(
    ctx,
    { accountId, kind: "expense", amountCents, occurredOn: "2026-11-30", description: "Café" },
    { idempotencyKey: key },
  );
}

describe("operations", () => {
  it("records who wrote, from where, and the row before and after", async () => {
    const mcp: WriteContext = {
      ...db.ctx,
      actor: { type: "mcp_token", id: "token-1" },
      source: "mcp",
    };
    const account = await newAccount(db.ctx);
    const { operationId, result } = await expense(mcp, account.id, 790);

    const [op] = await db.t.db.select().from(operations).where(eq(operations.id, operationId));
    expect(op).toMatchObject({
      kind: "transaction.create",
      actorType: "mcp_token",
      actorId: "token-1",
      source: "mcp",
    });
    expect(result.transaction.source).toBe("mcp");

    const changes = await listChanges(db.t.db, operationId);
    expect(changes).toHaveLength(1);
    expect(changes[0]).toMatchObject({ entityType: "transaction", action: "create", before: null });
    expect(changes[0]?.after).toMatchObject({ amountCents: -790, description: "Café" });
  });

  it("writes nothing for an update that changes nothing", async () => {
    const account = await newAccount(db.ctx);
    const created = await expense(db.ctx, account.id, 790);
    const { operationId } = await updateTransaction(db.ctx, {
      id: created.result.transaction.id,
      description: "Café",
    });
    expect(await listChanges(db.t.db, operationId)).toEqual([]);
  });

  it("rolls everything back when a write fails halfway", async () => {
    const account = await newAccount(db.ctx);
    const before = (await listOperations(db.t.db)).items.length;
    await expectDomainError(
      createTransaction(db.ctx, {
        accountId: account.id,
        kind: "expense",
        amountCents: 100,
        occurredOn: "2026-11-30",
        categoryId: "0192d4e0-0000-7000-8000-00000000dead",
      }),
      "not_found",
    );
    expect((await listOperations(db.t.db)).items).toHaveLength(before);
  });
});

describe("idempotency", () => {
  it("returns the first result for a repeated call and writes once", async () => {
    const account = await newAccount(db.ctx);
    const first = await expense(db.ctx, account.id, 4590, "statement-2026-11:line-7");
    const second = await expense(db.ctx, account.id, 4590, "statement-2026-11:line-7");

    expect(second.replayed).toBe(true);
    expect(second.operationId).toBe(first.operationId);
    expect(second.result.transaction.id).toBe(first.result.transaction.id);
    const rows = await db.t.db
      .select()
      .from(transactions)
      .where(eq(transactions.amountCents, -4590));
    expect(rows).toHaveLength(1);
  });

  it("refuses the same key with a different request", async () => {
    const account = await newAccount(db.ctx);
    await expense(db.ctx, account.id, 4590, "k1");
    await expectDomainError(expense(db.ctx, account.id, 4591, "k1"), "idempotency_key_reused");
  });

  it("scopes keys per actor", async () => {
    const account = await newAccount(db.ctx);
    const other: WriteContext = { ...db.ctx, actor: { type: "mcp_token", id: "token-2" } };
    const a = await expense(db.ctx, account.id, 100, "same-key");
    const b = await expense(other, account.id, 100, "same-key");
    expect(b.replayed).toBe(false);
    expect(b.result.transaction.id).not.toBe(a.result.transaction.id);
  });

  it("lets a key be used again after the first attempt failed", async () => {
    const account = await newAccount(db.ctx);
    // Fails inside the operation (unknown category), after the key was claimed: the rollback
    // must release the key.
    await expectDomainError(
      createTransaction(
        db.ctx,
        {
          accountId: account.id,
          kind: "expense",
          amountCents: 100,
          occurredOn: "2026-11-30",
          categoryId: "0192d4e0-0000-7000-8000-00000000dead",
        },
        { idempotencyKey: "retry-me" },
      ),
      "not_found",
    );
    const ok = await expense(db.ctx, account.id, 100, "retry-me");
    expect(ok.replayed).toBe(false);
  });
});

describe("undo", () => {
  it("undoes a create, and only once", async () => {
    const account = await newAccount(db.ctx);
    const created = await expense(db.ctx, account.id, 4590);
    const undo = await undoOperation(db.ctx, { operationId: created.operationId });

    expect(undo.result.entities).toEqual([
      { entityType: "transaction", entityId: created.result.transaction.id },
    ]);
    expect(await getTransaction(db.t.db, created.result.transaction.id)).toBeNull();
    expect((await getAccount(db.t.db, account.id))?.balanceCents).toBe(0);

    const [op] = await db.t.db
      .select()
      .from(operations)
      .where(eq(operations.id, created.operationId));
    expect(op?.undoneByOperationId).toBe(undo.operationId);
    await expectDomainError(
      undoOperation(db.ctx, { operationId: created.operationId }),
      "already_undone",
    );
    await expectDomainError(
      undoOperation(db.ctx, { operationId: undo.operationId }),
      "not_undoable",
    );
  });

  it("puts back the values an update replaced", async () => {
    const account = await newAccount(db.ctx);
    const created = await expense(db.ctx, account.id, 4590);
    const id = created.result.transaction.id;
    const edit = await updateTransaction(db.ctx, { id, amountCents: 5000, description: "Jantar" });
    await undoOperation(db.ctx, { operationId: edit.operationId });

    expect(await getTransaction(db.t.db, id)).toMatchObject({
      amountCents: -4590,
      description: "Café",
    });
  });

  it("brings a deleted entry back", async () => {
    const account = await newAccount(db.ctx);
    const created = await expense(db.ctx, account.id, 4590);
    const removal = await deleteTransaction(db.ctx, { id: created.result.transaction.id });
    await undoOperation(db.ctx, { operationId: removal.operationId });

    expect(await getTransaction(db.t.db, created.result.transaction.id)).not.toBeNull();
    const changes = await listChanges(db.t.db, removal.operationId);
    expect(changes.map((c) => c.action)).toEqual(["delete"]);
  });

  it("refuses when a later operation changed the same entry, until that one is undone", async () => {
    const account = await newAccount(db.ctx);
    const created = await expense(db.ctx, account.id, 4590);
    const id = created.result.transaction.id;
    const edit = await updateTransaction(db.ctx, { id, description: "Padaria" });

    const error = await expectDomainError(
      undoOperation(db.ctx, { operationId: created.operationId }),
      "undo_conflict",
    );
    expect(error).toMatchObject({
      details: { conflicts: [{ entityType: "transaction", entityId: id }] },
    });

    await undoOperation(db.ctx, { operationId: edit.operationId });
    await undoOperation(db.ctx, { operationId: created.operationId });
    expect(await getTransaction(db.t.db, id)).toBeNull();
  });

  it("will not remove an account that got entries after it was created", async () => {
    const { result, operationId } = await createAccount(db.ctx, {
      name: "Nova",
      type: "checking",
      currency: "BRL",
    });
    await expense(db.ctx, result.account.id, 100);
    await expectDomainError(undoOperation(db.ctx, { operationId }), "undo_conflict");
  });

  it("restores a deleted account together with its entries", async () => {
    const account = await newAccount(db.ctx, { openingBalanceCents: 100_000 });
    await expense(db.ctx, account.id, 4590);
    const removal = await deleteAccount(db.ctx, { id: account.id });
    expect(await getAccount(db.t.db, account.id)).toBeNull();

    await undoOperation(db.ctx, { operationId: removal.operationId });
    expect((await getAccount(db.t.db, account.id))?.balanceCents).toBe(100_000 - 4590);
  });

  it("will not restore an entry into a category deleted since", async () => {
    const account = await newAccount(db.ctx);
    const { result: cat } = await createCategory(db.ctx, {
      kind: "expense",
      name: "Padaria",
      icon: "croissant",
    });
    const created = await createTransaction(db.ctx, {
      accountId: account.id,
      kind: "expense",
      amountCents: 900,
      occurredOn: "2026-11-30",
      categoryId: cat.category.id,
    });
    const removal = await deleteTransaction(db.ctx, { id: created.result.transaction.id });
    await deleteCategory(db.ctx, { id: cat.category.id });

    await expectDomainError(
      undoOperation(db.ctx, { operationId: removal.operationId }),
      "undo_conflict",
    );
  });

  it("keeps the balance equal to the entries left, whatever is undone", async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.array(
          fc.record({
            amount: fc.integer({ min: 1, max: 5_000_000 }),
            undo: fc.boolean(),
          }),
          { minLength: 1, maxLength: 12 },
        ),
        async (steps) => {
          await db.t.reset();
          const account = await newAccount(db.ctx);
          const created = [];
          for (const step of steps) created.push(await expense(db.ctx, account.id, step.amount));
          // Undo in reverse creation order, like repeated taps on "Desfazer".
          for (const [index, step] of [...steps.entries()].reverse()) {
            const op = created[index];
            if (step.undo && op) await undoOperation(db.ctx, { operationId: op.operationId });
          }
          const expected = steps.reduce((total, s) => (s.undo ? total : total - s.amount), 0);
          expect((await getAccount(db.t.db, account.id))?.balanceCents).toBe(expected);
        },
      ),
      { numRuns: 25 },
    );
  });
});

describe("change log", () => {
  it("logs undo writes as their own operation", async () => {
    const account = await newAccount(db.ctx);
    const created = await expense(db.ctx, account.id, 100);
    const undo = await undoOperation(db.ctx, { operationId: created.operationId });
    const rows = await db.t.db
      .select()
      .from(changeLog)
      .where(eq(changeLog.operationId, undo.operationId));
    expect(rows.map((r) => r.action)).toEqual(["delete"]);
  });
});
