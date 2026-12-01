CREATE TYPE "public"."account_type" AS ENUM('checking', 'savings', 'investment', 'credit_card', 'cash', 'usd_wallet');--> statement-breakpoint
CREATE TYPE "public"."actor_type" AS ENUM('owner', 'mcp_token', 'system');--> statement-breakpoint
CREATE TYPE "public"."category_kind" AS ENUM('expense', 'income');--> statement-breakpoint
CREATE TYPE "public"."change_action" AS ENUM('create', 'update', 'delete', 'restore');--> statement-breakpoint
CREATE TYPE "public"."currency" AS ENUM('BRL', 'USD');--> statement-breakpoint
CREATE TYPE "public"."entity_type" AS ENUM('account', 'category', 'transaction');--> statement-breakpoint
CREATE TYPE "public"."payment_method" AS ENUM('pix', 'debit', 'credit', 'boleto', 'cash');--> statement-breakpoint
CREATE TYPE "public"."source" AS ENUM('manual', 'mcp', 'import', 'open_finance', 'system');--> statement-breakpoint
CREATE TYPE "public"."transaction_kind" AS ENUM('income', 'expense', 'transfer', 'adjustment');--> statement-breakpoint
CREATE TYPE "public"."transaction_status" AS ENUM('posted', 'pending');--> statement-breakpoint
CREATE TABLE "accounts" (
	"id" uuid PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"type" "account_type" NOT NULL,
	"currency" "currency" NOT NULL,
	"institution" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"archived_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	CONSTRAINT "accounts_id_currency_unique" UNIQUE("id","currency"),
	CONSTRAINT "accounts_name_not_blank" CHECK (btrim("accounts"."name") <> '')
);
--> statement-breakpoint
CREATE TABLE "categories" (
	"id" uuid PRIMARY KEY NOT NULL,
	"kind" "category_kind" NOT NULL,
	"system_key" text,
	"name" text,
	"icon" text NOT NULL,
	"color_slot" smallint,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"archived_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	CONSTRAINT "categories_named" CHECK ("categories"."system_key" is not null or coalesce(btrim("categories"."name"), '') <> ''),
	CONSTRAINT "categories_color_slot_range" CHECK ("categories"."color_slot" between 0 and 12)
);
--> statement-breakpoint
CREATE TABLE "change_log" (
	"seq" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "change_log_seq_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"operation_id" uuid NOT NULL,
	"entity_type" "entity_type" NOT NULL,
	"entity_id" uuid NOT NULL,
	"action" "change_action" NOT NULL,
	"before" jsonb,
	"after" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "operations" (
	"id" uuid PRIMARY KEY NOT NULL,
	"kind" text NOT NULL,
	"actor_type" "actor_type" NOT NULL,
	"actor_id" text DEFAULT '' NOT NULL,
	"source" "source" NOT NULL,
	"idempotency_key" text,
	"request_hash" text,
	"params" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"result" jsonb,
	"undoes_operation_id" uuid,
	"undone_by_operation_id" uuid,
	"undone_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "transactions" (
	"id" uuid PRIMARY KEY NOT NULL,
	"account_id" uuid NOT NULL,
	"currency" "currency" NOT NULL,
	"kind" "transaction_kind" NOT NULL,
	"status" "transaction_status" DEFAULT 'posted' NOT NULL,
	"amount_cents" bigint NOT NULL,
	"occurred_on" date NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"system_key" text,
	"notes" text,
	"category_id" uuid,
	"payment_method" "payment_method",
	"transfer_group_id" uuid,
	"source" "source" DEFAULT 'manual' NOT NULL,
	"external_id" text,
	"dedupe_key" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	CONSTRAINT "transactions_amount_not_zero" CHECK ("transactions"."amount_cents" <> 0),
	CONSTRAINT "transactions_expense_negative" CHECK ("transactions"."kind" <> 'expense' or "transactions"."amount_cents" < 0),
	CONSTRAINT "transactions_income_positive" CHECK ("transactions"."kind" <> 'income' or "transactions"."amount_cents" > 0),
	CONSTRAINT "transactions_transfer_grouped" CHECK (("transactions"."kind" = 'transfer') = ("transactions"."transfer_group_id" is not null))
);
--> statement-breakpoint
ALTER TABLE "change_log" ADD CONSTRAINT "change_log_operation_id_operations_id_fk" FOREIGN KEY ("operation_id") REFERENCES "public"."operations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "operations" ADD CONSTRAINT "operations_undoes_operation_id_operations_id_fk" FOREIGN KEY ("undoes_operation_id") REFERENCES "public"."operations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "operations" ADD CONSTRAINT "operations_undone_by_operation_id_operations_id_fk" FOREIGN KEY ("undone_by_operation_id") REFERENCES "public"."operations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_account_currency_fk" FOREIGN KEY ("account_id","currency") REFERENCES "public"."accounts"("id","currency") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "categories_system_key_unique" ON "categories" USING btree ("system_key") WHERE "categories"."system_key" is not null;--> statement-breakpoint
CREATE INDEX "change_log_operation_idx" ON "change_log" USING btree ("operation_id","seq");--> statement-breakpoint
CREATE INDEX "change_log_entity_idx" ON "change_log" USING btree ("entity_type","entity_id","seq");--> statement-breakpoint
CREATE UNIQUE INDEX "operations_idempotency_unique" ON "operations" USING btree ("actor_type","actor_id","idempotency_key") WHERE "operations"."idempotency_key" is not null;--> statement-breakpoint
CREATE INDEX "operations_created_idx" ON "operations" USING btree ("created_at" DESC NULLS LAST,"id" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "transactions_account_date_idx" ON "transactions" USING btree ("account_id","occurred_on");--> statement-breakpoint
CREATE INDEX "transactions_date_idx" ON "transactions" USING btree ("occurred_on" DESC NULLS LAST,"id" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "transactions_category_idx" ON "transactions" USING btree ("category_id");--> statement-breakpoint
CREATE INDEX "transactions_transfer_group_idx" ON "transactions" USING btree ("transfer_group_id");--> statement-breakpoint
CREATE INDEX "transactions_dedupe_idx" ON "transactions" USING btree ("account_id","dedupe_key");--> statement-breakpoint
CREATE UNIQUE INDEX "transactions_external_id_unique" ON "transactions" USING btree ("source","account_id","external_id") WHERE "transactions"."external_id" is not null;