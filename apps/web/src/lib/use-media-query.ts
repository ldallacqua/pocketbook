"use client";

import { useSyncExternalStore } from "react";

/**
 * Whether a media query matches, kept in sync. The server (and the first client render) assume
 * `serverValue`, so markup stays the same until hydration.
 */
export function useMediaQuery(query: string, serverValue = false): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}

/** Desktop layout from the lg breakpoint (design §5.4). */
export const DESKTOP_QUERY = "(min-width: 1024px)";
/** Dialogs instead of bottom sheets from the md breakpoint. */
export const TABLET_QUERY = "(min-width: 768px)";
/** A mouse or trackpad: the amount is typed in a field instead of the keypad (design §6.5). */
export const FINE_POINTER_QUERY = "(pointer: fine)";
