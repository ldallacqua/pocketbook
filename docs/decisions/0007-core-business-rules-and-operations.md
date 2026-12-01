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
