// What the transaction screens know about accounts and categories, as plain serializable data
// handed from server components to client components, plus the shared ways to name things.
import type {
  AccountType,
  CategoryKind,
  Currency,
  PaymentMethod,
  TransactionKind,
} from "@pocketbook/core";
import { useTranslations } from "next-intl";
import { useCallback } from "react";

export type AccountOption = {
  id: string;
  name: string;
  type: AccountType;
  currency: Currency;
};

export type CategoryOption = {
  id: string;
  kind: CategoryKind;
  systemKey: string | null;
  name: string | null;
  icon: string;
  colorSlot: number | null;
};

/** The fields every entry view needs, whether it comes from the list or the detail. */
export type EntryLike = {
  kind: TransactionKind;
  description: string;
  systemKey: string | null;
  categoryId: string | null;
  paymentMethod: PaymentMethod | null;
};

type CategoryKey = Parameters<ReturnType<typeof useTranslations<"categories">>>[0];
type SystemKey = Parameters<ReturnType<typeof useTranslations<"systemEntries">>>[0];

/** A category's name: the owner's own, or the translation of its system key (ADR 0010). */
export function useCategoryName() {
  const t = useTranslations("categories");
  return useCallback(
    (category: CategoryOption | null | undefined) => {
      if (!category) return t("uncategorized");
      if (category.name) return category.name;
      return category.systemKey ? t(category.systemKey as CategoryKey) : t("other");
    },
    [t],
  );
}

/**
 * The title of an entry: its description; a system entry's translated name ("Saldo inicial");
 * else its category, or its kind for transfers and adjustments.
 */
export function useEntryTitle() {
  const kinds = useTranslations("entryKinds");
  const system = useTranslations("systemEntries");
  const categoryName = useCategoryName();
  return useCallback(
    (entry: EntryLike, category: CategoryOption | null | undefined) => {
      if (entry.description.trim()) return entry.description;
      if (entry.systemKey) return system(entry.systemKey as SystemKey);
      if (entry.kind === "income" || entry.kind === "expense") return categoryName(category);
      return kinds(entry.kind);
    },
    [kinds, system, categoryName],
  );
}

export function byId<T extends { id: string }>(items: readonly T[]): Map<string, T> {
  return new Map(items.map((item) => [item.id, item]));
}
