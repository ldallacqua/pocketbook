# AGENTS.md: Pocketbook

The single source of truth for anyone, human or AI (Claude Code, Codex, Cursor, …), contributing
to this repository. `CLAUDE.md` and `GEMINI.md` only point here. Read this file, then
[`docs/product.md`](docs/product.md) (what and why) and [`docs/design.md`](docs/design.md) (how it
looks, reads and moves). Decisions and their reasons live in [`docs/decisions/`](docs/decisions/).

## What Pocketbook is

A mobile-first PWA for one person in Brazil, paid in USD (Deel → Husky → Brazilian bank), to track
spending and saving and, above all, to **learn personal finance with joy, using their own
numbers**. It runs on the owner's Mac mini and is reached only through Tailscale. An MCP server lets
the owner's AI read and change data through the same business rules the UI uses.

## Status

Built in stages; see [`docs/roadmap.md`](docs/roadmap.md) for what exists now and what comes next.
Do not build ahead of the roadmap without the owner's go-ahead.

## Repository layout

```
apps/web          Next.js app: UI, server actions, auth, /dev/motion     (exists)
                    src/app/(auth)  login, first-run welcome (no navigation)
                    src/app/(app)   everything behind login, inside the app shell
                      transactions/   month list, detail (`@detail` intercepts it over the list), actions.ts
                    src/components  ui/ (shadcn-style), shell/, quick-add/ (sheet, keypad,
                                    pending store), entries/ (rows, list, detail), toast/
                    src/server      db connection, Better Auth, session guard (server-only)
                    src/lib/motion  motion tokens, LazyMotion provider
                    messages/       pt-BR.json and en.json (UI strings)
                    e2e/            Playwright: owner setup, flows, screenshots
apps/mcp          MCP server (Streamable HTTP, token auth)               (stage 10)
apps/worker       scheduled jobs: rates, recurring, insights             (stage 6–9)
packages/core     business rules shared by web, mcp and worker; fictional seed (exists)
packages/db       Drizzle schema, SQL migrations, connection, PGlite test db  (exists)
packages/content  glossary, lessons, simulator texts (pt-BR and en)      (stage 9)
docs/             product brief, design, decisions (ADRs), roadmap, agents
scripts/          bootstrap, check, secret scan
compose.yaml      local development database (project `pocketbook-dev`)
```

## Commands

| Command | What it does |
|---|---|
| `pnpm run bootstrap` | One-command setup of a fresh clone: `.env`, install, database, migrations, fictional data, browsers |
| `pnpm dev` | Run the app at http://localhost:3210 |
| `pnpm build` | Production build |
| `pnpm lint` / `pnpm format` | Biome check / fix (lint + format) |
| `pnpm typecheck` | TypeScript 7 across all packages |
| `pnpm test` | Vitest (unit and integration) |
| `pnpm test:e2e` | Playwright on phone (WebKit) and desktop (Chromium), against a fresh `pocketbook_e2e` database |
| `pnpm screenshots` | Every main screen at 390 and 1440 px, light and dark, into `artifacts/screenshots` (not in `check`) |
| `pnpm secrets:scan` | gitleaks over history, changes and new files |
| `pnpm db:up` / `pnpm db:down` | Start / stop the local database |
| `pnpm db:generate` | Write a new SQL migration from the schema diff (`packages/db/migrations`) |
| `pnpm db:migrate` | Apply pending migrations to the database in `DATABASE_URL` |
| `pnpm db:seed` | Fill an **empty** database with fictional data (refuses one that has data) |
| `pnpm db:reset` | Delete the local development database and recreate it with fictional data |
| `pnpm check` | **Everything above except the db scripts, fail-fast. Run it before every commit.** |

Keep this table current.

