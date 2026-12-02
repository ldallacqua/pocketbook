// `@pocketbook/core`: pure domain code that is safe to import anywhere, including client
// components. Code that touches the database lives in `@pocketbook/core/server`.
export * from "@pocketbook/db/enums";
export * from "./categories/defaults";
export * from "./dates";
export * from "./errors";
export * from "./ids";
export * from "./inputs";
export * from "./locale";
export * from "./money/entry";
export * from "./money/format";
export * from "./money/money";

// Shapes of what the server reads return, so client components can name the data they receive.
// Type-only: nothing from the database side is bundled.
export type { TransactionDetail } from "./transactions/detail";
export type { ListedTransaction, MoneyTotals, MonthList } from "./transactions/month";
export type {
  KindContext,
  LastChoice,
  QuickAddContext,
  RecentEntry,
} from "./transactions/quick-add";
