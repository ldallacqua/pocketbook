// Drizzle schema. Every change here ships as a new SQL migration (`pnpm db:generate`); applied
// migrations are never edited. Money is integer cents next to its currency (ADR 0005); rows are
// soft-deleted (ADR 0006); every write is recorded by an operation (ADR 0007).
import { sql } from "drizzle-orm";
import {
  type AnyPgColumn,
  bigint,
  check,
  date,
  foreignKey,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  smallint,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import {
  ACCOUNT_TYPES,
  ACTOR_TYPES,
  CATEGORY_KINDS,
  CHANGE_ACTIONS,
  CURRENCIES,
  ENTITY_TYPES,
  PAYMENT_METHODS,
  SOURCES,
  TRANSACTION_KINDS,
  TRANSACTION_STATUSES,
} from "./enums";

export const currencyEnum = pgEnum("currency", CURRENCIES);
export const accountTypeEnum = pgEnum("account_type", ACCOUNT_TYPES);
export const transactionKindEnum = pgEnum("transaction_kind", TRANSACTION_KINDS);
export const transactionStatusEnum = pgEnum("transaction_status", TRANSACTION_STATUSES);
export const paymentMethodEnum = pgEnum("payment_method", PAYMENT_METHODS);
export const sourceEnum = pgEnum("source", SOURCES);
export const categoryKindEnum = pgEnum("category_kind", CATEGORY_KINDS);
export const actorTypeEnum = pgEnum("actor_type", ACTOR_TYPES);
export const entityTypeEnum = pgEnum("entity_type", ENTITY_TYPES);
export const changeActionEnum = pgEnum("change_action", CHANGE_ACTIONS);

// Timestamps travel as strings so a row survives a JSON round trip in the change log unchanged.
const instant = (name: string) => timestamp(name, { withTimezone: true, mode: "string" });

const lifecycle = () => ({
  createdAt: instant("created_at").notNull().defaultNow(),
  updatedAt: instant("updated_at").notNull().defaultNow(),
  deletedAt: instant("deleted_at"),
});

export const accounts = pgTable(
  "accounts",
  {
    id: uuid("id").primaryKey(),
    name: text("name").notNull(),
    type: accountTypeEnum("type").notNull(),
    currency: currencyEnum("currency").notNull(),
    institution: text("institution"),
    sortOrder: integer("sort_order").notNull().default(0),
    archivedAt: instant("archived_at"),
    ...lifecycle(),
  },
  (t) => [
    // Target of the transactions (account_id, currency) foreign key: a transaction's currency is
    // always its account's currency, enforced by the database.
    unique("accounts_id_currency_unique").on(t.id, t.currency),
    check("accounts_name_not_blank", sql`btrim(${t.name}) <> ''`),
  ],
);

export const categories = pgTable(
  "categories",
  {
    id: uuid("id").primaryKey(),
    kind: categoryKindEnum("kind").notNull(),
    // Default categories have a system key and no name: the UI translates the key until the
    // owner renames the category (ADR 0010).
    systemKey: text("system_key"),
    name: text("name"),
    icon: text("icon").notNull(),
    colorSlot: smallint("color_slot"),
    sortOrder: integer("sort_order").notNull().default(0),
    archivedAt: instant("archived_at"),
    ...lifecycle(),
  },
  (t) => [
    uniqueIndex("categories_system_key_unique")
      .on(t.systemKey)
      .where(sql`${t.systemKey} is not null`),
    // coalesce: in a CHECK, `null or null` passes, so a missing name must compare as ''.
    check(
      "categories_named",
      sql`${t.systemKey} is not null or coalesce(btrim(${t.name}), '') <> ''`,
    ),
    check("categories_color_slot_range", sql`${t.colorSlot} between 0 and 12`),
  ],
);

export const transactions = pgTable(
  "transactions",
  {
    id: uuid("id").primaryKey(),
    accountId: uuid("account_id").notNull(),
    currency: currencyEnum("currency").notNull(),
    kind: transactionKindEnum("kind").notNull(),
    status: transactionStatusEnum("status").notNull().default("posted"),
    // Signed: money out of the account is negative (ADR 0006).
    amountCents: bigint("amount_cents", { mode: "number" }).notNull(),
    // Business date in America/Sao_Paulo, no time component.
    occurredOn: date("occurred_on", { mode: "string" }).notNull(),
    description: text("description").notNull().default(""),
    // Set on rows the system creates, such as `opening_balance`; the UI translates the key when
    // the description is empty.
    systemKey: text("system_key"),
    notes: text("notes"),
    categoryId: uuid("category_id").references(() => categories.id),
    paymentMethod: paymentMethodEnum("payment_method"),
    transferGroupId: uuid("transfer_group_id"),
    source: sourceEnum("source").notNull().default("manual"),
    externalId: text("external_id"),
    dedupeKey: text("dedupe_key"),
    ...lifecycle(),
  },
  (t) => [
    foreignKey({
      name: "transactions_account_currency_fk",
      columns: [t.accountId, t.currency],
      foreignColumns: [accounts.id, accounts.currency],
    }),
    check("transactions_amount_not_zero", sql`${t.amountCents} <> 0`),
    check("transactions_expense_negative", sql`${t.kind} <> 'expense' or ${t.amountCents} < 0`),
    check("transactions_income_positive", sql`${t.kind} <> 'income' or ${t.amountCents} > 0`),
    check(
      "transactions_transfer_grouped",
      sql`(${t.kind} = 'transfer') = (${t.transferGroupId} is not null)`,
    ),
    index("transactions_account_date_idx").on(t.accountId, t.occurredOn),
    index("transactions_date_idx").on(t.occurredOn.desc(), t.id.desc()),
    index("transactions_category_idx").on(t.categoryId),
    index("transactions_transfer_group_idx").on(t.transferGroupId),
    index("transactions_dedupe_idx").on(t.accountId, t.dedupeKey),
    // Imported rows can never come back twice, even after the owner deletes them.
    uniqueIndex("transactions_external_id_unique")
      .on(t.source, t.accountId, t.externalId)
      .where(sql`${t.externalId} is not null`),
  ],
);

export const operations = pgTable(
  "operations",
  {
    id: uuid("id").primaryKey(),
    // What happened, as a stable key the UI translates, for example `transaction.create`.
    kind: text("kind").notNull(),
    actorType: actorTypeEnum("actor_type").notNull(),
    // The MCP token id or the owner's user id; empty for the system.
    actorId: text("actor_id").notNull().default(""),
    source: sourceEnum("source").notNull(),
    idempotencyKey: text("idempotency_key"),
    // Hash of the request, so a reused idempotency key with different content is refused.
    requestHash: text("request_hash"),
    params: jsonb("params").$type<Record<string, unknown>>().notNull().default({}),
    result: jsonb("result").$type<unknown>(),
    undoesOperationId: uuid("undoes_operation_id").references((): AnyPgColumn => operations.id),
    undoneByOperationId: uuid("undone_by_operation_id").references(
      (): AnyPgColumn => operations.id,
    ),
    undoneAt: instant("undone_at"),
    createdAt: instant("created_at").notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("operations_idempotency_unique")
      .on(t.actorType, t.actorId, t.idempotencyKey)
      .where(sql`${t.idempotencyKey} is not null`),
    index("operations_created_idx").on(t.createdAt.desc(), t.id.desc()),
  ],
);

export const changeLog = pgTable(
  "change_log",
  {
    seq: bigint("seq", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    operationId: uuid("operation_id")
      .notNull()
      .references(() => operations.id),
    entityType: entityTypeEnum("entity_type").notNull(),
    entityId: uuid("entity_id").notNull(),
    action: changeActionEnum("action").notNull(),
    before: jsonb("before").$type<Record<string, unknown>>(),
    after: jsonb("after").$type<Record<string, unknown>>(),
    createdAt: instant("created_at").notNull().defaultNow(),
  },
  (t) => [
    index("change_log_operation_idx").on(t.operationId, t.seq),
    index("change_log_entity_idx").on(t.entityType, t.entityId, t.seq),
  ],
);

export type AccountRow = typeof accounts.$inferSelect;
export type CategoryRow = typeof categories.$inferSelect;
export type TransactionRow = typeof transactions.$inferSelect;
export type OperationRow = typeof operations.$inferSelect;
export type ChangeLogRow = typeof changeLog.$inferSelect;
