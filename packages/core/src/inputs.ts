// Input schemas for every write. Pure (Zod only), so the UI can validate forms with the exact
// rules core applies. Amounts are integer cents; for income and expenses the caller sends the
// magnitude (positive) and core stores the sign (money out is negative).
import {
  ACCOUNT_TYPES,
  CATEGORY_KINDS,
  CURRENCIES,
  PAYMENT_METHODS,
  TRANSACTION_KINDS,
  TRANSACTION_STATUSES,
} from "@pocketbook/db/enums";
import { z } from "zod";
import { isBusinessDate, isMonth } from "./dates";
import { DomainError } from "./errors";

const cents = z.int();
const positiveCents = z.int().positive();
const businessDate = z.string().refine(isBusinessDate, "Expected a date like 2026-11-30");
const name = z.string().trim().min(1).max(80);
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((value) => (value === "" ? null : value));
const id = z.uuid();

// Accounts -------------------------------------------------------------------------------------

export const createAccountInput = z
  .object({
    name,
    type: z.enum(ACCOUNT_TYPES),
    currency: z.enum(CURRENCIES),
    institution: optionalText(80).nullish(),
    /** Current balance when the account is added; stored as an opening adjustment. */
    openingBalanceCents: cents.default(0),
    /** Day the opening balance refers to; today when omitted. */
    openingDate: businessDate.optional(),
  })
  .refine((input) => input.type !== "usd_wallet" || input.currency === "USD", {
    path: ["currency"],
    message: "A USD wallet holds US dollars",
  });
export type CreateAccountInput = z.input<typeof createAccountInput>;

export const updateAccountInput = z.object({
  id,
  name: name.optional(),
  institution: optionalText(80).nullish(),
  sortOrder: z.int().min(0).optional(),
  archived: z.boolean().optional(),
});
export type UpdateAccountInput = z.input<typeof updateAccountInput>;

// Categories -----------------------------------------------------------------------------------

export const createCategoryInput = z.object({
  kind: z.enum(CATEGORY_KINDS),
  name,
  icon: z.string().trim().min(1).max(40),
  colorSlot: z.int().min(0).max(12).nullish(),
});
export type CreateCategoryInput = z.input<typeof createCategoryInput>;

export const updateCategoryInput = z.object({
  id,
  name: name.optional(),
  icon: z.string().trim().min(1).max(40).optional(),
  colorSlot: z.int().min(0).max(12).nullish(),
  sortOrder: z.int().min(0).optional(),
  archived: z.boolean().optional(),
});
export type UpdateCategoryInput = z.input<typeof updateCategoryInput>;

// Transactions ---------------------------------------------------------------------------------

const transactionFields = {
  occurredOn: businessDate,
  description: z.string().trim().max(200).default(""),
  notes: optionalText(2000).nullish(),
  paymentMethod: z.enum(PAYMENT_METHODS).nullish(),
  status: z.enum(TRANSACTION_STATUSES).default("posted"),
};

export const createTransactionInput = z
  .object({
    accountId: id,
    kind: z.enum(["income", "expense", "adjustment"]),
    /** Income and expense: positive magnitude. Adjustment: signed, not zero. */
    amountCents: cents,
    categoryId: id.nullish(),
    externalId: z.string().trim().min(1).max(200).optional(),
    ...transactionFields,
  })
  .refine((input) => input.amountCents !== 0, {
    path: ["amountCents"],
    message: "Amount cannot be zero",
  })
  .refine((input) => input.kind === "adjustment" || input.amountCents > 0, {
    path: ["amountCents"],
    message: "Send the amount as a positive number; the kind sets the sign",
  });
export type CreateTransactionInput = z.input<typeof createTransactionInput>;

export const createTransferInput = z
  .object({
    fromAccountId: id,
    toAccountId: id,
    amountCents: positiveCents,
    ...transactionFields,
  })
  .refine((input) => input.fromAccountId !== input.toAccountId, {
    path: ["toAccountId"],
    message: "A transfer needs two different accounts",
  });
export type CreateTransferInput = z.input<typeof createTransferInput>;

export const updateTransactionInput = z.object({
  id,
  /** Only between income and expense; transfers and adjustments keep their kind. */
  kind: z.enum(["income", "expense"]).optional(),
  /** Same convention as on create: magnitude, except adjustments (signed). */
  amountCents: cents.refine((value) => value !== 0, "Amount cannot be zero").optional(),
  accountId: id.optional(),
  categoryId: id.nullish(),
  occurredOn: businessDate.optional(),
  description: z.string().trim().max(200).optional(),
  notes: optionalText(2000).nullish(),
  paymentMethod: z.enum(PAYMENT_METHODS).nullish(),
  status: z.enum(TRANSACTION_STATUSES).optional(),
});
export type UpdateTransactionInput = z.input<typeof updateTransactionInput>;

export const transactionFilterInput = z.object({
  accountId: id.optional(),
  /** A category id, or null for "A classificar" (income and expenses without a category). */
  categoryId: id.nullable().optional(),
  kind: z.enum(TRANSACTION_KINDS).optional(),
  status: z.enum(TRANSACTION_STATUSES).optional(),
  from: businessDate.optional(),
  to: businessDate.optional(),
  search: z
    .string()
    .trim()
    .max(100)
    .transform((value) => (value === "" ? undefined : value))
    .optional(),
  limit: z.int().min(1).max(200).default(50),
  cursor: z.string().max(100).optional(),
});
export type TransactionFilterInput = z.input<typeof transactionFilterInput>;

/** One month of the transactions list (design §6.3), with the list's filters. */
export const monthListInput = z.object({
  month: z.string().refine(isMonth, "Expected a month like 2026-11"),
  accountId: id.optional(),
  /** A category id, or null for "A classificar" (income and expenses without a category). */
  categoryId: id.nullable().optional(),
  kind: z.enum(TRANSACTION_KINDS).optional(),
  /** Matches the description or the notes, or the amount when the text reads as one. */
  search: z
    .string()
    .trim()
    .max(100)
    .transform((value) => (value === "" ? undefined : value))
    .optional(),
});
export type MonthListInput = z.input<typeof monthListInput>;

export const idInput = z.object({ id });
export type IdInput = z.input<typeof idInput>;

/** Parses input or throws a `validation` DomainError listing every problem. */
export function parseInput<S extends z.ZodType>(schema: S, input: unknown): z.output<S> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    throw new DomainError("validation", z.prettifyError(parsed.error), {
      issues: parsed.error.issues.map((issue) => ({
        path: issue.path.join("."),
        code: issue.code,
        message: issue.message,
      })),
    });
  }
  return parsed.data;
}
