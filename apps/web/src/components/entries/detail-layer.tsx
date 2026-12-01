"use client";

import { AnimatePresence, m } from "motion/react";
import { usePathname } from "next/navigation";
import { type ReactNode, useState } from "react";
import { useReducedMotionPreference } from "@/lib/motion/provider";
import { detailContentDelay, duration, spring } from "@/lib/motion/tokens";
import { DESKTOP_QUERY, useMediaQuery } from "@/lib/use-media-query";

const DETAIL_PATH = /^\/transactions\/[0-9a-f-]{36}$/i;

/**
 * Keeps the detail mounted while it leaves, so closing it can animate (the row grows back on
 * phones, the panel slides away on desktop). On desktop, switching rows swaps the panel's content
 * in place instead of replaying the panel.
 */
export function DetailPresence({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const desktop = useMediaQuery(DESKTOP_QUERY);
  const open = DETAIL_PATH.test(pathname);
  return (
    <AnimatePresence>
      {open && (
        <div key={desktop ? "panel" : pathname} className="contents">
          {children}
        </div>
      )}
    </AnimatePresence>
  );
}

type Box = { x: number; y: number; scaleX: number; scaleY: number };

/** Where the tapped row sits now, as a transform of the full-screen box (FLIP). */
function rowBox(id: string): Box | null {
  if (typeof document === "undefined") return null;
  const row = document.querySelector(`[data-entry-id="${CSS.escape(id)}"]`);
  if (!row) return null;
  const rect = row.getBoundingClientRect();
  const { innerWidth, innerHeight } = window;
  if (rect.height === 0 || rect.bottom < 0 || rect.top > innerHeight) return null;
  return {
    x: rect.left,
    y: rect.top,
    scaleX: rect.width / innerWidth,
    scaleY: rect.height / innerHeight,
  };
}

const FULL: Box = { x: 0, y: 0, scaleX: 1, scaleY: 1 };

/**
 * The detail over the list. Phones: a full-screen layer whose box grows out of the tapped row and
 * shrinks back into it on the way out (motion M3, a FLIP of transform only), with the content
 * fading in just after. Desktop: the 440px right panel of the split view (design §6.4).
 */
export function DetailLayer({ id, children }: { id: string; children: ReactNode }) {
  const desktop = useMediaQuery(DESKTOP_QUERY);
  const reduced = useReducedMotionPreference();
  const [origin] = useState(() => rowBox(id));

  if (desktop) {
    return (
      <m.aside
        className="sticky top-4 max-h-[calc(100dvh-2rem)] w-[440px] shrink-0 overflow-y-auto overscroll-contain rounded-xl border border-border bg-card p-6"
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 24 }}
        transition={reduced ? { duration: duration.fast } : spring.smooth}
      >
        {children}
      </m.aside>
    );
  }

  const shared = !reduced && origin !== null;
  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-50">
      <m.div
        aria-hidden
        className="absolute inset-0 origin-top-left bg-background"
        variants={{
          from: () =>
            shared ? { ...(rowBox(id) ?? origin), opacity: 1 } : { ...FULL, opacity: 0 },
          full: { ...FULL, opacity: 1 },
        }}
        initial={shared ? { ...origin, opacity: 1 } : { ...FULL, opacity: 0 }}
        animate="full"
        exit="from"
        transition={shared ? spring.gentle : { duration: duration.fast }}
      />
      <m.div
        initial={{ opacity: 0 }}
        animate={{
          opacity: 1,
          transition: shared
            ? { duration: duration.base, delay: detailContentDelay }
            : { duration: duration.fast },
        }}
        exit={{ opacity: 0, transition: { duration: duration.fast } }}
        className="relative h-full overflow-y-auto overscroll-contain px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]"
      >
        <div className="mx-auto max-w-xl">{children}</div>
      </m.div>
    </div>
  );
}
