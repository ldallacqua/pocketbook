# Pocketbook

**Personal finance with joy.** A mobile-first PWA for someone in Brazil who is paid in US dollars:
track spending and saving, follow every dollar from Deel to Husky to the bank, and learn personal
finance with your own numbers, without guilt or judgment.

Self-hosted on a Mac at home, reachable only through Tailscale, with an MCP server so your AI
assistant can read and record data for you.

> **Status:** early development. Stages 0 to 3 of 11 (foundation, money core, app shell, transactions) are done. See the
> [roadmap](docs/roadmap.md).
> Leia em português: [README.pt-BR.md](README.pt-BR.md).

## What the MVP will do

- **Log an expense in seconds** from the phone: keypad that fills cents first, recent places as chips.
- **Credit cards done the Brazilian way:** statements with closing and due dates, installment
  purchases (parcelado) spread across statements.
- **FX X-ray:** for each USD → BRL conversion, the effective rate against PTAX and how much went to
  fees, IOF and spread, plus the year-to-date total.
- **Plan:** monthly budget per category, savings goals, recurring expenses and subscriptions.
- **Learn as you go:** glossary bubbles for CDI, Selic, IPCA, CET, IOF and friends, a step-by-step
  "how did we get this number?" for every metric, simulators, short lessons and insights.
- **Your AI as a careful guest:** an MCP server lets Claude, Codex or another assistant enter a
  statement for you, with preview, idempotency, an activity log and undo.
- Portuguese (default) and English, light and dark, accessible, with fluid motion that respects
  reduced-motion settings.

Nothing in Pocketbook is investment advice.

## Quick start

Requirements: Docker (OrbStack or Docker Desktop) and pnpm 12
([installation](https://pnpm.io/installation)). pnpm downloads the right Node.js (26) for the
project by itself.

```bash
pnpm run bootstrap   # .env, dependencies, local database with fictional data, test browsers
pnpm dev             # http://localhost:3210
pnpm check           # lint, types, unit tests, secret scan, e2e
```

## Documentation

- [AGENTS.md](AGENTS.md): how to contribute (humans and AI agents), commands, conventions, money
  rules, PT → EN glossary.
- [docs/product.md](docs/product.md): product brief.
- [docs/design.md](docs/design.md): visual direction, screens, flows, copy and motion.
- [docs/decisions/](docs/decisions/): architecture decision records.
- [docs/roadmap.md](docs/roadmap.md): stages and status.

## License

No license has been chosen yet, so all rights are reserved for now.
