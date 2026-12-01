"use client";

import { Check, CircleAlert, Info } from "lucide-react";
import { AnimatePresence, m, type PanInfo } from "motion/react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { ToastStamp } from "@/components/stamp";
import { useReducedMotionPreference } from "@/lib/motion/provider";
import { duration, spring } from "@/lib/motion/tokens";
import { cn } from "@/lib/utils";
import { dismissToast, type Toast, useToasts } from "./store";

/** A swipe past this distance (px) or speed (px/s) dismisses the toast. */
const SWIPE_DISTANCE = 80;
const SWIPE_VELOCITY = 500;

/**
 * Toasts above the bottom nav on phones and in the bottom-right corner on larger screens
 * (design §6.5, motion M16). Announced politely; each one pauses while hovered, focused or touched.
 */
export function Toaster() {
  const toasts = useToasts();
  const t = useTranslations("toast");
  return (
    <section
      aria-label={t("region")}
      className="pointer-events-none fixed inset-x-3 bottom-[calc(var(--nav-height)+env(safe-area-inset-bottom)+0.75rem)] z-80 md:inset-x-auto md:right-6 md:bottom-6 md:w-[400px]"
    >
      <ol aria-live="polite" className="flex flex-col items-stretch gap-2">
        <AnimatePresence initial={false} mode="popLayout">
          {toasts.map((toast) => (
            <ToastItem key={toast.id} toast={toast} />
          ))}
        </AnimatePresence>
      </ol>
    </section>
  );
}

function ToastItem({ toast }: { toast: Toast }) {
  const reduced = useReducedMotionPreference();
  const [exitX, setExitX] = useState(0);
  const paused = useRef(new Set<string>());
  const remaining = useRef(toast.duration);
  const startedAt = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // biome-ignore lint/correctness/useExhaustiveDependencies: the timer restarts only for a new toast
  useEffect(() => {
    remaining.current = toast.duration;
    resume();
    return () => clearTimeout(timer.current);
  }, [toast.id, toast.duration]);

  function resume() {
    if (paused.current.size > 0) return;
    startedAt.current = Date.now();
    clearTimeout(timer.current);
    timer.current = setTimeout(() => dismissToast(toast.id), remaining.current);
  }
  function pause(reason: string) {
    if (paused.current.size === 0) {
      clearTimeout(timer.current);
      remaining.current = Math.max(1000, remaining.current - (Date.now() - startedAt.current));
    }
    paused.current.add(reason);
  }
  function release(reason: string) {
    paused.current.delete(reason);
    resume();
  }

  function onDragEnd(_: unknown, info: PanInfo) {
    const far = Math.abs(info.offset.x) > SWIPE_DISTANCE;
    const fast = Math.abs(info.velocity.x) > SWIPE_VELOCITY;
    if (far || fast) {
      setExitX(Math.sign(info.offset.x || info.velocity.x) * 400);
      dismissToast(toast.id);
    }
  }

  const Icon = toast.tone === "error" ? CircleAlert : toast.tone === "info" ? Info : Check;
  return (
    <m.li
      layout="position"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: exitX, y: exitX === 0 ? 8 : 0 }}
      transition={reduced ? { duration: duration.fast } : spring.smooth}
      drag="x"
      dragSnapToOrigin
      dragElastic={0.6}
      onDragEnd={onDragEnd}
      onPointerDown={() => pause("touch")}
      onPointerUp={() => release("touch")}
      onPointerCancel={() => release("touch")}
      onMouseEnter={() => pause("hover")}
      onMouseLeave={() => release("hover")}
      onFocus={() => pause("focus")}
      onBlur={() => release("focus")}
      role={toast.tone === "error" ? "alert" : "status"}
      className={cn(
        "pointer-events-auto flex min-h-14 touch-pan-y items-center gap-3 rounded-xl border border-border bg-popover py-2 pr-2 pl-3 text-popover-foreground shadow-e2 select-none",
      )}
    >
      {toast.stamp ? (
        <ToastStamp />
      ) : (
        <m.span
          className={cn(
            "grid size-8 shrink-0 place-items-center rounded-full",
            toast.tone === "error"
              ? "bg-danger-surface text-danger"
              : toast.tone === "info"
                ? "bg-info-surface text-info"
                : "bg-income-surface text-income",
          )}
          initial={reduced ? false : { scale: 0.6 }}
          animate={{ scale: 1 }}
          transition={spring.pop}
          aria-hidden
        >
          <Icon className="size-4" />
        </m.span>
      )}
      <p className="min-w-0 flex-1 text-body-sm">{toast.message}</p>
      {toast.action && (
        <button
          type="button"
          onClick={() => {
            toast.action?.onClick();
            dismissToast(toast.id);
          }}
          className="h-11 shrink-0 rounded-lg px-3 text-label text-primary transition-[background-color,transform] duration-(--duration-fast) hover:bg-accent active:scale-[0.96] calm:active:scale-100 pointer-fine:h-9"
        >
          {toast.action.label}
        </button>
      )}
    </m.li>
  );
}
