"use client";

import type { CategoryKind } from "@pocketbook/core";
import { Check, Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { type CategoryOption, useCategoryName } from "@/lib/entries";
import { cn } from "@/lib/utils";
import { categoryLook, IconChip } from "./entry-icon";

/** Lowercase and without accents, so "saude" finds "Saúde". */
const fold = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

/**
 * Every category of one kind, with search (the "Todas" list in the quick-add sheet and the
 * category picker of the detail). "A classificar" comes last when `allowNone` is set.
 */
export function CategoryList({
  categories,
  kind,
  selectedId,
  onSelect,
  allowNone = false,
  autoFocus = false,
}: {
  categories: readonly CategoryOption[];
  kind: CategoryKind;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  allowNone?: boolean;
  autoFocus?: boolean;
}) {
  const t = useTranslations("quickAdd");
  const categoryName = useCategoryName();
  const [query, setQuery] = useState("");
  const options = useMemo(() => {
    const term = fold(query.trim());
    const named = categories
      .filter((category) => category.kind === kind)
      .map((category) => ({ category, name: categoryName(category) }));
    return term ? named.filter(({ name }) => fold(name).includes(term)) : named;
  }, [categories, kind, query, categoryName]);

  return (
    <div className="flex flex-col gap-3">
      <label className="relative block">
        <span className="sr-only">{t("searchCategories")}</span>
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t("searchCategories")}
          // biome-ignore lint/a11y/noAutofocus: the list opens to search; focus belongs here
          autoFocus={autoFocus}
          className="h-11 w-full rounded-lg border border-input bg-card pr-3 pl-10 text-body outline-none focus-visible:outline-2 focus-visible:outline-ring dark:bg-muted"
        />
      </label>
      <ul className="flex flex-col">
        {options.map(({ category, name }) => (
          <li key={category.id}>
            <Option
              selected={category.id === selectedId}
              onClick={() => onSelect(category.id)}
              look={categoryLook(category)}
              label={name}
            />
          </li>
        ))}
        {allowNone && !query.trim() && (
          <li>
            <Option
              selected={selectedId === null}
              onClick={() => onSelect(null)}
              look={categoryLook(null)}
              label={categoryName(null)}
            />
          </li>
        )}
      </ul>
      {options.length === 0 && (
        <p className="px-1 text-body-sm text-muted-foreground">{t("noMatch")}</p>
      )}
    </div>
  );
}

function Option({
  selected,
  onClick,
  look,
  label,
}: {
  selected: boolean;
  onClick: () => void;
  look: ReturnType<typeof categoryLook>;
  label: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "flex min-h-13 w-full items-center gap-3 rounded-lg px-2 text-left text-body outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring",
        selected && "bg-accent",
      )}
    >
      <IconChip look={look} size="sm" />
      <span className="flex-1">{label}</span>
      {selected && <Check className="size-5 text-primary" aria-hidden />}
    </button>
  );
}
