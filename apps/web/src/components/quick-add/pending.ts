// Entries saved from the quick-add sheet that the server has not confirmed yet (design §6.5:
// the write is optimistic). The list shows them right away; a failed one keeps a "Não salvo"
// badge until "Tentar de novo" works.
import { useSyncExternalStore } from "react";
import type { NewEntry } from "@/app/(app)/transactions/actions";

export type PendingEntry = {
  /** The idempotency key, also the React key of the row from the first frame on. */
  key: string;
  entry: NewEntry;
  status: "saving" | "failed" | "saved";
  transactionId?: string;
};

/** How long a confirmed entry stays here while the refreshed list arrives. */
const SAVED_GRACE_MS = 10_000;

let pending: readonly PendingEntry[] = [];
/** Saved transaction id → the key its row was born with, so the row keeps its identity. */
const rowKeys = new Map<string, string>();
const listeners = new Set<() => void>();

function set(next: readonly PendingEntry[]) {
  pending = next;
  for (const listener of listeners) listener();
}

function update(key: string, patch: Partial<PendingEntry>) {
  set(pending.map((item) => (item.key === key ? { ...item, ...patch } : item)));
}

export const pendingEntries = {
  add(key: string, entry: NewEntry) {
    set([{ key, entry, status: "saving" }, ...pending]);
  },
  get(key: string) {
    return pending.find((item) => item.key === key);
  },
  saved(key: string, transactionId: string) {
    rowKeys.set(transactionId, key);
    update(key, { status: "saved", transactionId });
    setTimeout(() => pendingEntries.remove(key), SAVED_GRACE_MS);
  },
  failed(key: string) {
    update(key, { status: "failed" });
  },
  retrying(key: string) {
    update(key, { status: "saving" });
  },
  remove(key: string) {
    if (pending.some((item) => item.key === key)) set(pending.filter((item) => item.key !== key));
  },
};

/** The React key for a listed row: the quick-add key it was born with, else its id. */
export function rowKey(transactionId: string): string {
  return rowKeys.get(transactionId) ?? transactionId;
}

const EMPTY: readonly PendingEntry[] = [];

export function usePendingEntries(): readonly PendingEntry[] {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => pending,
    () => EMPTY,
  );
}
