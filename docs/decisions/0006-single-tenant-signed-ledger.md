# 0006. Single-tenant data model with a signed ledger

- Status: accepted
- Date: 2026-11-30

## Decision

- **Single tenant**: one owner, no `user_id` on domain tables. Auth tables still identify the owner
  and MCP tokens identify clients.
- **Signed ledger**: each transaction belongs to one account and carries a signed amount (money out is
  negative). Balance = opening balance + sum of non-deleted, posted transactions.
- **Transfers** are two transactions linked by `transfer_group_id`. Paying a card statement is a
  transfer from the paying account to the card account. An FX conversion links a USD debit and a BRL
  credit to an `fx_conversion` record.
- **Soft delete** (`deleted_at`) everywhere.
- **IDs**: UUIDv7 generated in core (time-ordered, known before insert, works on PGlite).
- **Import-ready**: transactions keep `source` (`manual`, `mcp`, `import`, `open_finance`,
  `system`), `external_id` (unique per source and account) and `dedupe_key` (to flag likely
  duplicates).
- **Dates**: business dates are `date` in `America/Sao_Paulo`; audit timestamps are `timestamptz`.

## Consequences

A household mode later would need a migration adding ownership; accepted, since it is out of scope.

## Implementation notes (stage 1, 2026-12-01)

- The opening balance is not a column: it is an `adjustment` entry with
  `system_key = 'opening_balance'`, dated on the account's opening date. A balance is therefore
  just the sum of posted, live entries.
- `dedupe_key` is `occurred_on|amount_cents`, indexed per account.
