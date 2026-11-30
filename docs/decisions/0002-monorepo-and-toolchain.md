# 0002. Monorepo and toolchain

- Status: accepted
- Date: 2026-11-30

## Context

Three runtimes (web app, MCP server, worker) share the same business rules. AI contributors run the
full check on every change, so it has to be fast and identical everywhere.

## Decision

- pnpm 12 workspaces (`apps/*`, `packages/*`) with Turborepo for task orchestration and caching.
- Node 26 (active LTS) pinned per project through `devEngines.runtime`; pnpm downloads it, so the
  machine's global Node does not matter.
- TypeScript 7 (native compiler) everywhere; Next.js 16.4 builds with it.
- Exact dependency versions, current stable releases at the time they are added.
- Workspace packages are consumed as TypeScript source (no build step for `packages/*`).

## Alternatives

- Plain `pnpm -r` without Turborepo: simpler, but no cache for `typecheck`/`build`.
- TypeScript 6.0: full classic API; kept as a fallback if a tool needs it.

## Consequences

Use `pnpm`, not `npm` (npm rejects the `devEngines` runtime when the global Node differs).
