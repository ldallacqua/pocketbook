import "server-only";
import { getTransactionDetail, listAccounts, listCategories } from "@pocketbook/core/server";
import { getDb } from "./db";
import { toAccountOption, toCategoryOption } from "./options";
import { isEntryId } from "./transactions-page";

/** Everything the detail needs; a malformed or unknown id is simply "not found". */
export async function loadEntryDetail(id: string) {
  const db = getDb();
  const [detail, accounts, categories] = await Promise.all([
    isEntryId(id) ? getTransactionDetail(db, id) : null,
    listAccounts(db, { includeArchived: true }),
    listCategories(db, { includeArchived: true }),
  ]);
  return {
    detail,
    accounts: accounts.map(toAccountOption),
    categories: categories.map(toCategoryOption),
  };
}