Tooling notes: pnpm 12 downloads Node 26 for this project automatically (`devEngines.runtime`), so
use `pnpm`, not `npm`. Docker (OrbStack on the owner's Mac) is required for the database, the e2e
tests and the secret scan. Turborepo runs tasks in strict environment mode: a task only sees the
environment variables declared for it in `turbo.json` (`env` when the value changes the task's
output, `passThroughEnv` otherwise), so declare every new variable there. pnpm refuses packages
published less than a day ago (`minimumReleaseAge`): when adding a dependency, pick a version at
least a day old instead of relaxing the policy.

Web app notes:
- The UI never queries the database: pages and server actions call `@pocketbook/core/server`.
  Better Auth is the one exception, writing its own `auth_*` tables (ADR 0009).
- Every page under `src/app/(app)` is behind login (its layout calls `requireOwner()`); every
  server action starts with `requireOwner()` too.
- UI strings live in `messages/pt-BR.json` and `messages/en.json`, typed: a missing key is a type
  error, and a unit test fails if the two files differ in keys or `{arguments}`.
- Components follow shadcn/ui on Radix (`src/components/ui`), with the design's tokens and focus.
- e2e tests run with `locale: "pt-BR"`; the app preselects the device language. Phone and desktop
  run in parallel on one database: a test that writes gives its entries names unique to the
  project, repeat and retry, and waits for hydration before tapping (see `open()` in
  `e2e/transactions.spec.ts`; the shell hydrates before the page).
- Server actions live next to their route (`actions.ts`): `requireOwner()`, one core call, and a
  plain `ActionResult` (`{ ok: true, … }` or `{ ok: false, code }` with the `DomainError` code),
  never a thrown error. The UI maps codes to kind toasts. Writes that a retry could repeat carry an
  idempotency key from the client.
- Every write shows a toast with "Desfazer" (`showToast` from `src/components/toast/store`), which
  calls `undoOperation` through a server action. Quick add is optimistic: the row appears at once
  from the pending store (`src/components/quick-add/pending.ts`) and keeps its identity when the
  saved one replaces it. Open the sheet with `useQuickAdd().open(type, prefill)`, `N`, or `?add=`.
- `cn()` (tailwind-merge) knows the design's type scale (`text-money-hero`, `text-title-1`, …).
  Add a new `text-*` size to `src/lib/utils.ts` too, or `cn` drops the text color next to it.

## Before you commit

1. `pnpm check` passes. `pnpm check --no-e2e` is fine while iterating, never for the final commit.
2. Docs touched by the change are updated in the same commit: this file, the roadmap, an ADR for any
   architectural decision, `docs/design.md` only to record a resolved decision.
3. Conventional Commits (`feat(web): …`, `fix(core): …`, `docs: …`, `chore: …`, `test: …`, `ci: …`),
   small and descriptive, English. Branches `type/short-name`; one pull request per roadmap stage.

## Language rules

- **Everything in code is English**: identifiers, files, folders, tables, columns, enums, API routes,
  MCP tools, comments, tests, commits, branches, technical docs.
- **Portuguese only in UI strings** (message files, pt-BR is the default locale, en is complete too)
  **and educational content** (pt-BR and en).
- Use the glossary below; never invent a second English name for a domain term.

## Domain glossary (PT → code)

| Portuguese | Code | Notes |
|---|---|---|
| lançamento | `transaction` | `kind`: `income`, `expense`, `transfer`, `adjustment` |
| receita / despesa | `income` / `expense` | |
| transferência | `transfer` | two linked transactions |
| ajuste de saldo | `adjustment` | e.g. investment yield entered by hand |
| conta | `account` | `type`: `checking`, `savings`, `investment`, `credit_card`, `cash`, `usd_wallet` |
| saldo / patrimônio | `balance` / `net_worth` | |
| fatura | `statement` | `closes_on`, `due_on` |
| limite | `credit_limit` | |
| parcela / compra parcelada | `installment` / `installment_plan` | |
| à vista | `upfront` | |
| rotativo | `revolving_credit` | |
| categoria | `category` | |
| a classificar | `uncategorized` | |
| forma de pagamento | `payment_method` | `pix`, `debit`, `credit`, `boleto`, `cash` |
| recorrente / assinatura | `recurrence` / `subscription` | |
| orçamento | `budget` | |
| meta / aporte | `goal` / `contribution` | |
| reserva de emergência | `emergency_fund` | |
| origem | `source` | `manual`, `mcp`, `import`, `open_finance`, `system` |
| câmbio / conversão | `fx` / `fx_conversion` | |
| cotação / cotação efetiva | `rate` / `effective_rate` | |
| taxa (tarifa) / taxa de juros | `fee` / `interest_rate` | |
| rendimento / imposto | `yield` / `tax` | |
| descoberta / relatório | `insight` / `report` | |
| lição / simulador / glossário | `lesson` / `simulator` / `glossary` | |
| "como chegamos nesse número" | `breakdown` | step-by-step calculation of a metric |
| operação / desfazer | `operation` / `undo` | |
| pré-visualização | `preview` | |
| chave de idempotência | `idempotency_key` | |
| exclusão lógica | soft delete (`deleted_at`) | |
| anotar (UI verb) | quick add / `createTransaction` | |

Brazilian terms without an English equivalent keep their name in code, lowercase:
`pix`, `boleto`, `cdi`, `selic`, `ipca`, `ptax`, `iof`, `cet`, `vet`, `fgc`, `tr`, `pj`, `pf`, `das`,
`carne_leao`, `simples_nacional`.

## Money rules (non-negotiable)

- Money is **integer cents** with its **currency** stored next to it (`amount_cents` + `currency`).
  Never floating point for amounts. Never `parseFloat`, `toFixed` or `Number * rate` on money; the
  lint rule `lint/no-float-money.grit` fails the build on the first two. In TypeScript use the
  `Money` type and its functions (`money`, `add`, `sum`, `moneyFromDecimal`, `formatMoney`).
- Service inputs take income and expense amounts as a **positive magnitude**; core stores the sign.
  Adjustments are signed. An account's opening balance is an `adjustment` entry with
  `system_key = 'opening_balance'`, so a balance is the sum of its posted, live entries.
- Rates (FX, interest) are exact decimals (string in, scaled integer math), and every rounding is
  explicit and tested. Simulators may compute rates in floating point but round to cents at each
  defined step.
- Format only at the edge, per locale: `R$ 1.234,56` (pt-BR), `$1,234.56` (en). The minus sign is
  U+2212.
- Transactions carry a signed amount per account (money out is negative). A transfer is two linked
  rows; paying a card statement is a transfer from the paying account to the card account.
- Business dates are calendar dates (`date`, no time) in `America/Sao_Paulo`.
- Every money, statement, installment and FX rule ships with Vitest tests, including property tests
  (for example: installments always add up to the total).

## Architecture rules

- **Business rules live in `packages/core`.** The UI (server actions), the MCP server and the worker
  call core; none of them talks to the database on its own, and **the AI never touches the
  database**.
- Core has two entry points (ADR 0017): `@pocketbook/core` is pure (money, dates, inputs, errors)
  and safe in client components; `@pocketbook/core/server` holds the services that use the
  database. Never import `/server` from client code.
- Every write is an **operation**: who (owner, MCP token, system), `source`, optional
  `idempotency_key`, and a before/after change log. That is what makes MCP changes auditable and
  undoable, and repeated calls harmless. A service is `fn(ctx, input, { idempotencyKey })` and
  writes only through the operation scope (`op.insert`, `op.update`, `op.softDelete`), which logs
  every change. Undo is refused when anything the operation touched changed since.
- An operation's work **may run more than once** (it is retried after a deadlock), so it does
  nothing outside the database transaction: no network calls, files or messages inside it. Fetch
  first, then write. Validate every id and filter with the Zod schemas in `inputs.ts`, so bad
  input is a `validation` error and never a raw database error.
- Errors are `DomainError` with a `code` (`validation`, `not_found`, `in_use`, `undo_conflict`, …);
  the UI and MCP map codes to kind messages.
- Integration tests run on PGlite (in-process Postgres) with `setupTestDatabase()` from
  `packages/core/src/test-support.ts`; no container needed.
- Deletion is soft (`deleted_at`). Reads exclude deleted rows by default.
- Transactions keep `source`, `external_id` and a `dedupe_key` so file import and Open Finance can be
  added without schema surgery.
- Single tenant: no `user_id` on domain tables (ADR 0006).
- IDs are UUIDv7, generated in core.

## Design, copy and motion

- [`docs/design.md`](docs/design.md) is the source of truth for tokens, screens, flows, copy and
  motion. Implement it as written; if something must change, record it there (resolutions section).
- **Tone: joy and good humor, never judgment.** Expenses are never red. Celebrate real progress;
  setbacks are information plus a next step. Humor never touches the numbers. Serious moments
  (overdue statement, revolving credit, security, backups) stay clear and kind. See design §10.
- Motion: tokens in one place, only `transform` and `opacity`, never delay an action,
  reduced motion is reduced but never broken, Motion loaded lazily. See design §12 and `/dev/motion`.
  - Motion values come from `src/lib/motion/tokens.ts`; `lint/no-motion-literals.grit` fails on a
    hand-written spring or duration anywhere else. CSS uses the `--duration-*` and `--ease-*`
    variables.
  - Reduced versions use the `calm:` variant (OS setting **or** "Reduzir sempre"), never
    `motion-reduce:`, which only knows the OS.
  - Route changes crossfade the content column through React's `<ViewTransition>` (class `page`,
    styled in `globals.css`); the root is not captured, so the navigation stays live. Screens with
    their own motion between URLs (the transactions list and its detail) opt out with
    `<ViewTransition default="none">`.
  - `/dev/motion` lists M1–M18; mark a row "in use" (`IN_USE`) when a screen implements it.
