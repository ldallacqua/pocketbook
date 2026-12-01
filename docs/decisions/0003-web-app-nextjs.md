# 0003. Web app on Next.js, self-hosted

- Status: accepted
- Date: 2026-11-30

## Context

A mobile-first PWA with server-side business rules, i18n, auth and an accessible component library,
running at home without any cloud.

## Decision

Next.js 16 (App Router) with React 19, deployed as `output: "standalone"` in Docker. Mutations are
server actions that call `packages/core`. Nothing Vercel-specific is used. The e2e tests serve the
standalone build the same way production does (`apps/web/scripts/start-standalone.mjs`).

## Alternatives

TanStack Start (simpler mental model, younger ecosystem) and React Router 7 framework mode. Next.js
wins on the maturity of next-intl, Better Auth and shadcn/ui integration.

## Consequences

Business logic must stay out of React components and route handlers so the MCP server and worker can
reuse it (ADR 0007).
