"use client";

import {
  addMonths,
  type BusinessDate,
  type Currency,
  isLocale,
  type Locale,
  type MonthList,
  monthOf,
  type TransactionKind,
} from "@pocketbook/core";
import { ChevronDown, ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { AnimatePresence, m } from "motion/react";
import type { Route } from "next";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { type ReactNode, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { deleteEntry, undoEntryOperation } from "@/app/(app)/transactions/actions";
import { Money } from "@/components/money";
import { useQuickAdd } from "@/components/quick-add/context";
import { type PendingEntry, rowKey, usePendingEntries } from "@/components/quick-add/pending";
import { showToast } from "@/components/toast/store";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/menu";
import { formatDayLabel, formatDayMonth, formatMonthLabel } from "@/lib/dates";
import {
  type AccountOption,
  byId,
  type CategoryOption,
  useCategoryName,
  useEntryTitle,
} from "@/lib/entries";
import { useReducedMotionPreference } from "@/lib/motion/provider";
import { duration, spring } from "@/lib/motion/tokens";
import { DESKTOP_QUERY, useMediaQuery } from "@/lib/use-media-query";
import { cn } from "@/lib/utils";
import { EntryRow, EntryTableRow, type ListRow, type RowActions, type RowView } from "./entry-row";

export type ListFilters = {
  account?: string;
  /** A category id, or "none" for "A classificar". */
  category?: string;
  kind?: TransactionKind;
  q?: string;
};

const SEARCH_DEBOUNCE_MS = 300;
const KIND_FILTERS = ["expense", "income", "transfer", "adjustment"] as const;

function listHref(month: string, filters: ListFilters, currentMonth: string): string {
  const params = new URLSearchParams();
  if (month !== currentMonth) params.set("month", month);
  if (filters.kind) params.set("kind", filters.kind);
  if (filters.account) params.set("account", filters.account);
  if (filters.category) params.set("category", filters.category);
  if (filters.q) params.set("q", filters.q);
  const query = params.toString();
  return query ? `/transactions?${query}` : "/transactions";
}

function pendingRow(item: PendingEntry, accounts: Map<string, AccountOption>): ListRow {
  const { entry } = item;
  const transfer = entry.type === "transfer";
  const accountId = transfer ? entry.fromAccountId : entry.accountId;
  return {
    key: item.key,
    pending: item.status,
    id: item.key,
    accountId,
    currency: accounts.get(accountId)?.currency ?? "BRL",
    kind: entry.type,
    status: "posted",
    amountCents: entry.type === "income" ? entry.amountCents : -entry.amountCents,
    occurredOn: entry.occurredOn,
    description: entry.description,
    systemKey: null,
    categoryId: transfer ? null : entry.categoryId,
    paymentMethod: transfer ? null : entry.paymentMethod,
    transferGroupId: transfer ? item.key : null,
    source: "manual",
    createdAt: "",
    counterpartAccountId: transfer ? entry.toAccountId : null,
  };
}

type Day = { date: BusinessDate; rows: ListRow[]; totals: Map<Currency, number> };

function groupByDay(rows: readonly ListRow[]): Day[] {
  const days: Day[] = [];
  for (const row of rows) {
    let day = days.at(-1);
    if (day?.date !== row.occurredOn) {
      day = { date: row.occurredOn, rows: [], totals: new Map() };
      days.push(day);
    }
    day.rows.push(row);
    if (row.kind === "income" || row.kind === "expense") {
      day.totals.set(row.currency, (day.totals.get(row.currency) ?? 0) + row.amountCents);
    }
  }
  return days;
}

/** The transactions list (design §6.3), one month at a time. */
export function TransactionsView({
  list,
  accounts,
  categories,
  today,
  filters,
  neverUsed,
}: {
  list: MonthList;
  accounts: AccountOption[];
  categories: CategoryOption[];
  today: BusinessDate;
  filters: ListFilters;
  /** No income or expense was ever noted: the very first visit. */
  neverUsed: boolean;
}) {
  const t = useTranslations("transactions");
  const toastT = useTranslations("toast");
  const kindLabel = useTranslations("entryKinds");
  const current = useLocale();
  const locale: Locale = isLocale(current) ? current : "pt-BR";
  const router = useRouter();
  const pathname = usePathname();
  const quickAdd = useQuickAdd();
  const desktop = useMediaQuery(DESKTOP_QUERY);
  const reduced = useReducedMotionPreference();
  const [, startTransition] = useTransition();
  const categoryName = useCategoryName();
  const entryTitle = useEntryTitle();
  const pending = usePendingEntries();
  const [removing, setRemoving] = useState<ReadonlySet<string>>(new Set());

  const currentMonth = monthOf(today);
  const accountsById = useMemo(() => byId(accounts), [accounts]);
  const categoriesById = useMemo(() => byId(categories), [categories]);
  const filtered = Boolean(filters.account || filters.category || filters.kind || filters.q);
  const go = (month: string, next: ListFilters) =>
    startTransition(() =>
      router.replace(listHref(month, next, currentMonth) as Route, { scroll: false }),
    );
  const setFilter = (patch: Partial<ListFilters>) => go(list.month, { ...filters, ...patch });
  const selfHref = listHref(list.month, filters, currentMonth);
  const query = selfHref.includes("?") ? selfHref.slice(selfHref.indexOf("?")) : "";
  const selectedId = pathname.startsWith("/transactions/") ? pathname.split("/")[2] : undefined;
  const showAccount = !selectedId;
  // With the desktop panel open, picking another row swaps the panel instead of stacking history,
  // so closing it (history back) always returns to the list.
  const panelOpen = desktop && Boolean(selectedId);

  const rows = useMemo(() => {
    const serverIds = new Set(list.items.map((item) => item.id));
    const optimistic = filtered
      ? []
      : pending
          .filter(
            (item) =>
              monthOf(item.entry.occurredOn) === list.month &&
              !(item.transactionId && serverIds.has(item.transactionId)),
          )
          .map((item) => pendingRow(item, accountsById));
    const saved = list.items
      .filter((item) => !removing.has(item.id))
      .map((item): ListRow => ({ ...item, key: rowKey(item.id) }));
    return [...optimistic, ...saved].sort((a, b) => b.occurredOn.localeCompare(a.occurredOn));
  }, [list, pending, filtered, accountsById, removing]);

  const days = useMemo(() => groupByDay(rows), [rows]);

  const viewOf = (row: ListRow): RowView => {
    const category = row.categoryId ? categoriesById.get(row.categoryId) : undefined;
    return {
      title: entryTitle(row, category),
      category,
      account: accountsById.get(row.accountId),
      counterpart: row.counterpartAccountId
        ? accountsById.get(row.counterpartAccountId)
        : undefined,
      categoryLabel: row.kind === "income" || row.kind === "expense" ? categoryName(category) : "",
      href: `/transactions/${row.id}${query}`,
    };
  };

  const actions: RowActions = {
    onEdit: (row) => {
      const href = `/transactions/${row.id}${query}${query ? "&" : "?"}edit=1` as Route;
      if (panelOpen) router.replace(href, { scroll: false });
      else router.push(href, { scroll: false });
    },
    onDuplicate: (row) => {
      if (row.kind === "transfer") {
        const outgoing = row.amountCents < 0;
        quickAdd.open("transfer", {
          amountCents: Math.abs(row.amountCents),
          accountId: outgoing ? row.accountId : (row.counterpartAccountId ?? undefined),
          toAccountId: outgoing ? (row.counterpartAccountId ?? undefined) : row.accountId,
          description: row.description,
        });
      } else if (row.kind === "income" || row.kind === "expense") {
        quickAdd.open(row.kind, {
          amountCents: Math.abs(row.amountCents),
          categoryId: row.categoryId,
          paymentMethod: row.paymentMethod,
          accountId: row.accountId,
          description: row.description,
        });
      }
    },
    onDelete: async (row) => {
      setRemoving((previous) => new Set(previous).add(row.id));
      const result = await deleteEntry(row.id).catch(() => null);
      if (!result?.ok) {
        setRemoving((previous) => {
          const next = new Set(previous);
          next.delete(row.id);
          return next;
        });
        showToast({ tone: "error", message: toastT("notSaved") });
        return;
      }
      showToast({
        message: toastT("deleted"),
        action: {
          label: toastT("undo"),
          onClick: async () => {
            const undone = await undoEntryOperation(result.operationId).catch(() => null);
            setRemoving((previous) => {
              const next = new Set(previous);
              next.delete(row.id);
              return next;
            });
            showToast({
              tone: undone?.ok ? "info" : "error",
              message: undone?.ok ? toastT("undone") : toastT("undoConflict"),
            });
          },
        },
      });
    },
  };

  const empty = rows.length === 0;
  const monthLabel = formatMonthLabel(list.month, today, locale);
  const fade = reduced ? { duration: duration.fast } : spring.smooth;

  return (
    <div className="flex flex-col gap-4">
      <header className="flex min-h-(--header-height) items-center justify-between gap-3">
        <h1 className="text-title-1">{t("title")}</h1>
        <nav aria-label={monthLabel} className="flex items-center gap-1">
          <MonthLink
            href={listHref(addMonths(list.month, -1), filters, currentMonth)}
            label={t("previousMonth")}
          >
            <ChevronLeft aria-hidden />
          </MonthLink>
          <span className="min-w-24 text-center text-label" aria-live="polite">
            {monthLabel}
          </span>
          <MonthLink
            href={listHref(addMonths(list.month, 1), filters, currentMonth)}
            label={t("nextMonth")}
          >
            <ChevronRight aria-hidden />
          </MonthLink>
        </nav>
      </header>

      <SearchBox
        initial={filters.q ?? ""}
        label={t("search")}
        placeholder={t("searchPlaceholder")}
        onSearch={(q) => setFilter({ q: q || undefined })}
      />

      <div className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
        <FilterMenu
          label={t("kind")}
          value={filters.kind ?? ""}
          options={[
            { value: "", label: t("allKinds") },
            ...KIND_FILTERS.map((kind) => ({ value: kind, label: kindLabel(kind) })),
          ]}
          onChange={(value) => setFilter({ kind: (value || undefined) as TransactionKind })}
        />
        <FilterMenu
          label={t("account")}
          value={filters.account ?? ""}
          options={[
            { value: "", label: t("allAccounts") },
            ...accounts.map((account) => ({ value: account.id, label: account.name })),
          ]}
          onChange={(value) => setFilter({ account: value || undefined })}
        />
        <FilterMenu
          label={t("category")}
          value={filters.category && filters.category !== "none" ? filters.category : ""}
          options={[
            { value: "", label: t("allCategories") },
            ...categories.map((category) => ({
              value: category.id,
              label: categoryName(category),
            })),
          ]}
          onChange={(value) => setFilter({ category: value || undefined })}
        />
        {(list.uncategorizedCount > 0 || filters.category === "none") && (
          <Chip
            selected={filters.category === "none"}
            onClick={() =>
              setFilter({ category: filters.category === "none" ? undefined : "none" })
            }
          >
            {t("uncategorized", { count: list.uncategorizedCount })}
          </Chip>
        )}
        {filtered && (
          <Chip onClick={() => go(list.month, {})}>
            <X aria-hidden />
            {t("clearFilters")}
          </Chip>
        )}
      </div>

      {list.totals.length > 0 && <Totals totals={list.totals} />}

      {empty ? (
        <EmptyState
          filtered={filtered}
          query={filters.q}
          monthLabel={monthLabel}
          neverUsed={neverUsed && !filtered}
          onClear={() => go(list.month, {})}
          onAdd={() => quickAdd.open("expense")}
        />
      ) : desktop ? (
        <table className="w-full table-fixed border-collapse">
          <thead>
            <tr className="border-b border-border text-left text-caption font-semibold text-muted-foreground">
              <th scope="col" className="w-20 py-2 pl-4 font-semibold">
                {t("date")}
              </th>
              <th scope="col" className="py-2 font-semibold">
                {t("description")}
              </th>
              <th
                scope="col"
                className={cn("py-2 font-semibold", showAccount ? "w-[20%]" : "w-[32%]")}
              >
                {t("category")}
              </th>
              {showAccount && (
                <th scope="col" className="w-[20%] py-2 font-semibold">
                  {t("account")}
                </th>
              )}
              <th scope="col" className="w-32 py-2 pr-2 text-right font-semibold">
                {t("amount")}
              </th>
              <th scope="col" className="w-12">
                <span className="sr-only">{t("rowActions", { name: "" })}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence initial={false} mode="popLayout">
              {rows.map((row) => (
                <EntryTableRow
                  key={row.key}
                  row={row}
                  view={viewOf(row)}
                  actions={actions}
                  dateLabel={formatDayMonth(row.occurredOn, locale)}
                  selected={row.id === selectedId}
                  showAccount={showAccount}
                  replace={panelOpen}
                />
              ))}
            </AnimatePresence>
          </tbody>
        </table>
      ) : (
        <div className="-mx-4 flex flex-col md:mx-0">
          <AnimatePresence initial={false} mode="popLayout">
            {days.map((day) => (
              <m.section
                key={day.date}
                layout="position"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={fade}
                aria-labelledby={`day-${day.date}`}
              >
                <h2
                  id={`day-${day.date}`}
                  className="sticky top-[env(safe-area-inset-top)] z-10 flex items-center justify-between gap-3 bg-background/95 px-4 py-2 text-label text-muted-foreground"
                >
                  <span>
                    {formatDayLabel(day.date, today, locale, {
                      today: t("today"),
                      yesterday: t("yesterday"),
                    })}
                  </span>
                  <span className="flex gap-3">
                    {[...day.totals].map(([currency, cents]) => (
                      <Money
                        key={currency}
                        cents={cents}
                        currency={currency}
                        sign="always"
                        size="sm"
                      />
                    ))}
                  </span>
                </h2>
                <ul>
                  <AnimatePresence initial={false} mode="popLayout">
                    {day.rows.map((row) => (
                      <EntryRow key={row.key} row={row} view={viewOf(row)} actions={actions} />
                    ))}
                  </AnimatePresence>
                </ul>
              </m.section>
            ))}
          </AnimatePresence>
        </div>
      )}

      {list.truncated && (
        <p className="text-center text-caption text-muted-foreground">
          {t("truncated", { count: list.items.length })}
        </p>
      )}
    </div>
  );
}

function MonthLink({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <Button asChild variant="ghost" size="icon">
      <Link href={href as Route} scroll={false} replace aria-label={label}>
        {children}
      </Link>
    </Button>
  );
}

function SearchBox({
  initial,
  label,
  placeholder,
  onSearch,
}: {
  initial: string;
  label: string;
  placeholder: string;
  onSearch: (query: string) => void;
}) {
  const [value, setValue] = useState(initial);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const latest = useRef(onSearch);
  latest.current = onSearch;
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <search className="relative">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          clearTimeout(timer.current);
          latest.current(value.trim());
        }}
      >
        <label>
          <span className="sr-only">{label}</span>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <input
            type="search"
            value={value}
            maxLength={100}
            enterKeyHint="search"
            placeholder={placeholder}
            onChange={(event) => {
              const next = event.target.value;
              setValue(next);
              clearTimeout(timer.current);
              timer.current = setTimeout(() => latest.current(next.trim()), SEARCH_DEBOUNCE_MS);
            }}
            className="h-11 w-full rounded-lg border border-input bg-card pr-3 pl-10 text-body outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring dark:bg-muted md:max-w-md"
          />
        </label>
      </form>
    </search>
  );
}

