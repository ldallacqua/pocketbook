"use client";

import { formatMoney, isLocale, type Locale, money } from "@pocketbook/core";
import type { Route } from "next";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import {
  type ReactNode,
  Suspense,
  startTransition,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createEntry, type NewEntry, undoEntryOperation } from "@/app/(app)/transactions/actions";
import { showToast } from "@/components/toast/store";
import { useCategoryName } from "@/lib/entries";
import { type EntryType, type QuickAddApi, QuickAddContext, type QuickAddPrefill } from "./context";
import { pendingEntries } from "./pending";
import { type QuickAddData, type QuickAddRequest, QuickAddSheet } from "./sheet";

const ENTRY_TYPES = new Set<string>(["expense", "income", "transfer"]);

const isEditable = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || target.matches("input, textarea, select"));

/**
 * Owns the quick-add sheet for every page behind login: opened by "+", the `N` key or
 * `?add=expense`. Saving is optimistic (design §6.5): the sheet closes at once, the row shows up
 * as pending, and the toast offers "Desfazer" once the server confirms, or "Tentar de novo"
 * (same idempotency key, so never a double entry) when it fails.
 */
export function QuickAddProvider({ data, children }: { data: QuickAddData; children: ReactNode }) {
  const router = useRouter();
  const t = useTranslations("toast");
  const current = useLocale();
  const locale: Locale = isLocale(current) ? current : "pt-BR";
  const categoryName = useCategoryName();
  const [open, setOpen] = useState(false);
  const [request, setRequest] = useState<QuickAddRequest>({ type: "expense", nonce: 0 });
  const dataRef = useRef(data);
  dataRef.current = data;

  const openSheet = useCallback((type: EntryType = "expense", prefill?: QuickAddPrefill) => {
    setRequest((previous) => ({ type, prefill, nonce: previous.nonce + 1 }));
    setOpen(true);
  }, []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() !== "n" || event.metaKey || event.ctrlKey || event.altKey) return;
      if (isEditable(event.target) || document.querySelector("[role=dialog]")) return;
      event.preventDefault();
      openSheet("expense");
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [openSheet]);

  const summarize = useCallback(
    (entry: NewEntry) => {
      const { accounts, categories } = dataRef.current;
      const accountOf = (id: string) => accounts.find((account) => account.id === id);
      if (entry.type === "transfer") {
        const from = accountOf(entry.fromAccountId);
        return t("savedTransfer", {
          amount: formatMoney(money(entry.amountCents, from?.currency ?? "BRL"), locale),
          from: from?.name ?? "",
          to: accountOf(entry.toAccountId)?.name ?? "",
        });
      }
      const currency = accountOf(entry.accountId)?.currency ?? "BRL";
      const signed = entry.type === "expense" ? -entry.amountCents : entry.amountCents;
      const category = categories.find((option) => option.id === entry.categoryId);
      return t("saved", {
        amount: formatMoney(money(signed, currency), locale, "always"),
        category: categoryName(category),
      });
    },
    [t, locale, categoryName],
  );

  const run = useCallback(
    async function run(key: string) {
      const item = pendingEntries.get(key);
      if (!item) return;
      const result = await createEntry(item.entry, key).catch(() => null);
      if (!result?.ok) {
        pendingEntries.failed(key);
        showToast({
          id: key,
          tone: "error",
          message: t("notSaved"),
          action: {
            label: t("retry"),
            onClick: () => {
              pendingEntries.retrying(key);
              void run(key);
            },
          },
        });
        return;
      }
      pendingEntries.saved(key, result.transactionId);
      startTransition(() => router.refresh());
      showToast({
        id: key,
        message: result.first ? t("first") : summarize(item.entry),
        stamp: result.first,
        action: {
          label: t("undo"),
          onClick: async () => {
            const undone = await undoEntryOperation(result.operationId).catch(() => null);
            pendingEntries.remove(key);
            showToast({
              tone: undone?.ok ? "info" : "error",
              message: undone?.ok
                ? t("undone")
                : undone?.code === "undo_conflict"
                  ? t("undoConflict")
                  : undone?.code === "already_undone"
                    ? t("alreadyUndone")
                    : t("notSaved"),
            });
          },
        },
      });
    },
    [router, t, summarize],
  );

  const submit = useCallback(
    (entry: NewEntry) => {
      const key = crypto.randomUUID();
      pendingEntries.add(key, entry);
      void run(key);
    },
    [run],
  );

  const api = useMemo<QuickAddApi>(() => ({ open: openSheet }), [openSheet]);
  return (
    <QuickAddContext value={api}>
      {children}
      <Suspense fallback={null}>
        <OpenFromUrl onOpen={openSheet} />
      </Suspense>
      <QuickAddSheet
        open={open}
        onOpenChange={setOpen}
        request={request}
        data={data}
        onSubmit={submit}
      />
    </QuickAddContext>
  );
}

/** `?add=expense|income|transfer` opens the sheet once, then leaves the URL clean. */
function OpenFromUrl({ onOpen }: { onOpen: (type: EntryType) => void }) {
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const add = params.get("add");
  useEffect(() => {
    if (!add || !ENTRY_TYPES.has(add)) return;
    onOpen(add as EntryType);
    const rest = new URLSearchParams(params);
    rest.delete("add");
    const query = rest.toString();
    router.replace((query ? `${pathname}?${query}` : pathname) as Route, { scroll: false });
  }, [add, params, pathname, router, onOpen]);
  return null;
}
