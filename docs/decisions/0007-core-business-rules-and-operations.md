# 0007. Business rules in core; every write is an operation

- Status: accepted
- Date: 2026-11-30

## Context

The UI and the owner's AI (through MCP) must apply exactly the same validation, statement,
installment and FX rules. AI changes must be auditable and undoable, and a repeated AI call must not
duplicate data.

## Decision

- `packages/core` owns domain types and rules (pure functions) and application services (which use
  the database through `packages/db`). Web server actions, MCP tools and worker jobs only call core.
- Every write runs inside an **operation**: actor (owner, MCP token, system), `source`, optional
  `idempotency_key` (unique per actor; a repeat returns the stored result), a human-readable
  summary, and a `change_log` row per entity with before/after JSON.
- **Undo** reverts a whole operation (soft-deletes what it created, restores what it changed) and is
  refused if a later operation changed the same rows.
- Batch writes from MCP go through a **preview** (stored for 30 minutes) and a commit of exactly what
  was previewed.

## Consequences

Slightly more code per write; in exchange, an Activity screen with undo, safe retries, and a single
place to test rules.

## Implementation notes (stage 1, 2026-12-01)

- An idempotency key is unique per actor. The request is hashed (SHA-256 of canonical JSON), so
  the same key with a different request is refused (`idempotency_key_reused`) instead of
  silently returning the old result.
- Undo compares each touched row with the state the operation left (ignoring timestamps). Any
  difference refuses the undo (`undo_conflict`); undoing the later operation first makes it
  possible again. Rows are reverted newest first, and undo refuses to leave a live entry pointing
  at a deleted account or category. An undo cannot itself be undone.
