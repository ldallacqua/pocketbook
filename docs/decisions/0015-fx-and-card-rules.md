# 0015. FX reference rate and credit card rules

- Status: accepted
- Date: 2026-11-30

## Decision

- **Currencies**: BRL and USD only.
- **FX X-ray** compares the effective rate (BRL received ÷ USD sent) against **PTAX compra** of the
  conversion date (the owner sells USD); PTAX venda is shown in the detail. PTAX, CDI, Selic, IPCA
  and TR come from the Banco Central APIs (Olinda PTAX, SGS) and are cached in `market_rates`. On
  weekends and holidays the last published PTAX applies.
- Each conversion stores its costs line by line (Deel fee, Husky fee, IOF, others) in USD or BRL, or
  as "folded into the rate"; the implicit spread is what remains after explicit costs.
- **Statements**: a purchase on the closing day goes to the next statement; a due date on a weekend
  or national holiday moves to the next business day (holidays computed in core).
- **Installments**: leftover cents go to the **last** installment (R$ 100,00 in 3× = 33,33 + 33,33 +
  33,34). Adjustable per card if a real statement differs.
- Tax parameters (IOF, income tax brackets on investments, poupança rule) are dated rules in code with
  their official source.

## Consequences

The rules are pure functions in core with property tests; a card that behaves differently gets a
per-card setting, not a special case.
