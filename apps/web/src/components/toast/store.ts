// Toasts live in a tiny module-level store, so any client code (the quick-add sheet, a row's
// menu, the detail panel) can show one without a provider.
import { useSyncExternalStore } from "react";

export type ToastAction = { label: string; onClick: () => void };

export type Toast = {
  id: string;
  message: string;
  tone: "success" | "info" | "error";
  action?: ToastAction;
  /** Shows the delight stamp (motion M11) instead of the check icon. */
  stamp?: boolean;
  /** Milliseconds on screen while not hovered, focused or touched. */
  duration: number;
};

/** Design §6.5: 6 s, paused while the toast is focused or touched. */
export const TOAST_DURATION_MS = 6000;
const MAX_VISIBLE = 3;

let toasts: readonly Toast[] = [];
const listeners = new Set<() => void>();
const emit = () => {
  for (const listener of listeners) listener();
};

export function showToast(
  toast: Omit<Toast, "id" | "duration" | "tone"> & Partial<Pick<Toast, "id" | "duration" | "tone">>,
): string {
  const id = toast.id ?? crypto.randomUUID();
  const next: Toast = { duration: TOAST_DURATION_MS, tone: "success", ...toast, id };
  toasts = [...toasts.filter((existing) => existing.id !== id), next].slice(-MAX_VISIBLE);
  emit();
  return id;
}

export function dismissToast(id: string) {
  if (!toasts.some((toast) => toast.id === id)) return;
  toasts = toasts.filter((toast) => toast.id !== id);
  emit();
}

const EMPTY: readonly Toast[] = [];

export function useToasts(): readonly Toast[] {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => toasts,
    () => EMPTY,
  );
}
