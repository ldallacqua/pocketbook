// biome-ignore-all lint/plugin: this file is where motion values are defined (design §12.2).
// Motion tokens (docs/design.md §12.2): the only place spring, duration and stagger values live.
// globals.css mirrors them as CSS variables for CSS transitions. Components import from here and
// never write their own spring or duration literals.

/** Springs for Motion (`transition={spring.smooth}`); visualDuration in seconds. */
export const spring = {
  /** Press feedback, chips, toggles, tab indicator, bubble. */
  snappy: { type: "spring", visualDuration: 0.18, bounce: 0.1 },
  /** Default enter/exit, list items, toasts, content swaps. */
  smooth: { type: "spring", visualDuration: 0.3, bounce: 0.12 },
  /** Shared elements, layout changes, progress fills. */
  gentle: { type: "spring", visualDuration: 0.42, bounce: 0.08 },
  /** Bottom sheet open, close and release (with gesture velocity). */
  sheet: { type: "spring", visualDuration: 0.36, bounce: 0.04 },
  /** Delight only: stamp, check pop, milestone tick. */
  pop: { type: "spring", visualDuration: 0.32, bounce: 0.38 },
} as const;

export type SpringName = keyof typeof spring;

/** Durations in seconds, for simple Motion tweens. CSS uses --duration-* in milliseconds. */
export const duration = {
  instant: 0,
  fast: 0.12,
  base: 0.2,
  slow: 0.32,
  highlighter: 0.4,
  inkDots: 0.5,
} as const;

/** Cubic-bezier curves, same as --ease-* in CSS. */
export const ease = {
  out: [0.22, 1, 0.36, 1],
  inOut: [0.65, 0, 0.35, 1],
  exit: [0.4, 0, 1, 1],
} as const;

/** Delay between items, in seconds, and how many items get their own delay. */
export const stagger = {
  list: { each: 0.025, cap: 6 },
  chart: { each: 0.03, cap: 12 },
  steps: { each: 0.04, cap: 7 },
} as const;

/** Delay for the item at `index`, capped so long lists never wait. */
export function staggerDelay(kind: keyof typeof stagger, index: number): number {
  const { each, cap } = stagger[kind];
  return Math.min(index, cap - 1) * each;
}

/** Snap-back after a drag under reduced motion (M4, M5): the gesture works, the return is instant. */
export const instantSnap = { bounceStiffness: 10_000, bounceDamping: 1_000 } as const;

/** Detail content fades in after the shared box starts moving (M3). */
export const detailContentDelay = 0.06;

/** The tint over a newly saved row fades out over this long (M6). */
export const savedHighlight = { duration: 1.2 } as const;
