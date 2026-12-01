// The vocabulary of the data model. Plain arrays with no imports, so client code can use them
// (packages/core re-exports them) without pulling the database driver into a bundle.

export const CURRENCIES = ["BRL", "USD"] as const;
export type Currency = (typeof CURRENCIES)[number];

export const ACCOUNT_TYPES = [
  "checking",
  "savings",
  "investment",
  "credit_card",
  "cash",
  "usd_wallet",
] as const;
export type AccountType = (typeof ACCOUNT_TYPES)[number];

export const TRANSACTION_KINDS = ["income", "expense", "transfer", "adjustment"] as const;
export type TransactionKind = (typeof TRANSACTION_KINDS)[number];

export const TRANSACTION_STATUSES = ["posted", "pending"] as const;
export type TransactionStatus = (typeof TRANSACTION_STATUSES)[number];

export const PAYMENT_METHODS = ["pix", "debit", "credit", "boleto", "cash"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const SOURCES = ["manual", "mcp", "import", "open_finance", "system"] as const;
export type Source = (typeof SOURCES)[number];

export const CATEGORY_KINDS = ["expense", "income"] as const;
export type CategoryKind = (typeof CATEGORY_KINDS)[number];

export const ACTOR_TYPES = ["owner", "mcp_token", "system"] as const;
export type ActorType = (typeof ACTOR_TYPES)[number];

export const ENTITY_TYPES = ["account", "category", "transaction"] as const;
export type EntityType = (typeof ENTITY_TYPES)[number];

export const CHANGE_ACTIONS = ["create", "update", "delete", "restore"] as const;
export type ChangeAction = (typeof CHANGE_ACTIONS)[number];
