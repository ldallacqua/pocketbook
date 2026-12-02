"use client";

import { KEYPAD_DIGITS, type KeypadKey } from "@pocketbook/core";
import { Delete } from "lucide-react";
import { useRef } from "react";
import { cn } from "@/lib/utils";

const KEYS: readonly KeypadKey[] = [...KEYPAD_DIGITS, "00", "0", "backspace"];
/** Holding backspace this long clears the amount (design §6.5). */
const CLEAR_AFTER_MS = 500;

/**
 * The cents-first keypad (design §6.5): 52px rows with 8px gaps. Keys respond on release with
 * the M15 press (scale 0.96 and a tint; tint only under reduced motion). Every press updates the
 * amount in the same frame, with no animation on the digits.
 */
export function Keypad({
  onKey,
  label,
  backspaceLabel,
}: {
  onKey: (key: KeypadKey) => void;
  label: string;
  backspaceLabel: string;
}) {
  const holdTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const cleared = useRef(false);

  const startHold = () => {
    cleared.current = false;
    holdTimer.current = setTimeout(() => {
      cleared.current = true;
      onKey("clear");
    }, CLEAR_AFTER_MS);
  };
  const stopHold = () => clearTimeout(holdTimer.current);

  return (
    <fieldset className="grid grid-cols-3 gap-2">
      <legend className="sr-only">{label}</legend>
      {KEYS.map((key) => {
        const backspace = key === "backspace";
        return (
          <button
            key={key}
            type="button"
            aria-label={backspace ? backspaceLabel : undefined}
            onPointerDown={backspace ? startHold : undefined}
            onPointerUp={backspace ? stopHold : undefined}
            onPointerLeave={backspace ? stopHold : undefined}
            onPointerCancel={backspace ? stopHold : undefined}
            onContextMenu={(event) => event.preventDefault()}
            onClick={() => {
              if (backspace && cleared.current) {
                cleared.current = false;
                return;
              }
              onKey(key);
            }}
            className={cn(
              "group relative grid h-13 min-w-16 touch-manipulation place-items-center rounded-lg bg-muted text-[1.5rem] leading-none font-semibold tabular-nums select-none transition-transform duration-(--duration-fast) ease-out active:scale-[0.96] calm:active:scale-100 [-webkit-touch-callout:none]",
            )}
          >
            <span
              aria-hidden
              className="absolute inset-0 rounded-lg bg-foreground opacity-0 transition-opacity duration-(--duration-fast) group-active:opacity-10"
            />
            {backspace ? <Delete className="relative size-6" aria-hidden /> : key}
          </button>
        );
      })}
    </fieldset>
  );
}