function FilterMenu({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  const active = options.find((option) => option.value === value && value !== "");
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Chip selected={Boolean(active)}>
          {active ? active.label : label}
          <ChevronDown aria-hidden />
        </Chip>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="max-h-80">
        <DropdownMenuRadioGroup value={value} onValueChange={onChange}>
          {options.map((option, index) => (
            <span key={option.value || "all"}>
              <DropdownMenuRadioItem value={option.value}>{option.label}</DropdownMenuRadioItem>
              {index === 0 && <DropdownMenuSeparator />}
            </span>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** One card for the month: a column each for in, out and left, a row per currency (BRL first). */
function Totals({ totals }: { totals: MonthList["totals"] }) {
  const t = useTranslations("transactions");
  const several = totals.length > 1;
  return (
    <section
      aria-label={t("totals")}
      className="rounded-xl border border-border bg-card px-4 py-3 dark:bg-muted/40"
    >
      <table className="w-full table-fixed border-collapse">
        <thead>
          <tr className="text-left text-caption text-muted-foreground">
            <td className={several ? "w-12" : "hidden"} />
            <th scope="col" className="pb-0.5 font-normal">
              {t("income")}
            </th>
            <th scope="col" className="pb-0.5 font-normal">
              {t("expense")}
            </th>
            <th scope="col" className="pb-0.5 font-normal">
              {t("net")}
            </th>
          </tr>
        </thead>
        <tbody>
          {totals.map((total, index) => (
            <tr
              key={total.currency}
              className={cn(index > 0 && "border-t border-border/60", "[&>*]:py-0.5")}
            >
              <th
                scope="row"
                className={
                  several ? "text-left text-caption font-semibold text-muted-foreground" : "sr-only"
                }
              >
                {total.currency}
              </th>
              <td className="min-w-0">
                <Money
                  cents={total.incomeCents}
                  currency={total.currency}
                  tone="income"
                  size="sm"
                />
              </td>
              <td className="min-w-0">
                <Money cents={total.expenseCents} currency={total.currency} size="sm" />
              </td>
              <td className="min-w-0">
                <Money cents={total.netCents} currency={total.currency} size="sm" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function EmptyState({
  filtered,
  query,
  monthLabel,
  neverUsed,
  onClear,
  onAdd,
}: {
  filtered: boolean;
  query: string | undefined;
  monthLabel: string;
  neverUsed: boolean;
  onClear: () => void;
  onAdd: () => void;
}) {
  const t = useTranslations("transactions");
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border px-6 py-10 text-center">
      {query ? (
        <p className="max-w-md text-body text-muted-foreground">{t("searchEmpty", { query })}</p>
      ) : filtered ? (
        <>
          <p className="max-w-md text-body text-muted-foreground">{t("filteredEmpty")}</p>
          <Button variant="secondary" onClick={onClear}>
            {t("clearFilters")}
          </Button>
        </>
      ) : neverUsed ? (
        <>
          <h2 className="font-display text-title-2">{t("emptyTitle")}</h2>
          <p className="max-w-md text-body text-muted-foreground">{t("emptyBody")}</p>
          <Button onClick={onAdd}>{t("emptyAction")}</Button>
        </>
      ) : (
        <p className="max-w-md text-body text-muted-foreground">
          {t("emptyMonth", { month: monthLabel })}
        </p>
      )}
    </div>
  );
}
