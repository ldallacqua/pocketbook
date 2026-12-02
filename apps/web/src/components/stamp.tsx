"use client";

import { Stamp as StampGlyph } from "lucide-react";
import { m } from "motion/react";
import { useReducedMotionPreference } from "@/lib/motion/provider";
import { duration, ease, spring } from "@/lib/motion/tokens";

const INK_DOTS = [0, 60, 120, 180, 240, 300].map((degrees, index) => {
  const radians = (degrees * Math.PI) / 180;
  const distance = 12 + (index % 3) * 4;
  return { x: Math.cos(radians) * distance, y: Math.sin(radians) * distance };
});

/**
 * The teacher's "muito bem" (design §2.5) at toast size: 40px, icon only, rotated −8°. It lands
 * with a pop and six ink dots (motion M11), once, and never for spending itself.
 */
export function ToastStamp() {
  const reduced = useReducedMotionPreference();
  return (
    <span
      className="pointer-events-none relative grid size-10 shrink-0 place-items-center"
      aria-hidden
    >
      {!reduced &&
        INK_DOTS.map((dot) => (
          <m.span
            key={`${dot.x}-${dot.y}`}
            className="absolute size-1 rounded-full bg-delight"
            initial={{ x: 0, y: 0, opacity: 1 }}
            animate={{ x: dot.x * 1.6, y: dot.y * 1.6, opacity: 0 }}
            transition={{ duration: duration.inkDots, ease: ease.out }}
          />
        ))}
      <m.span
        className="grid size-10 place-items-center rounded-full border-2 border-delight bg-delight-surface text-delight shadow-[inset_0_0_0_2px_var(--delight-surface),inset_0_0_0_3px_var(--delight)]"
        initial={reduced ? { opacity: 0, rotate: -8 } : { opacity: 0, scale: 1.35, rotate: -14 }}
        animate={{ opacity: 1, scale: 1, rotate: -8 }}
        transition={reduced ? { duration: duration.fast } : spring.pop}
      >
        <StampGlyph className="size-5" />
      </m.span>
    </span>
  );
}
