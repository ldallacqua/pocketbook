import { todayBusinessDate } from "@pocketbook/core";
import {
  countTransactions,
  listAccounts,
  listCategories,
  listMonth,
} from "@pocketbook/core/server";
import { TransactionsView } from "@/components/entries/transactions-view";
import { getDb } from "@/server/db";
import { toAccountOption, toCategoryOption } from "@/server/options";
import { readListParams } from "@/server/transactions-page";

export default async function TransactionsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const today = todayBusinessDate();
  const { month, filters } = readListParams(await searchParams, today);
  const db = getDb();
  const [list, accounts, categories, expenses, income] = await Promise.all([
    listMonth(db, {
      month,
      accountId: filters.account,
      categoryId: filters.category === "none" ? null : filters.category,
      kind: filters.kind,
      search: filters.q,
    }),
    listAccounts(db, { includeArchived: true }),
    listCategories(db, { includeArchived: true }),
    countTransactions(db, "expense"),
    countTransactions(db, "income"),
  ]);
  return (
    <TransactionsView
      // A new month or filter starts a fresh view (search box included).
      key={JSON.stringify({ month, ...filters })}
      list={list}
      accounts={accounts.map(toAccountOption)}
      categories={categories.map(toCategoryOption)}
      today={today}
      filters={filters}
      neverUsed={expenses + income === 0}
    />
  );
}