- Accessibility: touch targets ≥ 44px, contrast as computed in design §2.6, color never the only
  signal, every gesture has a non-gesture alternative.
- Nothing is investment advice, and the UI says so kindly where it matters.

## How to add a feature

1. Find it in the roadmap and the design doc; confirm the stage is current.
2. Domain first: types and rules in `packages/core` with Vitest tests (money and dates especially).
3. Schema changes in `packages/db/src/schema.ts`, then `pnpm db:generate` for a new SQL migration
   (never edit an applied one); update the fictional seed (`packages/core/src/seed`).
4. Expose it: server action and UI in `apps/web` (strings in both locales), and, when relevant, an
   MCP tool in `apps/mcp` that calls the same core function.
5. A Playwright test for any main flow, on phone and desktop.
6. Docs: this file (commands, layout), roadmap status, an ADR if you made an architectural choice.
7. `pnpm check`, then commit.

## Security and privacy (this repository is public)

- Never commit secrets, `.env`, real financial data, database dumps, or screenshots with real data.
  Seed and example data are fictional.
- Never commit Tailscale hostnames or IPs: they live in `.env` and in the owner's private homelab
  repository. `pnpm secrets:scan` flags them.
- Services bind to `127.0.0.1` or the Docker network only. Remote access is `tailscale serve`;
  **never `tailscale funnel`**.
