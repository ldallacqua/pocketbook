# 0005. Money as integer cents with currency

- Status: accepted
- Date: 2026-11-30

## Context

Floating point cannot represent cents exactly. The app mixes BRL and USD and converts between them.

## Decision

- Every amount is stored as `bigint` cents (`amount_cents`) with a `currency` column (`BRL`, `USD`).
  In TypeScript it is a branded `Money` type; arithmetic only between equal currencies.
- Rates are stored as `numeric` and handled as exact decimals (string → scaled bigint); conversions
  state their rounding mode explicitly and are unit tested.
- Simulators may use floating point for rate math but round to cents at each defined step, so every
  displayed step adds up.
- Formatting happens only at the presentation edge, per locale (`Intl.NumberFormat`), with U+2212 as
  the minus sign.
- A lint rule bans `parseFloat` and `toFixed` outside the money module (stage 1).

## Consequences

Slightly more ceremony in code; no rounding drift, and the "how did we get this number" panels can
show exact sums.
