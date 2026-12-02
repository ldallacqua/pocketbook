# 0017. Core entry points and the operation scope

- Status: accepted
- Date: 2026-12-01

## Context

Client components need money formatting, dates and input validation; server code needs the
services that write to the database. Importing the database driver into a browser bundle breaks
the build, and a service that writes without logging breaks undo and the audit trail (ADR 0007).

## Decision

- `packages/core` has two entry points:
  - `@pocketbook/core`: pure code (money, dates, ids, errors, Zod input schemas, default
    categories, the enum vocabulary). Safe anywhere, including client components.
  - `@pocketbook/core/server`: services (accounts, categories, transactions, undo, reads). Server
    actions, the MCP server, the worker and scripts only.
- The enum vocabulary (`CURRENCIES`, `ACCOUNT_TYPES`, …) lives in `@pocketbook/db/enums`, plain
  arrays with no imports, so the schema and core share one list without a dependency cycle.
- A service is `fn(ctx, input, { idempotencyKey })`. `ctx` carries the database, the actor and
  the source. The service validates `input` with its Zod schema, then runs `runOperation`, whose
  scope is the only way to write: `op.insert`, `op.update` (a no-op patch writes nothing),
  `op.softDelete`, and `op.revert` for undo. Each writes the change log row in the same
  transaction.
- Failures are `DomainError` with a stable `code`; callers map codes to messages.
- The fictional seed lives in core (`src/seed`) because it writes through the services.

## Consequences

The compiler and the bundler keep database code out of the client. Nothing can write around the
change log without visibly bypassing the scope.

## Implementation notes (stage 3, 2026-12-02)

- Read models that client components render (`MonthList`, `ListedTransaction`,
  `TransactionDetail`, `QuickAddContext`, …) are declared next to their queries in the server
  modules and re-exported from `@pocketbook/core` with `export type` only: the client gets the
  shapes, never the query code.
- Amount entry is pure core (`money/entry.ts`): the cents-first keypad (`pressKeypad`) and the
  typed field (`parseAmountInput`, where three digits after a separator are a thousands group, so
  "45,999" is R$ 45.999,00), both tested against `formatMoney` with property tests.
