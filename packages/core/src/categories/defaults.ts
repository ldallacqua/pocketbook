import type { CategoryKind } from "@pocketbook/db/enums";

export type DefaultCategory = {
  readonly systemKey: string;
  readonly kind: CategoryKind;
  /** lucide icon name. */
  readonly icon: string;
  /** Slot of the category palette (docs/design.md §2.3); income uses the income color. */
  readonly colorSlot: number | null;
};

/**
 * Categories every new Pocketbook starts with (docs/design.md §2.3). Names come from the UI
 * message files by system key until the owner renames one.
 */
export const DEFAULT_CATEGORIES: readonly DefaultCategory[] = [
  { systemKey: "groceries", kind: "expense", icon: "shopping-basket", colorSlot: 9 },
  { systemKey: "restaurants", kind: "expense", icon: "utensils", colorSlot: 6 },
  { systemKey: "transport", kind: "expense", icon: "bus", colorSlot: 12 },
  { systemKey: "housing", kind: "expense", icon: "house", colorSlot: 5 },
  { systemKey: "utilities", kind: "expense", icon: "lightbulb", colorSlot: 4 },
  { systemKey: "subscriptions", kind: "expense", icon: "tv", colorSlot: 3 },
  { systemKey: "health", kind: "expense", icon: "heart-pulse", colorSlot: 2 },
  { systemKey: "shopping", kind: "expense", icon: "shopping-bag", colorSlot: 1 },
  { systemKey: "personal_care", kind: "expense", icon: "scissors", colorSlot: 1 },
  { systemKey: "leisure", kind: "expense", icon: "ticket", colorSlot: 8 },
  { systemKey: "education", kind: "expense", icon: "graduation-cap", colorSlot: 10 },
  { systemKey: "travel", kind: "expense", icon: "plane", colorSlot: 7 },
  { systemKey: "pets", kind: "expense", icon: "paw-print", colorSlot: 11 },
  { systemKey: "gifts_and_donations", kind: "expense", icon: "gift", colorSlot: 11 },
  { systemKey: "taxes_and_fees", kind: "expense", icon: "landmark", colorSlot: 0 },
  { systemKey: "other", kind: "expense", icon: "circle-dashed", colorSlot: 0 },
  { systemKey: "salary", kind: "income", icon: "briefcase", colorSlot: null },
  { systemKey: "freelance", kind: "income", icon: "laptop", colorSlot: null },
  { systemKey: "yield", kind: "income", icon: "trending-up", colorSlot: null },
  { systemKey: "refund", kind: "income", icon: "undo-2", colorSlot: null },
  { systemKey: "gift_received", kind: "income", icon: "gift", colorSlot: null },
];

/** System keys of rows the system writes on its own, translated by the UI. */
export const TRANSACTION_SYSTEM_KEYS = ["opening_balance"] as const;
