import { describe, expect, it } from "vitest";
import { SYSTEM } from "../operations/context";
import { expectDomainError, newAccount, setupTestDatabase } from "../test-support";
import { createTransaction } from "../transactions/service";
import { DEFAULT_CATEGORIES } from "./defaults";
import {
  createCategory,
  deleteCategory,
  ensureDefaultCategories,
  listCategories,
  updateCategory,
} from "./service";

const db = setupTestDatabase();

describe("categories", () => {
  it("creates the defaults once", async () => {
    const ctx = { ...db.ctx, actor: SYSTEM, source: "system" as const };
    const first = await ensureDefaultCategories(ctx);
    expect(first?.result.createdIds).toHaveLength(DEFAULT_CATEGORIES.length);
    expect(await ensureDefaultCategories(ctx)).toBeNull();

    const all = await listCategories(db.t.db);
    expect(all.map((c) => c.systemKey)).toEqual(DEFAULT_CATEGORIES.map((c) => c.systemKey));
    expect(all.every((c) => c.name === null)).toBe(true);
  });

  it("renames a default category without losing its system key", async () => {
    await ensureDefaultCategories(db.ctx);
    const [groceries] = await listCategories(db.t.db, { kind: "expense" });
    const { result } = await updateCategory(db.ctx, {
      id: groceries?.id as string,
      name: "Feira e mercado",
    });
    expect(result.category).toMatchObject({ name: "Feira e mercado", systemKey: "groceries" });
  });

  it("keeps a category that is in use; archiving hides it instead", async () => {
    const account = await newAccount(db.ctx);
    const { result } = await createCategory(db.ctx, {
      kind: "expense",
      name: "Padaria",
      icon: "croissant",
      colorSlot: 6,
    });
    const id = result.category.id;
    await createTransaction(db.ctx, {
      accountId: account.id,
      kind: "expense",
      amountCents: 900,
      occurredOn: "2026-11-30",
      categoryId: id,
    });
    await expectDomainError(deleteCategory(db.ctx, { id }), "in_use");

    await updateCategory(db.ctx, { id, archived: true });
    expect((await listCategories(db.t.db)).map((c) => c.id)).not.toContain(id);
    expect((await listCategories(db.t.db, { includeArchived: true })).map((c) => c.id)).toContain(
      id,
    );
  });

  it("deletes an unused category", async () => {
    const { result } = await createCategory(db.ctx, {
      kind: "income",
      name: "Bicos",
      icon: "coins",
    });
    await deleteCategory(db.ctx, { id: result.category.id });
    expect(await listCategories(db.t.db)).toEqual([]);
  });
});
