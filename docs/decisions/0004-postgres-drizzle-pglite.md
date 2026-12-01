# 0004. PostgreSQL 18, Drizzle, PGlite in tests

- Status: accepted
- Date: 2026-11-30

## Context

The web app, the MCP server and the worker write concurrently; money needs strong constraints; the
data model must be ready for Open Finance imports.

## Decision

- PostgreSQL 18.7 in Docker (19.0 was eleven days old; move after 19.1/19.2).
- Drizzle ORM with SQL migrations committed to the repo (`drizzle-kit generate`, never `push` against
  real data). Applied migrations are never edited.
- `postgres` (postgres.js) driver.
- Vitest integration tests run on PGlite (Postgres compiled to WASM, in process): real SQL semantics,
  no container, parallel. Playwright runs against a real Postgres.

## Alternatives

SQLite (one file, trivial backups) loses on concurrent writers and types. Kysely or Prisma 7 are
fine; Drizzle keeps SQL visible with less ceremony.

## Consequences

Anything PGlite does not support (extensions, some functions) must be avoided or generated in code;
IDs are generated in core for this reason (ADR 0006).

## Implementation notes (stage 1, 2026-12-01)

- Drizzle ORM 0.45 and drizzle-kit 0.31 (1.0 was a release candidate). postgres.js 3.4, the line
  Drizzle 0.45 is tested against (4.0 was a month old; 3.4 is still maintained). PGlite 0.6.
- Timestamps use Drizzle's string mode, so a row survives the JSON round trip of the change log.
- The database enforces the money invariants itself: a composite foreign key keeps a transaction
  in its account's currency, and CHECK constraints keep expenses negative, income positive,
  nothing zero, and transfers grouped.
