# 0012. Quality tooling and `pnpm check`

- Status: accepted
- Date: 2026-11-30

## Decision

- **Biome** for lint and format (one fast tool; React, Next.js, a11y and test rules). Markdown is not
  formatted by Biome, so docs stay as written.
- **Vitest** for unit and integration tests (with fast-check property tests for money rules).
- **Playwright** for main flows on a phone profile (WebKit, iPhone 15) and desktop (Chromium,
  1440×900); it also produces the design-review screenshots.
- **gitleaks** (pinned Docker image) scans history, changes and new files, with extra rules for
  tailnet hostnames and Tailscale IPs.
- `pnpm check` runs lint → types → unit → secrets → e2e and fails fast. CI runs the same command.

## Alternatives

ESLint + Prettier: more plugins (React Compiler rules), slower and two tools to configure.

## Implementation notes (stage 2, 2026-12-01)

- e2e tests run against the production build and a real Postgres: the web server command first
  recreates `pocketbook_e2e` (migrations + fictional data; the script refuses any database whose
  name does not end in `_e2e`). CI provides a Postgres 18 service container.
- A `setup` project creates the owner through `/welcome` and saves the session for the others.
- `pnpm screenshots` captures every main screen at 390 and 1440 px in light and dark for the
  design review (stage 11).