- Backups are encrypted (ADR 0014). Do not add a code path that writes unencrypted data off the
  machine.
- Dependency install scripts are denied by default (`allowBuilds` in `pnpm-workspace.yaml`). Allow
  one only when the package does not work without it, with the reason in a comment.

## Deployment

Production runs on the owner's Mac mini as a service of their homelab (`~/services`), with its own
compose project `pocketbook` (development uses `pocketbook-dev`). The Tailscale sidecar, boot order
and homelab dashboard entry live in the private homelab repository and follow its `AGENTS.md`. Details
arrive with stage 4 in `docs/operations.md`.

## Agents

- **Designer** ([`docs/agents/designer.md`](docs/agents/designer.md)): runs **at most twice in the
  whole project**. Round 1 is done (`docs/design.md`). Round 2 is reserved for the final review of
  screenshots (`docs/design-review.md`). Do not run it for anything else.
- Do not create any other subagent without asking the owner first.

## Never

- Store money as floating point, or format money anywhere but the presentation edge.
- Let the UI, the MCP server or a script write to the database without going through core.
- Hard-delete user data.
- Commit secrets, real data or tailnet names; use `tailscale funnel`.
- Animate width, height, position or blur; make an action wait for an animation.
- Write copy that scolds, shames or alarms.
- Skip `pnpm check`, or change architecture without updating the docs.
