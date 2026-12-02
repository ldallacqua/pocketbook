// What the quick-add sheet needs to make a repeat entry take three taps (docs/design.md §6.5 and
// §7.1): recent places as chips, the most used categories first, and the payment method and
// account used last, overall and per category. Everything comes from the last 60 days.
import {
  type Currency,
  type Executor,
  type PaymentMethod,
  type TransactionRow,
  transactions,
} from "@pocketbook/db";
import { and, desc, gte, inArray, isNull } from "drizzle-orm";
import { addDays, type BusinessDate, daysBetween, todayBusinessDate } from "../dates";

export const RECENT_WINDOW_DAYS = 60;
export const RECENTS_LIMIT = 8;
export const TOP_CATEGORIES_LIMIT = 7;
/** Days after which a use counts half as much when ranking recents. */
const RECENCY_HALF_LIFE_DAYS = 14;

type EntryKind = "expense" | "income";

export type RecentUse = Pick<
  TransactionRow,
  | "id"
  | "kind"
  | "description"
  | "categoryId"
  | "paymentMethod"
  | "accountId"
  | "currency"
  | "amountCents"
  | "occurredOn"
>;

/** A chip in "Recentes": tapping it fills description, category, method and account. */
export type RecentEntry = {
  key: string;
  kind: EntryKind;
  description: string;
  categoryId: string | null;
  paymentMethod: PaymentMethod | null;
  accountId: string;
  currency: Currency;
  /** Positive magnitude, set only when the same amount was used in at least 2 of the last 3 uses. */
  amountCents: number | null;
  uses: number;
  lastUsedOn: BusinessDate;
};

/** The method and account to preselect. */
export type LastChoice = { paymentMethod: PaymentMethod | null; accountId: string };

export type KindContext = {
  recents: RecentEntry[];
  /** Up to 7 category ids, most used first; the sheet fills the rest from the full list. */
  topCategoryIds: string[];
  last: LastChoice | null;
  /** Last method and account per category id. */
  byCategory: Record<string, LastChoice>;
};

export type QuickAddContext = Record<EntryKind, KindContext>;

const newestFirst = (a: RecentUse, b: RecentUse) =>
  a.occurredOn === b.occurredOn
    ? b.id.localeCompare(a.id)
    : b.occurredOn.localeCompare(a.occurredOn);

/** The amount repeated in at least 2 of the 3 most recent uses, if any. */
function usualAmount(uses: readonly RecentUse[]): number | null {
  const lastThree = uses.slice(0, 3).map((use) => Math.abs(use.amountCents));
  return lastThree.find((cents, index) => lastThree.indexOf(cents, index + 1) !== -1) ?? null;
}

/**
 * Groups uses by (description, category, method), ignoring case and outer spaces, and ranks
 * the groups by frequency × recency: uses ÷ (1 + days since the last use ÷ 14). Uses with
 * neither a description nor a category cannot be told apart and are skipped.
 */
export function rankRecents(
  uses: readonly RecentUse[],
  today: BusinessDate,
  limit = RECENTS_LIMIT,
): RecentEntry[] {
  const groups = new Map<string, RecentUse[]>();
  for (const use of [...uses].sort(newestFirst)) {
    if (use.kind !== "expense" && use.kind !== "income") continue;
    const description = use.description.trim();
    if (description === "" && !use.categoryId) continue;
    const key = [use.kind, description.toLowerCase(), use.categoryId ?? "", use.paymentMethod ?? ""]
      .map((part) => part.replaceAll("|", "||"))
      .join("|");
    const group = groups.get(key);
    if (group) group.push(use);
    else groups.set(key, [use]);
  }

  const ranked = [...groups.entries()].map(([key, group]) => {
    const latest = group[0] as RecentUse;
    const age = Math.max(0, daysBetween(latest.occurredOn, today));
    return {
      score: group.length / (1 + age / RECENCY_HALF_LIFE_DAYS),
      entry: {
        key,
        kind: latest.kind as EntryKind,
        description: latest.description.trim(),
        categoryId: latest.categoryId,
        paymentMethod: latest.paymentMethod,
        accountId: latest.accountId,
        currency: latest.currency,
        amountCents: usualAmount(group),
        uses: group.length,
        lastUsedOn: latest.occurredOn,
      } satisfies RecentEntry,
    };
  });
  ranked.sort(
    (a, b) =>
      b.score - a.score ||
      b.entry.lastUsedOn.localeCompare(a.entry.lastUsedOn) ||
      a.entry.key.localeCompare(b.entry.key),
  );
  return ranked.slice(0, limit).map(({ entry }) => entry);
}

/** Recents, top categories and last choices for one kind, from uses of any kind. */
export function kindContext(
  uses: readonly RecentUse[],
  kind: EntryKind,
  today: BusinessDate,
): KindContext {
  const ofKind = uses.filter((use) => use.kind === kind).sort(newestFirst);

  const counts = new Map<string, { uses: number; last: BusinessDate }>();
  const byCategory: Record<string, LastChoice> = {};
  for (const use of ofKind) {
    if (!use.categoryId) continue;
    const seen = counts.get(use.categoryId);
    if (seen) seen.uses += 1;
    else {
      counts.set(use.categoryId, { uses: 1, last: use.occurredOn });
      byCategory[use.categoryId] = { paymentMethod: use.paymentMethod, accountId: use.accountId };
    }
  }
  const topCategoryIds = [...counts.entries()]
    .sort(
      ([idA, a], [idB, b]) =>
        b.uses - a.uses || b.last.localeCompare(a.last) || idA.localeCompare(idB),
    )
    .slice(0, TOP_CATEGORIES_LIMIT)
    .map(([id]) => id);

  const latest = ofKind[0];
  return {
    recents: rankRecents(ofKind, today),
    topCategoryIds,
    last: latest ? { paymentMethod: latest.paymentMethod, accountId: latest.accountId } : null,
    byCategory,
  };
}

export async function getQuickAddContext(
  db: Executor,
  today: BusinessDate = todayBusinessDate(),
): Promise<QuickAddContext> {
  const t = transactions;
  const uses = await db
    .select({
      id: t.id,
      kind: t.kind,
      description: t.description,
      categoryId: t.categoryId,
      paymentMethod: t.paymentMethod,
      accountId: t.accountId,
      currency: t.currency,
      amountCents: t.amountCents,
      occurredOn: t.occurredOn,
    })
    .from(t)
    .where(
      and(
        isNull(t.deletedAt),
        inArray(t.kind, ["expense", "income"]),
        gte(t.occurredOn, addDays(today, -RECENT_WINDOW_DAYS)),
      ),
    )
    .orderBy(desc(t.occurredOn), desc(t.id))
    .limit(2000);
  return {
    expense: kindContext(uses, "expense", today),
    income: kindContext(uses, "income", today),
  };
}
