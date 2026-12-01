// Reads behind the transactions list (docs/design.md §6.3): one month at a time, newest first,
// with the month's totals. A month is small (a few hundred entries at most), so it is read whole
// and the totals are exact for whatever the filters show.
import { type Currency, type Executor, type TransactionRow, transactions } from "@pocketbook/db";
import { and, count, desc, eq, gte, ilike, isNull, lt, lte, ne, or, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { type Month, monthRange } from "../dates";
import { type MonthListInput, monthListInput, parseInput } from "../inputs";
import { parseAmountInput } from "../money/entry";
import { likePattern } from "../read-helpers";

/** Safety net: a month with more entries than this is cut, and the list says so. */
export const MONTH_LIST_LIMIT = 2000;

const t = transactions;
const listedColumns = {
  id: t.id,
  accountId: t.accountId,
  currency: t.currency,
  kind: t.kind,
  status: t.status,
  amountCents: t.amountCents,
  occurredOn: t.occurredOn,
  description: t.description,
  systemKey: t.systemKey,
  categoryId: t.categoryId,
  paymentMethod: t.paymentMethod,
  transferGroupId: t.transferGroupId,
  source: t.source,
  createdAt: t.createdAt,
};

/**
 * An entry as the list shows it. A transfer appears once: its outgoing leg, or the leg of the
 * account being filtered, with the other leg's account as `counterpartAccountId`.
 */
export type ListedTransaction = Pick<TransactionRow, keyof typeof listedColumns> & {
  counterpartAccountId: string | null;
};

/** Income and expenses of one currency. Transfers and balance adjustments do not count. */
export type MoneyTotals = {
  currency: Currency;
  incomeCents: number;
  /** Positive magnitude of the money spent. */
  expenseCents: number;
  /** income − expense ("Sobrou"); negative when more went out. */
  netCents: number;
};

export type MonthList = {
  month: Month;
  items: ListedTransaction[];
  /** One entry per currency that has income or expenses, BRL first. */
  totals: MoneyTotals[];
  /** Income and expenses without a category this month, whatever the filters. */
  uncategorizedCount: number;
  /** True when the month had more than MONTH_LIST_LIMIT entries and the list was cut. */
  truncated: boolean;
};

/** Totals of income and expenses per currency; BRL first, then alphabetical. */
export function totalsOf(
  items: readonly Pick<ListedTransaction, "kind" | "currency" | "amountCents">[],
): MoneyTotals[] {
  const byCurrency = new Map<Currency, MoneyTotals>();
  for (const item of items) {
    if (item.kind !== "income" && item.kind !== "expense") continue;
    let totals = byCurrency.get(item.currency);
    if (!totals) {
      totals = { currency: item.currency, incomeCents: 0, expenseCents: 0, netCents: 0 };
      byCurrency.set(item.currency, totals);
    }
    if (item.kind === "income") totals.incomeCents += item.amountCents;
    else totals.expenseCents -= item.amountCents;
    totals.netCents += item.amountCents;
  }
  return [...byCurrency.values()].sort((a, b) =>
    a.currency === b.currency
      ? 0
      : a.currency === "BRL"
        ? -1
        : b.currency === "BRL"
          ? 1
          : a.currency.localeCompare(b.currency),
  );
}

export async function listMonth(db: Executor, input: MonthListInput): Promise<MonthList> {
  const filter = parseInput(monthListInput, input);
  const { from, to } = monthRange(filter.month);
  const other = alias(transactions, "counterpart");

  const searchCents = filter.search ? parseAmountInput(filter.search) : null;
  const search = filter.search
    ? or(
        ilike(t.description, likePattern(filter.search)),
        ilike(t.notes, likePattern(filter.search)),
        searchCents ? sql`abs(${t.amountCents}) = ${searchCents}` : undefined,
      )
    : undefined;

  const rows = await db
    .select({ ...listedColumns, counterpartAccountId: other.accountId })
    .from(t)
    .leftJoin(
      other,
      and(
        eq(other.transferGroupId, t.transferGroupId),
        ne(other.id, t.id),
        isNull(other.deletedAt),
      ),
    )
    .where(
      and(
        isNull(t.deletedAt),
        gte(t.occurredOn, from),
        lte(t.occurredOn, to),
        filter.accountId
          ? eq(t.accountId, filter.accountId)
          : or(ne(t.kind, "transfer"), lt(t.amountCents, 0)),
        filter.categoryId === null
          ? and(isNull(t.categoryId), sql`${t.kind} in ('income', 'expense')`)
          : filter.categoryId
            ? eq(t.categoryId, filter.categoryId)
            : undefined,
        filter.kind ? eq(t.kind, filter.kind) : undefined,
        search,
      ),
    )
    .orderBy(desc(t.occurredOn), desc(t.id))
    .limit(MONTH_LIST_LIMIT + 1);

  const [uncategorized] = await db
    .select({ total: count() })
    .from(t)
    .where(
      and(
        isNull(t.deletedAt),
        gte(t.occurredOn, from),
        lte(t.occurredOn, to),
        isNull(t.categoryId),
        sql`${t.kind} in ('income', 'expense')`,
      ),
    );

  const items = rows.slice(0, MONTH_LIST_LIMIT);
  return {
    month: filter.month,
    items,
    totals: totalsOf(items),
    uncategorizedCount: uncategorized?.total ?? 0,
    truncated: rows.length > MONTH_LIST_LIMIT,
  };
}

/** How many live entries of a kind exist; the UI celebrates the very first expense. */
export async function countTransactions(
  db: Executor,
  kind: TransactionRow["kind"],
): Promise<number> {
  const [row] = await db
    .select({ total: count() })
    .from(t)
    .where(and(isNull(t.deletedAt), eq(t.kind, kind)));
  return row?.total ?? 0;
}
