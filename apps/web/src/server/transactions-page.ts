import "server-only";
import { isMonth, monthOf, TRANSACTION_KINDS, type TransactionKind } from "@pocketbook/core";
import type { ListFilters } from "@/components/entries/transactions-view";

type SearchParams = Record<string, string | string[] | undefined>;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/** Reads the list's URL state, dropping anything malformed instead of failing the page. */
export function readListParams(params: SearchParams, today: string) {
  const month = one(params.month);
  const account = one(params.account);
  const category = one(params.category);
  const kind = one(params.kind);
  const q = one(params.q)?.trim().slice(0, 100);
  const filters: ListFilters = {
    account: account && UUID.test(account) ? account : undefined,
    category: category === "none" || (category && UUID.test(category)) ? category : undefined,
    kind: TRANSACTION_KINDS.includes(kind as TransactionKind)
      ? (kind as TransactionKind)
      : undefined,
    q: q || undefined,
  };
  return { month: isMonth(month) ? month : monthOf(today), filters };
}

/** The list URL with the same filters, for "Voltar" and closing the detail. */
export function listHrefFrom(params: SearchParams): string {
  const query = new URLSearchParams();
  for (const key of ["month", "kind", "account", "category", "q"]) {
    const value = one(params[key]);
    if (value) query.set(key, value);
  }
  const text = query.toString();
  return text ? `/transactions?${text}` : "/transactions";
}

export const isEntryId = (id: string) => UUID.test(id);
