import { type CategoryKind, type CategoryRow, categories, type Executor } from "@pocketbook/db";
import { and, asc, eq, inArray, isNotNull, isNull, max } from "drizzle-orm";
import { newId } from "../ids";
import {
  type CreateCategoryInput,
  createCategoryInput,
  type IdInput,
  idInput,
  parseInput,
  type UpdateCategoryInput,
  updateCategoryInput,
} from "../inputs";
import type { WriteContext, WriteOptions } from "../operations/context";
import { assertCategoryDeletable } from "../operations/integrity";
import { runOperation } from "../operations/run";
import { DEFAULT_CATEGORIES } from "./defaults";

export async function createCategory(
  ctx: WriteContext,
  input: CreateCategoryInput,
  options: WriteOptions = {},
) {
  const data = parseInput(createCategoryInput, input);
  return runOperation(
    ctx,
    { kind: "category.create", params: { name: data.name }, request: input },
    options,
    async (op) => {
      const [last] = await op.tx
        .select({ value: max(categories.sortOrder) })
        .from(categories)
        .where(and(eq(categories.kind, data.kind), isNull(categories.deletedAt)));
      const category = await op.insert("category", {
        id: newId(),
        kind: data.kind,
        name: data.name,
        icon: data.icon,
        colorSlot: data.colorSlot ?? null,
        sortOrder: (last?.value ?? -1) + 1,
      });
      return { category };
    },
  );
}

/** Renames (a default category keeps its system key), changes icon or color, archives. */
export async function updateCategory(
  ctx: WriteContext,
  input: UpdateCategoryInput,
  options: WriteOptions = {},
) {
  const data = parseInput(updateCategoryInput, input);
  return runOperation(
    ctx,
    { kind: "category.update", params: { id: data.id }, request: input },
    options,
    async (op) => {
      const current = await op.get("category", data.id);
      const archivedAt =
        data.archived === undefined
          ? undefined
          : data.archived
            ? (current.archivedAt ?? new Date().toISOString())
            : null;
      const category = await op.update("category", data.id, {
        name: data.name,
        icon: data.icon,
        colorSlot: data.colorSlot,
        sortOrder: data.sortOrder,
        archivedAt,
      });
      return { category };
    },
  );
}

/** Deletes a category nobody uses; one in use is refused with `in_use` (archive it instead). */
export async function deleteCategory(
  ctx: WriteContext,
  input: IdInput,
  options: WriteOptions = {},
) {
  const { id } = parseInput(idInput, input);
  return runOperation(
    ctx,
    { kind: "category.delete", params: { id }, request: input },
    options,
    async (op) => {
      await op.get("category", id);
      await assertCategoryDeletable(op.tx, id);
      await op.softDelete("category", id);
      return { categoryId: id };
    },
  );
}

/**
 * Creates the default categories that do not exist yet (by system key). Safe to call again:
 * when nothing is missing it writes nothing and returns null.
 */
export async function ensureDefaultCategories(ctx: WriteContext, options: WriteOptions = {}) {
  const existing = await ctx.db
    .select({ systemKey: categories.systemKey })
    .from(categories)
    .where(
      and(
        isNotNull(categories.systemKey),
        inArray(
          categories.systemKey,
          DEFAULT_CATEGORIES.map((c) => c.systemKey),
        ),
      ),
    );
  const have = new Set(existing.map((row) => row.systemKey));
  const missing = DEFAULT_CATEGORIES.filter((c) => !have.has(c.systemKey));
  if (missing.length === 0) return null;

  return runOperation(
    ctx,
    {
      kind: "category.create_defaults",
      params: { count: missing.length },
      request: { systemKeys: missing.map((c) => c.systemKey) },
    },
    options,
    async (op) => {
      const created: string[] = [];
      for (const item of missing) {
        const category = await op.insert("category", {
          id: newId(),
          kind: item.kind,
          systemKey: item.systemKey,
          icon: item.icon,
          colorSlot: item.colorSlot,
          // The design's order; categories the owner adds later go after these.
          sortOrder: DEFAULT_CATEGORIES.indexOf(item),
        });
        created.push(category.id);
      }
      return { createdIds: created };
    },
  );
}

export async function listCategories(
  db: Executor,
  options: { kind?: CategoryKind; includeArchived?: boolean } = {},
): Promise<CategoryRow[]> {
  return db
    .select()
    .from(categories)
    .where(
      and(
        isNull(categories.deletedAt),
        options.kind ? eq(categories.kind, options.kind) : undefined,
        options.includeArchived ? undefined : isNull(categories.archivedAt),
      ),
    )
    .orderBy(asc(categories.kind), asc(categories.sortOrder), asc(categories.id));
}
