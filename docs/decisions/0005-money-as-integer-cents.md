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

## Implementation notes (stage 1, 2026-12-01)

- In TypeScript, cents are a `number` that must be a safe integer (checked on every operation;
  overflow throws instead of rounding). That keeps amounts JSON-friendly for server actions and
  MCP. Rate math (stage 7) uses `bigint`.
- Decimal text converts digit by digit (`moneyFromDecimal`, `toDecimalString`); `formatMoney`
  hands Intl an exact decimal string, never a float. pt-BR keeps Intl's no-break space
  (`R$ 1.234,56` with U+00A0), so an amount never wraps.
- The lint rule is a Biome GritQL plugin, `lint/no-float-money.grit`. It bans `parseFloat` and
  `toFixed` everywhere, with no exceptions so far.
