# 0011. UI and motion stack

- Status: accepted
- Date: 2026-11-30

## Decision

- Tailwind CSS 4 and shadcn/ui on Radix primitives, themed with the OKLCH tokens of
  `docs/design.md` §4. Icons: lucide.
- **Bottom sheet built in-house** with Motion drag on top of an accessible Radix dialog: Vaul (the
  usual shadcn drawer) has had no release since December 2024.
- **Motion** (`motion/react`) for enter/exit, layout, shared elements and gestures, always through
  `LazyMotion` with features loaded on demand and `m.*` components. CSS transitions for simple states.
  The View Transitions API for page changes. **NumberFlow** for animated numbers (Motion's
  `AnimateNumber` is paid).
- Motion tokens live in one module (mirrored as CSS variables); no inline spring or duration literals.
- Charts: shadcn charts (Recharts) with Recharts' own animation **off** (it animates SVG geometry);
  entrance uses `transform`/`opacity` per design §12.
- React Hook Form + Zod for long forms; the quick-add sheet uses its own keypad.

## Consequences

Only `transform` and `opacity` are animated, reduced motion has a defined version for every
animation, and `/dev/motion` demonstrates all of it.

## Implementation notes (stage 2, 2026-12-01)

- Components are written in the shadcn/ui style on Radix (`radix-ui`), only as screens need them,
  with the design's focus outline and sizes, instead of generating the full shadcn set.
- Motion 14 loads `domMax` lazily through `<LazyMotion strict>`; `MotionConfig` follows the OS
  reduced-motion setting unless Ajustes > Aparência says "Reduzir sempre" (a cookie, so the
  server renders it). Tokens live in `src/lib/motion/tokens.ts`, mirrored in `globals.css`.
- PWA: manifest and icons only (icons drawn with `next/og` from the app mark, no binary files). No
  service worker until offline support (post-MVP, ADR 0016): iOS and current Chrome install
  without one, and it avoids stale caches around login.
