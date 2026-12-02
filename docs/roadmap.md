# Roadmap

The MVP is built in stages, one pull request each. A stage is done when `pnpm check` passes in CI
and its docs are updated. "Owner tests" marks where the owner tries it for real.

| # | Stage | Delivers | Owner tests | Status |
|---|---|---|---|---|
| 0 | Foundation | Public repo, monorepo, AGENTS.md, ADRs, `pnpm check`, local Postgres, bootstrap, CI | | done |
| 1 | Money core | `Money`, formatting, schema and migrations, operations (idempotency, change log, undo), accounts/categories/transactions in core, fictional seed | | done |
| 2 | App shell | Login (password + passkey), i18n, theme tokens, motion tokens + LazyMotion, navigation, PWA, `/dev/motion` skeleton, `pnpm screenshots` | | done |
| 3 | Transactions | Quick-add sheet with keypad, animated list, swipe actions, detail, filters, undo | | done |
| 4 | Live on the Mac | Production compose, homelab integration (Tailscale sidecar, `svc`, dashboard), restic backups with a tested restore, `docs/operations.md` | Install the PWA and start using it | |
| 5 | Credit cards | Statements, installments, holidays, paying a statement, limit | With a real statement | |
| 6 | Planning | Recurring expenses and subscriptions, budgets, goals | | |
| 7 | FX | Conversions Deel → Husky → bank, Banco Central rates cache, FX X-ray | With the last real conversion | |
| 8 | Dashboard | Net worth, where the money goes, month over month, "how did we get this number" | | |
| 9 | Education | Glossary (bubble + pages), context lessons, five simulators, rule-based insights | | |
| 10 | MCP | Server, tokens, preview/commit, idempotency, undo, Activity screen, client docs, tested in Claude Code | Import a real statement through the AI | |
| 11 | Wrap-up | Screenshots → designer round 2 → fixes; motion review; README (en/pt-BR) complete | `/dev/motion` on the phone | |

Backups are live (stage 4) before any real data is entered.

Moved out of stage 3 (design resolutions 11–19): bulk selection on the list; the phone "Resumo"
chart (stage 8); animated totals with NumberFlow (M1, stage 8); installments in the sheet (stage 5);
the "Câmbio" type (stage 7); the budget line in the save confirmation (stage 6).

## Definition of done (MVP)

- `pnpm check` passes: lint, types, Vitest on money/statement/FX rules, Playwright on main flows.
- CI on GitHub Actions.
- AGENTS.md and README (en and pt-BR) complete.
- Running on the Mac mini with HTTPS through Tailscale, installable as a PWA on the phone.
- `/dev/motion` works.
- MCP connected and tested in at least one client.
- Automatic backup working, restore tested.
