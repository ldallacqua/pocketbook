# Design direction (round 1)

> Visual and interaction direction for the app. Source of truth for tokens, screens, flows, copy
> and motion. Written for engineers (human or AI): every value here is meant to be implemented
> as written. The product is called **Pocketbook**, but nothing below depends on the name: this
> document says "the app", and the UI never shows a wordmark (the name appears only in
> `<title>`, the PWA install label and Ajustes > Sobre).
>
> UI copy examples are pt-BR (the default locale); `en` follows the same rules (see §10).
> All money, names and dates in examples are fictional.

---

## 1. Personality and principles

### 1.1 The idea: a notebook that teaches and celebrates

Brazilian households have long kept a *caderninho*: a small notebook where every expense gets
written down by hand. The app is that notebook, made digital and made kind:

| Notebook cue | Where it shows up in the app |
|---|---|
| **Blue ballpoint ink** (*caneta azul*) | The one action color. Buttons, links, active tabs, the doodles. |
| **Highlighter** (*marca-texto*) | Glossary terms are "highlighted" with a soft yellow band. |
| **Worked sums** (*conta armada*: arithmetic set up vertically, operators in the margin, a rule above the result) | Every "how did we get this number?" panel. |
| **The teacher's stamp** (*carimbo*: "Muito bem!") | Rare celebration moments: first expense, a month in the plan, goal milestones, a lesson learned. |
| **Margin doodles** | Small single-line illustrations in empty states, onboarding and lessons, drawn in the same blue ink. |
| **Clean paper** | Quiet, cool-white surfaces; lots of space; nothing shouts. |

**Joyful, warm, playful, light.** Tracking and learning should feel like fun, never like being
judged. **Still calm and trustworthy:** humor lightens the delivery, never the numbers. Every
figure is exact, formatted, and can show its own math.

**"Calm and trustworthy, not a bank dashboard" means in practice:**

- One accent color per moment (ink blue); everything else is neutral ink on paper.
- Expenses are written in neutral ink with a minus sign. Never red. Red exists only for
  destructive actions, real errors and an overdue statement.
- No dense grids of identical KPI tiles, no tickers, no gradients, no 3D, no "balance in giant
  green". The home screen reads top to bottom like a notebook page, starting with a sentence.
- No streaks, no scores, no leaderboards, no countdown pressure. Celebrations mark real
  progress; nothing punishes a broken run.
- Every number can be explained (conta armada) and every jargon word can be defined (glossary).

### 1.2 What to take from the references, and what to leave

| Reference | Take | Leave |
|---|---|---|
| **Mobills** | Center "+" in the bottom bar; colored category icons; strong card-statement and installment model; fast entry. | Busy dashboard of colored cards; red expense amounts; pie-chart overload; upsell banners; badge noise. |
| **Organizze** | "Lançamentos" vocabulary; list grouped by day with day totals; plain statement views; simplicity. | Green/red bookkeeping look; little guidance; dated controls. |
| **YNAB** | Budget as a plan ("give every real a job"); neutral expense display; friendly educational tone; targets; celebrating progress. | Method jargon to learn before using; US-centric concepts (no installments, no statements with closing dates); long category lists up front. |

### 1.3 Design principles (use these to settle disagreements, in this order)

1. **The number is sacred; the delivery is light.** Exact cents, correct sign, correct locale,
   always explainable. Humor, color and motion may never blur, round away or delay a figure.
2. **Seconds, not minutes.** The repeat expense is the most important flow in the app. Nothing
   (animation, confirmation, lesson, celebration) may sit between the owner and "Anotar".
3. **Teach in the moment, with the owner's own numbers.** Jargon appears only with its glossary
   bubble; metrics come with their conta armada; examples use real balances when available.
4. **Celebrate, don't scold.** Progress gets a kind word and, rarely, a stamp. A setback gets
   information and a next step, in attention amber, never danger red.
5. **One accent per moment.** Ink blue for action; one highlight per region; delight is rare so
   it stays special.
6. **Show the path the money took.** FX is central: Deel → Husky → bank is always drawn as a
   pipeline with its costs visible.
7. **The assistant is a guest in the notebook.** Changes made through MCP are labeled, listed,
   reviewable and undoable. Nothing happens silently.

---

## 2. Color

### 2.1 Palette idea

| Name | Role | Light | Dark |
|---|---|---|---|
| **Papel** (paper) | Page background | `oklch(0.98 0.005 250)` `#f6f9fc` | `oklch(0.19 0.022 264)` `#0f141e` |
| **Tinta** (ink) | Text, expenses | `oklch(0.26 0.035 264)` `#1b2435` | `oklch(0.94 0.008 255)` `#e8ebf1` |
| **Caneta azul** (ballpoint blue) | Primary action, links, doodles | `oklch(0.49 0.2 264)` `#2253cf` | `oklch(0.74 0.13 264)` `#81a9fd` |
| **Marca-texto** (highlighter) | Glossary term band | `oklch(0.94 0.1 100)` `#faed9e` | `oklch(0.38 0.065 95)` `#4d4214` |
| **Goiaba** (guava pink) | Delight: stamps, celebration accents | `oklch(0.55 0.2 355)` `#c32777` | `oklch(0.78 0.14 350)` `#f990c4` |

Dark mode is "the notebook at night": deep blue-ink paper, not grey and not pure black.

### 2.2 Semantic colors

Text tokens are for text and icons; `*-surface` tokens are tinted backgrounds for chips, banners
and icon circles; `*-fill` is for bars and large graphics.

| Token | Meaning | Light | Dark | Always paired with |
|---|---|---|---|---|
| `--income` | Money in | `oklch(0.5 0.13 152)` | `oklch(0.79 0.14 152)` | "+" sign, `arrow-down-left` icon or "Entrou" label |
| `--income-surface` | | `oklch(0.955 0.04 152)` | `oklch(0.3 0.05 152)` | |
| `--expense` | Money out (neutral) | `var(--foreground)` | `var(--foreground)` | "−" sign (U+2212) or "Saiu" label |
| `--expense-surface` | | `var(--muted)` | `var(--muted)` | |
| `--transfer` | Between own accounts | `oklch(0.49 0.06 240)` | `oklch(0.78 0.05 240)` | `arrow-left-right` icon, no sign, "Transferência" label |
| `--transfer-surface` | | `oklch(0.955 0.012 240)` | `oklch(0.3 0.025 240)` | |
| `--fx` | Dollar and conversions | `oklch(0.5 0.085 200)` | `oklch(0.8 0.09 200)` | `circle-dollar-sign` icon, "US$" symbol |
| `--fx-surface` | | `oklch(0.955 0.03 200)` | `oklch(0.3 0.04 200)` | |
| `--positive` | Good outcome (under budget, goal reached, backup OK) | `var(--income)` | `var(--income)` | `circle-check` icon + text |
| `--attention` | Needs a look (near or over budget, statement above average, price increase, stale rate) | `oklch(0.52 0.11 65)` | `oklch(0.83 0.13 80)` | `triangle-alert` or `info` icon + text |
| `--attention-fill` | Over-budget bar segment | `oklch(0.62 0.13 68)` | `oklch(0.78 0.13 75)` | label "R$ 82,10 acima" |
| `--attention-surface` | | `oklch(0.965 0.035 85)` | `oklch(0.32 0.05 75)` | |
| `--danger` | Errors, overdue statement, failed backup | `oklch(0.53 0.2 27)` | `oklch(0.73 0.16 25)` | `circle-x` / `triangle-alert` icon + text |
| `--danger-surface` | | `oklch(0.965 0.013 25)` | `oklch(0.3 0.06 25)` | |
| `--info` | Neutral notes, sources, tips | `oklch(0.5 0.12 245)` | `oklch(0.78 0.1 245)` | `info` icon |
| `--info-surface` | | `oklch(0.96 0.02 245)` | `oklch(0.3 0.05 245)` | |
| `--delight` | Stamps and celebration accents only | `oklch(0.55 0.2 355)` | `oklch(0.78 0.14 350)` | stamp text |
| `--delight-surface` | | `oklch(0.965 0.02 350)` | `oklch(0.31 0.06 350)` | |

**Rules**

- Expenses are never red, never pink, never amber. They are ink with a minus sign.
- Over budget uses `--attention`, never `--danger`. `--danger` is reserved for things that cost
  money or data if ignored: overdue statement, failed save, failed backup, destructive actions.
- Color is never the only signal: every semantic color ships with a sign, icon or word.
- `--delight` never appears next to a number that is bad news.

### 2.3 Category palette (12 colors + neutral)

Each category has three tokens per theme: `--cat-N` (dot, legend swatch, single-category chart),
`--cat-N-surface` (icon circle background) and `--cat-N-fg` (icon on that circle). The icon chip
(`--cat-N-fg` on `--cat-N-surface`) is the main identity carrier and is always shown with the
category name.

The fixed slot order below is the categorical theme. It alternates lightness and jumps 150° in
hue between neighbors so adjacent slots never look alike.

| Slot | Name | Light `--cat-N` | Light surface | Light fg | Dark `--cat-N` | Dark surface | Dark fg | Default category (icon) |
|---|---|---|---|---|---|---|---|---|
| 0 | Neutro | `oklch(0.6 0.02 260)` | `oklch(0.95 0.006 260)` | `oklch(0.42 0.02 260)` | `oklch(0.6 0.02 260)` | `oklch(0.31 0.015 260)` | `oklch(0.86 0.015 260)` | Outros (`circle-dashed`), Impostos e tarifas (`landmark`) |
| 1 | Framboesa | `oklch(0.56 0.15 10)` | `oklch(0.95 0.025 10)` | `oklch(0.45 0.13 10)` | `oklch(0.5 0.15 14)` | `oklch(0.31 0.06 14)` | `oklch(0.86 0.075 14)` | Compras (`shopping-bag`), Cuidados pessoais (`scissors`) |
| 2 | Jade | `oklch(0.72 0.15 165)` | `oklch(0.95 0.045 165)` | `oklch(0.45 0.09 165)` | `oklch(0.665 0.14 164)` | `oklch(0.31 0.06 164)` | `oklch(0.86 0.1 164)` | Saúde (`heart-pulse`) |
| 3 | Uva | `oklch(0.55 0.15 315)` | `oklch(0.95 0.03 315)` | `oklch(0.45 0.13 315)` | `oklch(0.57 0.15 315)` | `oklch(0.31 0.06 315)` | `oklch(0.86 0.1 315)` | Assinaturas (`tv`) |
| 4 | Oliva | `oklch(0.69 0.145 105)` | `oklch(0.95 0.045 105)` | `oklch(0.45 0.095 105)` | `oklch(0.66 0.14 109)` | `oklch(0.31 0.06 109)` | `oklch(0.86 0.1 109)` | Contas da casa (`lightbulb`) |
| 5 | Azul | `oklch(0.54 0.145 249)` | `oklch(0.95 0.02 249)` | `oklch(0.45 0.12 249)` | `oklch(0.54 0.15 252)` | `oklch(0.31 0.06 252)` | `oklch(0.86 0.07 252)` | Moradia (`house`) |
| 6 | Tangerina | `oklch(0.73 0.15 48)` | `oklch(0.95 0.025 48)` | `oklch(0.45 0.12 48)` | `oklch(0.665 0.15 50)` | `oklch(0.31 0.06 50)` | `oklch(0.86 0.08 50)` | Restaurantes e delivery (`utensils`) |
| 7 | Petróleo | `oklch(0.58 0.1 190)` | `oklch(0.95 0.045 190)` | `oklch(0.45 0.075 190)` | `oklch(0.58 0.1 189)` | `oklch(0.31 0.05 189)` | `oklch(0.86 0.1 189)` | Viagem (`plane`) |
| 8 | Goiaba | `oklch(0.73 0.15 338)` | `oklch(0.95 0.03 338)` | `oklch(0.45 0.13 338)` | `oklch(0.65 0.15 339)` | `oklch(0.31 0.06 339)` | `oklch(0.86 0.1 339)` | Lazer (`ticket`) |
| 9 | Folha | `oklch(0.58 0.15 141)` | `oklch(0.95 0.045 141)` | `oklch(0.45 0.13 141)` | `oklch(0.56 0.15 135)` | `oklch(0.31 0.06 135)` | `oklch(0.86 0.1 135)` | Mercado (`shopping-basket`) |
| 10 | Lavanda | `oklch(0.68 0.15 281)` | `oklch(0.95 0.02 281)` | `oklch(0.45 0.13 281)` | `oklch(0.665 0.15 280)` | `oklch(0.31 0.06 280)` | `oklch(0.86 0.07 280)` | Educação (`graduation-cap`) |
| 11 | Caramelo | `oklch(0.53 0.11 70)` | `oklch(0.95 0.035 70)` | `oklch(0.45 0.095 70)` | `oklch(0.52 0.105 80)` | `oklch(0.31 0.06 80)` | `oklch(0.86 0.1 80)` | Pets (`paw-print`), Presentes e doações (`gift`) |
| 12 | Céu | `oklch(0.73 0.13 221)` | `oklch(0.95 0.03 221)` | `oklch(0.45 0.08 221)` | `oklch(0.665 0.12 221)` | `oklch(0.31 0.055 221)` | `oklch(0.86 0.095 221)` | Transporte (`bus`) |

Income categories do not use the category palette: they use `--income` on `--income-surface`
(Salário `briefcase`, Freelance `laptop`, Rendimentos `trending-up`, Reembolso `undo-2`,
Presente recebido `gift`). Transfers use `--transfer`, conversions use `--fx`.

**Validation** (computed with the OKLab ΔE×100 method, Machado 2009 CVD simulation):

| Check | Light | Dark | Verdict |
|---|---|---|---|
| Lightness band (light 0.43–0.77, dark 0.48–0.67) | all 12 in band | all 12 in band | pass |
| Chroma ≥ 0.10 | all | all | pass |
| Adjacent CVD separation (target ≥ 8) | worst 10.1 | worst 7.7 | light pass; dark in the 6–8 floor band, legal only with secondary encoding, which is always present (icon + name) |
| Adjacent normal-vision separation (≥ 15) | worst 28.0 | worst 25.0 | pass |
| All-pairs (any two categories) | fails | fails | expected for 12 colors, hence the rule below |
| `--cat-N-fg` on `--cat-N-surface` | 6.18–6.85:1 | 8.46–8.76:1 | pass (≥ 4.5) |
| `--cat-N` dot on card | 2.32–5.38:1 | 2.62–5.98:1 | six light dots and one dark dot are below 3:1, so a dot is never the only carrier; it always sits next to the category name |

**Rule:** charts never encode category by color alone. "Where the money goes" uses single-hue
bars with the icon chip and name at the start of each row (§11). New user categories pick a slot
in a picker that shows the icon chip, never a raw color.

### 2.4 Chart palette

Generic multi-series charts take `--chart-1..5` in this fixed order, never cycled. A sixth series
folds into "Outros" (`--chart-muted`). Single-series charts always use `--chart-1`.

| Token | Light | Dark | On card, light / dark |
|---|---|---|---|
| `--chart-1` (blue) | `oklch(0.6 0.17 268)` `#5577e5` | `oklch(0.53 0.17 260)` `#2966cc` | 4.07 / 3.14 |
| `--chart-2` (rust) | `oklch(0.48 0.125 49)` `#934307` | `oklch(0.67 0.17 47)` `#e66d24` | 6.89 / 5.34 |
| `--chart-3` (jade) | `oklch(0.63 0.125 167)` `#15a179` | `oklch(0.64 0.135 163)` `#12a574` | 3.28 / 5.41 |
| `--chart-4` (berry) | `oklch(0.53 0.17 340)` `#a8398a` | `oklch(0.56 0.17 342)` `#b34290` | 5.81 / 3.33 |
| `--chart-5` (mustard) | `oklch(0.63 0.13 78)` `#b47d06` | `oklch(0.53 0.11 79)` `#8d6300` | 3.57 / 3.18 |
| `--chart-muted` (reference lines, "Outros", projections) | `oklch(0.64 0.04 264)` `#808ca5` | `oklch(0.55 0.04 264)` `#66728a` | 3.38 / 3.53 |

Validation (all pairs, so any two can sit side by side): light worst CVD ΔE 10.8, worst
normal-vision ΔE 16.3; dark worst CVD ΔE 9.2, worst normal-vision ΔE 17.0. All marks ≥ 3:1 on
card in both themes. Pass.

Semantic charts override the generic order: "Entrou" series = `--chart-3`, "Saiu" series =
`--chart-1` (neutral blue, never red), over-budget segment = `--attention-fill`.

### 2.5 Delight: illustration, stamps and emoji

**Doodles** (spot illustrations)

- Style: single-line drawings, as if drawn with the ballpoint in the margin. Stroke 2px at a
  120×96 viewBox, `stroke-linecap: round`, `stroke-linejoin: round`, stroke `var(--primary)`.
  At most one flat fill per doodle, either `var(--term-highlight)` or `var(--delight-surface)`.
  No gradients, no shading, no faces with expressions of disappointment.
- Ship as inline SVG React components (`<Doodle name="..." />`) so they follow the theme.
- Size: 96–128px wide in empty states and onboarding; 64px in lesson headers; never inside list
  rows, charts or forms.
- At most one doodle per screen. Always `aria-hidden="true"`; the text beside it carries the
  meaning.
- Initial set (10): `caderno-aberto` (empty transactions), `cofrinho` (goals), `aviao-de-papel`
  (FX: the dollar's trip), `lampada` (lesson), `lupa` (no search results), `xicara` (all caught up),
  `broto` (first progress), `carimbo` (celebrations), `nuvem` (connection error), `cadeado` (login).

**Stamps** (`<Stamp>`): the teacher's "muito bem" for real milestones only.

- Circle, 88px (inline in toasts: 40px). Double ring: outer 2px, 2px gap, inner 1px, both
  `--delight`. Background `--delight-surface`. Text `--delight`, Fraunces 800, SOFT 100,
  13px/16px (toast size: icon only, `stamp` glyph). Rotated −8°.
- Text ≤ 14 characters, sentence case: "Primeira!", "Mês no plano", "Meta 50%", "Meta batida!",
  "Aprendido", "Câmbio anotado".
- Triggers (each fires once per event, never for spending): first expense ever; month closed within
  the total budget; a category kept within budget at month close (one stamp per month, listing
  them); goal at 25/50/75/100%; first FX conversion; each lesson finished.
- Stamps for finished lessons double as the record of what was already learned (Learn hub,
  "Aprendidos").

**Emoji policy**

- Fixed copy may use at most one emoji, only at the end of a celebratory sentence, from this
  allowlist: 🎉 🌱 ✨ 🙌 ☕ 📒. Wrap it in `<span aria-hidden="true">`.
- Never in errors, warnings, serious moments, buttons, labels, numbers, glossary definitions or
  lessons about debt.
- User-entered text and AI-written insights render emoji as typed.

### 2.6 Contrast ratios (WCAG 2.x, computed from the OKLCH values above)

Text needs ≥ 4.5:1 (body) or ≥ 3:1 (≥ 24px, or ≥ 18.66px bold). UI parts (input borders, focus
ring, meaningful graphics) need ≥ 3:1. `--border` is decorative (dividers, card edges) and exempt.

| Foreground | Background | Light | Dark | Use |
|---|---|---|---|---|
| foreground | background | 14.72 | 15.44 | body text |
| foreground | card | 15.55 | 14.29 | body text on cards |
| foreground | popover | 15.55 | 13.36 | bubbles, menus |
| foreground | muted | 13.61 | 12.85 | text on muted panels |
| foreground | secondary | 13.46 | 11.87 | |
| foreground | accent | 13.21 | 11.04 | hovered menu item |
| foreground | sidebar | 14.07 | 16.16 | desktop sidebar |
| muted-foreground | background | 5.64 | 7.69 | secondary text, placeholders |
| muted-foreground | card | 5.96 | 7.12 | |
| muted-foreground | popover | 5.96 | 6.66 | |
| muted-foreground | muted | 5.22 | 6.40 | |
| muted-foreground | accent | 5.07 | 5.50 | |
| muted-foreground | sidebar | 5.40 | 8.05 | inactive nav labels |
| primary (as text/link) | background | 6.20 | 7.92 | links, active tab |
| primary | card | 6.55 | 7.33 | |
| primary | accent | 5.57 | 5.67 | active nav item on its pill |
| primary | secondary | 5.67 | 6.10 | |
| primary | sidebar | 5.93 | 8.30 | |
| primary-foreground | primary | 6.26 | 7.81 | primary button |
| primary-foreground | primary-hover | 7.83 | 9.60 | hovered primary button |
| secondary-foreground | secondary | 10.82 | 11.52 | secondary button |
| accent-foreground | accent | 11.68 | 11.75 | |
| destructive-foreground | destructive | 5.45 | 6.36 | destructive button |
| destructive | card | 5.60 | 5.93 | destructive text |
| income | background | 5.36 | 10.05 | income amounts |
| income | card | 5.66 | 9.30 | |
| income | income-surface | 5.02 | 7.28 | income chip |
| transfer | card | 6.20 | 8.57 | |
| transfer | transfer-surface | 5.43 | 6.81 | |
| fx | card | 5.80 | 9.49 | |
| fx | fx-surface | 5.14 | 7.45 | |
| attention | card | 5.66 | 9.95 | |
| attention | attention-surface | 5.10 | 7.43 | banners |
| foreground | attention-surface | 14.01 | 10.67 | banner body |
| danger | card | 5.86 | 6.64 | |
| danger | danger-surface | 5.26 | 5.43 | |
| foreground | danger-surface | 13.96 | 11.69 | |
| info | card | 5.96 | 8.58 | |
| info | info-surface | 5.33 | 6.85 | |
| delight | card | 5.42 | 7.97 | stamp text on card |
| delight | background | 5.13 | 8.62 | |
| delight | delight-surface | 4.85 | 6.29 | stamp text on its fill |
| foreground | term-highlight | 13.09 | 8.35 | glossary term text on its band |
| cat-N-fg | cat-N-surface | 6.18–6.85 | 8.46–8.76 | category icons |
| cat-0-fg | cat-0-surface | 7.37 | 8.53 | neutral category icon |
| **UI parts** | | | | |
| input (border) | background | 3.17 | 3.81 | text field boundary |
| input | card | 3.35 | 3.52 | |
| ring | background | 4.79 | 7.92 | focus outline |
| ring | card | 5.06 | 7.33 | |
| term-underline | card | 4.72 | 8.52 | glossary dotted underline |
| term-underline | term-highlight | 3.97 | 4.98 | underline over band |
| attention-fill | muted (track) | 3.27 | 7.52 | over-budget bar |
| attention-fill | card | 3.74 | 8.36 | |
| primary (fill) | muted (track) | 5.73 | 6.60 | progress bars |
| income (fill) | muted (track) | 4.96 | 8.37 | goal bars |
| chart-1..5 | card | 3.28–6.89 | 3.14–5.41 | chart marks |
| chart-muted | card | 3.38 | 3.53 | reference lines |
| border | card | 1.33 | 1.29 | decorative only (exempt) |

---

## 3. Typography

### 3.1 Families

| Role | Family | License | Loading |
|---|---|---|---|
| UI, body, all numbers and money | **Source Sans 3** (variable, wght 200–900) | SIL OFL 1.1 | `next/font/google` `Source_Sans_3`, `subsets: ['latin']`, `variable: '--font-sans'`, `display: 'swap'` |
| Page titles, Learn reading text, glossary definitions, stamps, empty-state titles | **Fraunces** (variable: wght 100–900, opsz 9–144, SOFT 0–100, WONK 0–1) | SIL OFL 1.1 | `next/font/google` `Fraunces`, `axes: ['SOFT','WONK','opsz']`, `subsets: ['latin']`, `variable: '--font-display'`, `display: 'swap'` |
| MCP tokens and URLs only | system monospace (`ui-monospace, SFMono-Regular, Menlo, monospace`) | n/a | none |

`next/font/google` downloads at build time and serves the files from the app's own origin: no
runtime request to a font CDN. If the Mac mini must build offline, use `next/font/local` with the
same files (`@fontsource-variable/source-sans-3`, `@fontsource-variable/fraunces`).

**Why these two:** Source Sans 3 is a humanist sans (its shapes come from handwriting, which fits
the notebook) with true tabular lining figures, wide weights and excellent Portuguese diacritics.
Fraunces with the SOFT axis has rounded, slightly ink-spread serifs: warm and a little playful
for titles and learning content, without the cold high-contrast look of a bank.
Money never uses Fraunces.

Engineering check (add to `/dev/motion`'s typography strip): with `tabular-nums`, `1.111,11`
and `8.888,88` must render at identical widths in Source Sans 3.

### 3.2 Scale

Root font size 100% (16px); all sizes in rem so they follow browser zoom. Desktop column applies
at `lg` (≥ 1024px).

| Token | Family / settings | Phone size / line | Desktop size / line | Weight | Tracking | Use |
|---|---|---|---|---|---|---|
| `text-money-hero` | Sans, `tnum lnum` | 40/44 (2.5rem) | 48/52 | 600 | −0.015em | Net worth, account balance, statement total |
| `text-title-1` | Fraunces, SOFT 100, WONK 0, opsz auto | 28/34 | 34/40 | 600 | −0.01em | Page titles, month title on Home |
| `text-sentence` | Fraunces, SOFT 50, opsz auto (numbers inside use Sans 600 tnum) | 22/30 | 26/36 | 400 | 0 | Home month sentence |
| `text-title-2` | Sans | 20/26 | 22/28 | 600 | −0.005em | Section titles |
| `text-title-3` | Sans | 17/22 | 17/22 | 600 | 0 | Card titles, row primary line |
| `text-body` | Sans | 17/26 | 17/26 | 400 | 0 | Default text |
| `text-body-sm` | Sans | 15/22 | 15/22 | 400 | 0 | Row secondary line, helper text |
| `text-label` | Sans | 15/20 | 15/20 | 600 | 0 | Form labels, chips, small buttons |
| `text-button-lg` | Sans | 17/24 | 17/24 | 600 | 0 | Primary CTA (56px buttons) |
| `text-caption` | Sans | 13/18 | 13/18 | 400 | 0.005em | Meta, timestamps, sources |
| `text-nav` | Sans | 12/16 | n/a | 600 | 0.01em | Bottom-nav labels (the only 12px text besides chart axes) |
| `text-axis` | Sans, `tnum` | 12/16 | 12/16 | 400 | 0 | Chart axes |
| `text-money-row` | Sans, `tnum lnum` | 17/22 | 17/22 | 600 | 0 | Amounts in lists |
| `text-money-sm` | Sans, `tnum lnum` | 15/20 | 15/20 | 500 | 0 | Secondary amounts |
| `text-learn-title` | Fraunces, SOFT 100, WONK 1, opsz auto | 30/36 | 36/44 | 600 | −0.01em | Lesson and glossary term titles |
| `text-learn-body` | Fraunces, SOFT 50, WONK 0, opsz auto | 18/30 | 19/32 | 400 | 0 | Lesson, glossary and AI report body; max width 34em (~66ch) |
| `text-bubble` | Fraunces, SOFT 50, opsz auto | 16/24 | 16/24 | 400 | 0 | Glossary bubble definition |
| `text-stamp` | Fraunces, SOFT 100 | 13/16 | 13/16 | 800 | 0.02em | Stamp text |

Rules: sentence case everywhere (no all-caps labels); never below 12px; text never in
`--chart-*` or `--cat-*` colors (only in text tokens).

### 3.3 Money

Render money through one component, `<Money>`, built on `Intl.NumberFormat(locale, { style:
'currency', currency, signDisplay })` and `formatToParts`, so locale order and separators are
always right: `R$ 1.234,56` (pt-BR), `$1,234.56` (en), `US$ 2.140,00` (USD in pt-BR),
`R$1,234.56` (BRL in en).

| Part | List rows (`text-money-row`) | Hero (`text-money-hero`) |
|---|---|---|
| Numerals | `font-variant-numeric: tabular-nums lining-nums` always | same |
| Sign | Shown for income ("+") and expense ("−", U+2212, replacing the hyphen-minus from `Intl`); none for transfers and totals that carry a label | Shown only for deltas ("+R$ 1.240,18 desde 31/10") |
| Currency symbol | Same size, weight 400 (amount 600), same color | 0.5em, weight 500, `--muted-foreground`, baseline-aligned, 0.15em right margin |
| Integer and group separators | Same | Same |
| Decimal separator and cents | Same size | 0.6em, same weight and color, baseline-aligned (not superscript) |
| Color | expense `--foreground`, income `--income`, transfer `--transfer`, USD `--fx` (symbol only) | `--foreground` |

- Accessible name: wrap in `<data value="-45.90">` with `aria-label` from
  `Intl.NumberFormat(locale, { style: 'currency', currency, currencyDisplay: 'name' })`, prefixed
  with "menos" / "minus" for negatives (example: "menos 45,90 reais").
- Exact cents everywhere a figure is the answer. Compact forms ("R$ 48,2 mil", "$48.2K") are only
  for chart axes.
- Hero amounts shrink to fit their container: `font-size: min(2.5rem, 11cqi)` inside a
  `container-type: inline-size` wrapper. Never truncate a number with an ellipsis.
- Percentages: one decimal, locale separator ("30,4%"). Exchange rates: four decimals ("5,3412").

---

## 4. Theme tokens

### 4.1 shadcn token blocks (Tailwind v4, `app/globals.css`)

```css
:root {
  --radius: 0.75rem;

  --background: oklch(0.98 0.005 250);
  --foreground: oklch(0.26 0.035 264);
  --card: oklch(1 0 0);
  --card-foreground: oklch(0.26 0.035 264);
  --popover: oklch(1 0 0);
  --popover-foreground: oklch(0.26 0.035 264);
  --primary: oklch(0.49 0.2 264);
  --primary-foreground: oklch(0.985 0.004 250);
  --secondary: oklch(0.95 0.018 264);
  --secondary-foreground: oklch(0.33 0.11 264);
  --muted: oklch(0.955 0.007 255);
  --muted-foreground: oklch(0.5 0.025 262);
  --accent: oklch(0.945 0.025 264);
  --accent-foreground: oklch(0.3 0.09 264);
  --destructive: oklch(0.54 0.2 27);
  --border: oklch(0.905 0.009 258);
  --input: oklch(0.64 0.02 260);
  --ring: oklch(0.55 0.19 264);

  --chart-1: oklch(0.6 0.17 268);
  --chart-2: oklch(0.48 0.125 49);
  --chart-3: oklch(0.63 0.125 167);
  --chart-4: oklch(0.53 0.17 340);
  --chart-5: oklch(0.63 0.13 78);

  --sidebar: oklch(0.965 0.007 255);
  --sidebar-foreground: oklch(0.26 0.035 264);
  --sidebar-primary: oklch(0.49 0.2 264);
  --sidebar-primary-foreground: oklch(0.985 0.004 250);
  --sidebar-accent: oklch(0.945 0.025 264);
  --sidebar-accent-foreground: oklch(0.3 0.09 264);
  --sidebar-border: oklch(0.905 0.009 258);
  --sidebar-ring: oklch(0.55 0.19 264);
}

.dark {
  --background: oklch(0.19 0.022 264);
  --foreground: oklch(0.94 0.008 255);
  --card: oklch(0.225 0.025 264);
  --card-foreground: oklch(0.94 0.008 255);
  --popover: oklch(0.25 0.027 264);
  --popover-foreground: oklch(0.94 0.008 255);
  --primary: oklch(0.74 0.13 264);
  --primary-foreground: oklch(0.2 0.05 264);
  --secondary: oklch(0.29 0.035 264);
  --secondary-foreground: oklch(0.93 0.01 255);
  --muted: oklch(0.265 0.022 264);
  --muted-foreground: oklch(0.73 0.02 258);
  --accent: oklch(0.31 0.045 264);
  --accent-foreground: oklch(0.96 0.01 264);
  --destructive: oklch(0.7 0.17 25);
  --border: oklch(0.31 0.022 264);
  --input: oklch(0.55 0.025 262);
  --ring: oklch(0.74 0.13 264);

  --chart-1: oklch(0.53 0.17 260);
  --chart-2: oklch(0.67 0.17 47);
  --chart-3: oklch(0.64 0.135 163);
  --chart-4: oklch(0.56 0.17 342);
  --chart-5: oklch(0.53 0.11 79);

  --sidebar: oklch(0.165 0.02 264);
  --sidebar-foreground: oklch(0.94 0.008 255);
  --sidebar-primary: oklch(0.74 0.13 264);
  --sidebar-primary-foreground: oklch(0.2 0.05 264);
  --sidebar-accent: oklch(0.31 0.045 264);
  --sidebar-accent-foreground: oklch(0.96 0.01 264);
  --sidebar-border: oklch(0.31 0.022 264);
  --sidebar-ring: oklch(0.74 0.13 264);
}
```

shadcn overrides that these values depend on:

- Destructive button: use `bg-destructive text-destructive-foreground` (custom token below)
  instead of shadcn's `text-white` and its `dark:bg-destructive/60`.
- Inputs: border `border-input`, background `bg-card` (light) and `bg-muted` (dark). Remove
  `dark:bg-input/30`.
- Focus: replace `focus-visible:ring-[3px] ring-ring/50` with
  `outline-2 outline-offset-2 outline-ring` (opaque, and visible in forced-colors mode).

### 4.2 Custom tokens

```css
:root {
  --primary-hover: oklch(0.44 0.19 264);
  --destructive-foreground: oklch(0.99 0.003 250);

  --income: oklch(0.5 0.13 152);          --income-surface: oklch(0.955 0.04 152);
  --expense: var(--foreground);           --expense-surface: var(--muted);
  --transfer: oklch(0.49 0.06 240);       --transfer-surface: oklch(0.955 0.012 240);
  --fx: oklch(0.5 0.085 200);             --fx-surface: oklch(0.955 0.03 200);
  --positive: var(--income);              --positive-surface: var(--income-surface);
  --attention: oklch(0.52 0.11 65);       --attention-surface: oklch(0.965 0.035 85);
  --attention-fill: oklch(0.62 0.13 68);
  --danger: oklch(0.53 0.2 27);           --danger-surface: oklch(0.965 0.013 25);
  --info: oklch(0.5 0.12 245);            --info-surface: oklch(0.96 0.02 245);
  --delight: oklch(0.55 0.2 355);         --delight-surface: oklch(0.965 0.02 350);

  --term-highlight: oklch(0.94 0.1 100);  /* highlighter band */
  --term-underline: oklch(0.56 0.11 80);  /* dotted underline */
  --chart-muted: oklch(0.64 0.04 264);

  --cat-0: oklch(0.6 0.02 260);    --cat-0-surface: oklch(0.95 0.006 260);  --cat-0-fg: oklch(0.42 0.02 260);
  --cat-1: oklch(0.56 0.15 10);    --cat-1-surface: oklch(0.95 0.025 10);   --cat-1-fg: oklch(0.45 0.13 10);
  --cat-2: oklch(0.72 0.15 165);   --cat-2-surface: oklch(0.95 0.045 165);  --cat-2-fg: oklch(0.45 0.09 165);
  --cat-3: oklch(0.55 0.15 315);   --cat-3-surface: oklch(0.95 0.03 315);   --cat-3-fg: oklch(0.45 0.13 315);
  --cat-4: oklch(0.69 0.145 105);  --cat-4-surface: oklch(0.95 0.045 105);  --cat-4-fg: oklch(0.45 0.095 105);
  --cat-5: oklch(0.54 0.145 249);  --cat-5-surface: oklch(0.95 0.02 249);   --cat-5-fg: oklch(0.45 0.12 249);
  --cat-6: oklch(0.73 0.15 48);    --cat-6-surface: oklch(0.95 0.025 48);   --cat-6-fg: oklch(0.45 0.12 48);
  --cat-7: oklch(0.58 0.1 190);    --cat-7-surface: oklch(0.95 0.045 190);  --cat-7-fg: oklch(0.45 0.075 190);
  --cat-8: oklch(0.73 0.15 338);   --cat-8-surface: oklch(0.95 0.03 338);   --cat-8-fg: oklch(0.45 0.13 338);
  --cat-9: oklch(0.58 0.15 141);   --cat-9-surface: oklch(0.95 0.045 141);  --cat-9-fg: oklch(0.45 0.13 141);
  --cat-10: oklch(0.68 0.15 281);  --cat-10-surface: oklch(0.95 0.02 281);  --cat-10-fg: oklch(0.45 0.13 281);
  --cat-11: oklch(0.53 0.11 70);   --cat-11-surface: oklch(0.95 0.035 70);  --cat-11-fg: oklch(0.45 0.095 70);
  --cat-12: oklch(0.73 0.13 221);  --cat-12-surface: oklch(0.95 0.03 221);  --cat-12-fg: oklch(0.45 0.08 221);

  --overlay: oklch(0.26 0.035 264 / 0.32);

  --radius-chip: 9999px;
  --radius-bubble: 0.875rem;              /* 14px */
  --radius-sheet: 1.5rem;                 /* 24px, top corners only */

  --nav-height: 4rem;                     /* 64px + safe-area-inset-bottom */
  --header-height: 3.5rem;                /* 56px + safe-area-inset-top */
}

.dark {
  --primary-hover: oklch(0.8 0.11 264);
  --destructive-foreground: oklch(0.2 0.04 25);

  --income: oklch(0.79 0.14 152);         --income-surface: oklch(0.3 0.05 152);
  --transfer: oklch(0.78 0.05 240);       --transfer-surface: oklch(0.3 0.025 240);
  --fx: oklch(0.8 0.09 200);              --fx-surface: oklch(0.3 0.04 200);
  --attention: oklch(0.83 0.13 80);       --attention-surface: oklch(0.32 0.05 75);
  --attention-fill: oklch(0.78 0.13 75);
  --danger: oklch(0.73 0.16 25);          --danger-surface: oklch(0.3 0.06 25);
  --info: oklch(0.78 0.1 245);            --info-surface: oklch(0.3 0.05 245);
  --delight: oklch(0.78 0.14 350);        --delight-surface: oklch(0.31 0.06 350);

  --term-highlight: oklch(0.38 0.065 95);
  --term-underline: oklch(0.78 0.12 90);
  --chart-muted: oklch(0.55 0.04 264);

  --cat-0: oklch(0.6 0.02 260);    --cat-0-surface: oklch(0.31 0.015 260);  --cat-0-fg: oklch(0.86 0.015 260);
  --cat-1: oklch(0.5 0.15 14);     --cat-1-surface: oklch(0.31 0.06 14);    --cat-1-fg: oklch(0.86 0.075 14);
  --cat-2: oklch(0.665 0.14 164);  --cat-2-surface: oklch(0.31 0.06 164);   --cat-2-fg: oklch(0.86 0.1 164);
  --cat-3: oklch(0.57 0.15 315);   --cat-3-surface: oklch(0.31 0.06 315);   --cat-3-fg: oklch(0.86 0.1 315);
  --cat-4: oklch(0.66 0.14 109);   --cat-4-surface: oklch(0.31 0.06 109);   --cat-4-fg: oklch(0.86 0.1 109);
  --cat-5: oklch(0.54 0.15 252);   --cat-5-surface: oklch(0.31 0.06 252);   --cat-5-fg: oklch(0.86 0.07 252);
  --cat-6: oklch(0.665 0.15 50);   --cat-6-surface: oklch(0.31 0.06 50);    --cat-6-fg: oklch(0.86 0.08 50);
  --cat-7: oklch(0.58 0.1 189);    --cat-7-surface: oklch(0.31 0.05 189);   --cat-7-fg: oklch(0.86 0.1 189);
  --cat-8: oklch(0.65 0.15 339);   --cat-8-surface: oklch(0.31 0.06 339);   --cat-8-fg: oklch(0.86 0.1 339);
  --cat-9: oklch(0.56 0.15 135);   --cat-9-surface: oklch(0.31 0.06 135);   --cat-9-fg: oklch(0.86 0.1 135);
  --cat-10: oklch(0.665 0.15 280); --cat-10-surface: oklch(0.31 0.06 280);  --cat-10-fg: oklch(0.86 0.07 280);
  --cat-11: oklch(0.52 0.105 80);  --cat-11-surface: oklch(0.31 0.06 80);   --cat-11-fg: oklch(0.86 0.1 80);
  --cat-12: oklch(0.665 0.12 221); --cat-12-surface: oklch(0.31 0.055 221); --cat-12-fg: oklch(0.86 0.095 221);

  --overlay: oklch(0.1 0.02 264 / 0.6);
}
```

Expose every custom token to Tailwind in `@theme inline` (`--color-income: var(--income);`,
`--color-cat-5-surface: var(--cat-5-surface);`, `--radius-sheet: var(--radius-sheet);` and so on),
so components use classes like `text-income`, `bg-cat-5-surface`, `rounded-sheet`.

Theme switching: class `.dark` on `<html>` (next-themes, `attribute="class"`,
`defaultTheme="system"`). Also set `<meta name="theme-color">` twice with media queries:
`#f6f9fc` for light, `#0f141e` for dark; and `color-scheme: light` / `dark` on `:root` / `.dark`.

### 4.3 Radius

`--radius: 0.75rem` gives shadcn's derived `--radius-sm` 8px, `--radius-md` 10px,
`--radius-lg` 12px, `--radius-xl` 16px. Radius follows hierarchy, not one value for everything:

| Element | Radius |
|---|---|
| Cards and panels | `rounded-xl` (16px) |
| Buttons, inputs, selects, keypad keys | `rounded-lg` (12px) |
| Inner boxes (bubble example box, conta armada rows on hover) | `rounded-md` (10px) |
| Badges | `rounded-sm` (8px) |
| Chips, segmented controls, bottom-nav active pill | `rounded-chip` (full) |
| Glossary bubble | `rounded-bubble` (14px) |
| Bottom sheet | `rounded-t-sheet` (24px top corners) |
| Category icon chip, "+" button, stamps | full circle |

### 4.4 Spacing (4px base, Tailwind default scale)

| Name | Value | Use |
|---|---|---|
| `gutter` | 16px phone, 24px `md`, 32px `lg` | Page side padding (plus safe-area insets in landscape) |
| `section-gap` | 32px phone, 40px desktop | Between Home sections |
| `card-pad` | 16px phone, 24px desktop | Card padding |
| `stack` | 12px | Between elements inside a card |
| `row` | 12px vertical, 16px horizontal | List rows (row height 64px for two lines) |
| `inline` | 8px | Icon to text, chip to chip |

### 4.5 Elevation and borders

| Level | Use | Light | Dark |
|---|---|---|---|
| e0 | Page | flat | flat |
| e1 | Cards | 1px `--border` + `0 1px 2px oklch(0.26 0.035 264 / 0.05)` | 1px `--border`, no shadow (surface `--card` is lighter than page) |
| e2 | Popovers, glossary bubble, menus | 1px `--border` + `0 4px 16px oklch(0.26 0.035 264 / 0.10), 0 1px 3px oklch(0.26 0.035 264 / 0.06)` | `--popover` surface + 1px `--border` + `0 8px 24px oklch(0 0 0 / 0.5)` |
| e3 | Sheets, dialogs | `0 -8px 32px oklch(0.26 0.035 264 / 0.14)` | `0 -8px 40px oklch(0 0 0 / 0.6)` |
| Backdrop | Behind e3 | `--overlay` | `--overlay` |

Borders: 1px `--border` for dividers (decorative); 1px `--input` for form fields; 2px `--primary`
for selected cards and selected chips without fill; focus outline 2px `--ring` with 2px offset.

Z-order: sticky headers 10, bottom nav 40, popover/bubble 50, sheet 60, dialog 70, toast 80.

---

## 5. Layout and navigation

### 5.1 Information architecture

Route segments are English; labels are localized.

| Area | Route | Phone access | Desktop sidebar |
|---|---|---|---|
| Início / Home | `/` | Tab 1 | Início |
| Lançamentos / Transactions | `/transactions`, `/transactions/[id]` | Tab 2 | Lançamentos |
| Anotar / Quick add | sheet, `?add=expense` | Center "+" | "Anotar" button at top of sidebar (shortcut N) |
| Contas e cartões / Accounts | `/accounts`, `/accounts/[id]`, `/cards/[id]?statement=2026-11` | Home, "Seu patrimônio" section | Contas |
| Câmbio / FX | `/fx`, `/fx/new`, `/fx/[id]` | Home, "Câmbio" section; Deel account; "+" sheet type "Câmbio" | Câmbio |
| Plano / Plan | `/plan` (segments: `budget`, `goals`, `recurring`), `/plan/goals/[id]` | Tab 4 | Plano |
| Aprender / Learn | `/learn`, `/learn/glossary`, `/learn/glossary/[slug]`, `/learn/simulators/[slug]`, `/learn/lessons/[slug]` | Tab 5 | Aprender |
| Descobertas / Insights and reports | `/insights`, `/insights/reports/[id]` | Home, "Descobertas" section | Descobertas |
| Atividade / Activity | `/activity` | Home header icon (`history`, with count badge) | Atividade (with count badge) |
| Ajustes / Settings | `/settings/[section]` | Home header icon (`settings`) | Ajustes (bottom of sidebar) |
| Onboarding | `/welcome` | first run | first run |
| Login | `/login` | | |
| Motion lab | `/dev/motion` | Ajustes > Sobre | Ajustes > Sobre |

The three tabs besides Home map onto the product goals: record (Lançamentos), plan (Plano),
learn (Aprender). Accounts, cards and FX are "where the money is", which Home shows first.

### 5.2 Bottom navigation (phone, < 768px)

```
┌──────────────────────────────────────┐
│  ⌂        ▤        ( + )      ▥    ▢  │
│ Início  Lançam.           Plano Aprender
└──────────────────────────────────────┘
   + env(safe-area-inset-bottom)
```

- Height `--nav-height` (64px) + `env(safe-area-inset-bottom)`; background `--background` at
  92% opacity with a 1px `--border` top edge (no blur: blur is banned).
- Five equal slots (78px each at 390px). Icons 24px lucide: `house`, `receipt-text`, `plus`,
  `notebook-tabs`, `book-open`. Labels `text-nav`: "Início", "Lançamentos", "Plano", "Aprender";
  the "+" has no visible label, `aria-label="Anotar despesa"`.
- Inactive: icon and label `--muted-foreground`. Active: icon and label `--primary`, with a
  56×32px `--accent` pill behind the icon (moves between tabs, motion M9).
- "+": 56px circle, `--primary` fill, `--primary-foreground` 28px `plus` icon, sitting inside the
  bar (not floating above it). Tap: opens the quick-add sheet as "Despesa". Long-press (450ms):
  opens a small menu above it with "Despesa", "Receita", "Transferência", "Câmbio".
- Hidden while a sheet is open and while the on-screen keyboard is up. Never hidden on scroll.
- Tapping the active tab scrolls its page to top.

### 5.3 Desktop layout (≥ 1024px; reference 1440×900)

```
┌──────────────┬──────────────────────────────────────────────────────────────────┐
│ ▣            │  Page header: title-1 left, page actions right (56px)            │
│ [+ Anotar  N]│                                                                  │
│              │  Content: max-width 1120px, centered, 12-col grid, 24px gutters  │
│ ⌂ Início     │                                                                  │
│ ▤ Lançamentos│                                                                  │
│ ▢ Contas     │                                                                  │
│ $ Câmbio     │                                                                  │
│ ▥ Plano      │                                                                  │
│ ▢ Aprender   │                                                                  │
│ ──────────── │                                                                  │
│ ✦ Descobertas│                                                                  │
│ ⟲ Atividade 3│                                                                  │
│              │                                                                  │
│ ⚙ Ajustes    │                                                                  │
└──────────────┴──────────────────────────────────────────────────────────────────┘
   248px            1192px (1120 content + 36px each side)
```

- shadcn `Sidebar` (variant `sidebar`, collapsible `icon`): 248px expanded, 64px collapsed;
  state remembered in a cookie. Items 40px tall, icon 20px, `text-label`. Active item
  `--sidebar-accent` background, `--primary` icon and text.
- The app mark (a doodle notebook in a rounded square, no letters) sits at the top, 32px.
- List and detail pages use a split view: list `1fr`, detail panel 440px on the right (§6).
- Keyboard: `N` quick add, `/` search, `G` then `H/T/P/L` to jump to Home, Lançamentos, Plano,
  Aprender, `Esc` closes the top layer. Shortcuts are listed in Ajustes > Atalhos and shown in
  tooltips.

### 5.4 Breakpoints

| Name | Min width | Navigation | Gutter | Notes |
|---|---|---|---|---|
| base | 0 | Bottom nav | 16px | Designed at 390px; must work at 360px |
| `sm` | 640px | Bottom nav | 16px | Large phones in landscape |
| `md` | 768px | Navigation rail (72px, icons + 12px labels), no bottom nav | 24px | Tablets; "+" becomes the first rail item |
| `lg` | 1024px | Sidebar, expanded by default | 32px | Split views turn on |
| `xl` | 1280px | Sidebar | 32px | Home uses the 12-column composition |
| `2xl` | 1536px | Sidebar | 32px | Content stays at 1120px max |

### 5.5 Safe areas (standalone PWA)

- `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`.
- `<meta name="apple-mobile-web-app-capable" content="yes">` and
  `<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">`: content draws
  under the status bar, so every top bar adds `padding-top: env(safe-area-inset-top)` and paints
  `--background` behind it.
- Bottom nav, sheets and toasts add `env(safe-area-inset-bottom)`; a sheet's last control sits at
  least 16px above the home indicator.
- Landscape: `padding-inline: max(var(--gutter), env(safe-area-inset-left/right))`.
- Sheets max height: `calc(100dvh - env(safe-area-inset-top) - 8px)`.
- Manifest: `display: "standalone"`, `orientation: "any"`, `background_color` and `theme_color`
  `#f6f9fc`; icons 192, 512 and 512 maskable (the app mark on `--primary`).

### 5.6 Touch targets

- Minimum 44×44px for anything tappable; 48px preferred for primary row actions.
- Primary CTA buttons 56px tall; standard buttons 44px (`h-11`) on touch, 36px on `pointer: fine`.
- Chips 44px tall on touch (36px visual height plus 4px transparent padding top and bottom),
  32px on desktop.
- Keypad keys at least 64×52px with 8px gaps.
- Icon buttons `size-11` (44px) on touch with a 20–24px icon.
- Glossary terms extend their hit area vertically to 44px with a transparent pseudo-element
  (§8).
- At least 8px between adjacent targets.

---

## 6. Key screens

Shared patterns (apply to every screen unless stated):

- **Loading:** skeletons shaped like the final layout, shown only if data takes more than 150ms
  (data is local, usually instant). Skeleton pulse is an opacity loop 0.6 ↔ 1, 1.2s; static under
  reduced motion. No spinners, except inside a button after 300ms.
- **Error:** inline `Alert` (danger surface) at the place where data is missing, with what
  happened and a "Tentar de novo" button. A full-page error only when the whole route fails,
  with the `nuvem` doodle.
- **Empty:** `<EmptyState doodle title body action>`: doodle 112px, title in Fraunces
  `text-title-2` size, body `text-body` `--muted-foreground`, one primary action. Copy in §10.
- **Source badge:** anything created or changed through MCP shows a small badge "Assistente"
  (`bot` icon 14px, `text-caption`, `--muted-foreground` on `--muted`, `rounded-sm`), linking to
  its Activity entry.
- **Transaction row** (`<TransactionRow>`), used everywhere:

```
┌──────────────────────────────────────────────┐
│ (◍) Padaria do Bairro             −R$ 18,40   │  title-3 / money-row
│     Mercado    ▭ Cartão Jabuti   2/3  [Assist.]│  body-sm muted; installment badge; source badge
└──────────────────────────────────────────────┘
 40px icon chip, 12px gap, 64px row, 16px side padding
```

The secondary line separates category, payment method (14px icon + account name), installment
("2/3") and badges with 12px gaps, not with dots.

### 6.1 Login (`/login`)

- **Purpose:** a fast, calm way back in for the single user.
- **Hierarchy:** doodle `cadeado` → title "Que bom te ver" (Fraunces) → password field →
  "Entrar" → "Manter conectado neste aparelho" (checked by default, 30 days).

```
390                                   1440
┌──────────────────────────┐          ┌───────────────────────────────────────────┐
│                          │          │                                           │
│        (cadeado)         │          │              ┌──────────────────┐         │
│     Que bom te ver       │          │              │    (cadeado)     │         │
│                          │          │              │  Que bom te ver  │         │
│ Senha                    │          │              │  Senha [_______] │         │
│ [••••••••••     👁]      │          │              │  [   Entrar    ] │         │
│ ☑ Manter conectado       │          │              │  ☑ Manter conect.│         │
│                          │          │              └──────────────────┘         │
│ [        Entrar        ] │          │           card 400px, centered            │
└──────────────────────────┘          └───────────────────────────────────────────┘
```

- **Components:** `Card` (desktop only), `Label`, `Input type=password` with show/hide icon
  button, `Checkbox`, `Button` 56px. A hidden `username` input (`autocomplete="username"`) so
  password managers work; password `autocomplete="current-password"`; paste allowed.
- **States:** wrong password: inline `--danger` text under the field "Senha incorreta. Tente de
  novo." (no humor); 5 failures: "Muitas tentativas. Tente de novo em 30 segundos." with a
  live countdown; server unreachable: Alert with the Tailscale hint (§10). No delight, no motion
  beyond focus.

### 6.2 Home (`/`)

- **Purpose:** in ten seconds, know how the month is going and where the money is; every number
  one tap from its explanation.
- **Hierarchy:**
  1. Header: month title (Fraunces `text-title-1`, a button opening a month picker) + Atividade
     and Ajustes icon buttons.
  2. **Month sentence** (hero): "Em novembro entrou **R$ 27.400,00**, saiu **R$ 9.812,40** e
     sobraram **R$ 17.587,60**. Você guardou 64% do que entrou." Each bold amount is a button
     opening its conta armada. Negative month: "Em novembro saiu R$ 1.200,00 a mais do que entrou.
     Mês de fatura grande costuma ser assim; veja de onde veio."
  3. AI-change banner (only when there are unreviewed MCP changes): info surface, "Seu assistente
     fez 23 alterações hoje" + "Revisar".
  4. **Seu patrimônio:** `Metric` with `text-money-hero` (NumberFlow), delta since the previous
     month end, then up to 4 account rows (name, balance; the Deel row shows USD plus "≈ R$" at
     PTAX) and "Ver contas e cartões".
  5. **Descoberta ou lição** (one card, the highest priority): an insight or a context lesson.
  6. **Para onde foi:** top 5 categories as single-hue bars + "Outras" (§11).
  7. **Plano do mês:** the 3 budget categories closest to their limit (BudgetBar) + "Ver plano".
  8. **Faturas:** one row per credit card: current statement total, "fecha em 5 dias" or "vence em
     3 dias".
  9. **Câmbio:** last conversion (USD → BRL, effective rate) and the year's FX cost.
  10. **Metas:** top 2 goals with progress.
  11. **Últimos lançamentos:** 5 rows + "Ver todos".

```
390                                          1440
┌──────────────────────────────┐   ┌────────┬─────────────────────────────────────────────────────┐
│ Novembro ▾            ⟲³  ⚙  │   │sidebar │ Novembro ▾                       [‹ ›]  ⟲³   [+ Anotar]│
│                              │   │        │ Em novembro entrou R$ 27.400,00, saiu R$ 9.812,40  │
│ Em novembro entrou           │   │        │ e sobraram R$ 17.587,60. Você guardou 64% do que   │
│ R$ 27.400,00, saiu           │   │        │ entrou.                              (cols 1–9)    │
│ R$ 9.812,40 e sobraram       │   │        ├───────────────────────────┬─────────────────────────┤
│ R$ 17.587,60. Você guardou   │   │        │ Seu patrimônio  ⊞         │ Descoberta / lição      │
│ 64% do que entrou.           │   │        │ R$ 48.212,37              │ (insight card)          │
│                              │   │        │ +R$ 1.240,18 desde 31/10  │                         │
│ ┌ Seu assistente fez 23 ───┐ │   │        │ accounts (4 rows)         │      (cols 8–12)        │
│ │ alterações hoje  Revisar │ │   │        │        (cols 1–7)         │                         │
│ └──────────────────────────┘ │   │        ├───────────────────────────┼─────────────────────────┤
│ Seu patrimônio  ⊞            │   │        │ Para onde foi             │ Plano do mês            │
│ R$ 48.212,37                 │   │        │ bars, top 5 + Outras      │ 3 BudgetBars            │
│ +R$ 1.240,18 desde 31/10     │   │        │        (cols 1–7)         │      (cols 8–12)        │
│ Conta Ipê        R$ 31.240,10│   │        ├───────────────────────────┴─────────────────────────┤
│ Deel  US$ 2.140,00           │   │        │ Mês a mês: [Entrou e saiu | Patrimônio] 12 months  │
│       ≈ R$ 11.432,07         │   │        │                         (cols 1–12)                │
│ Ver contas e cartões         │   │        ├──────────────────┬─────────────────┬───────────────┤
│                              │   │        │ Faturas          │ Câmbio          │ Metas         │
│ [Descoberta card]            │   │        │ (cols 1–4)       │ (cols 5–8)      │ (cols 9–12)   │
│                              │   │        ├──────────────────┴─────────────────┴───────────────┤
│ Para onde foi                │   │        │ Últimos lançamentos (table, 8 rows)  (cols 1–12)   │
│ (◍) Moradia ▇▇▇▇▇▇▇ 3.200,00 │   │        └─────────────────────────────────────────────────────┘
│ (◍) Mercado ▇▇▇▇   1.840,22  │
│ ...                          │
│ Plano do mês ...             │
│ Faturas ...                  │
│ Câmbio ...                   │
│ Metas ...                    │
│ Últimos lançamentos ...      │
├──────────────────────────────┤
│ bottom nav                   │
└──────────────────────────────┘
```

- Sections are separated by `section-gap` and a title row (`text-title-2` + "Ver tudo" link),
  not boxed into identical cards. Only the patrimônio block and the descoberta card use `Card`
  on phone; desktop puts each grid cell on `--card`.
- The month-over-month chart is desktop-only on Home; on phone it lives in Lançamentos >
  "Resumo".
- **Components:** `Button` (ghost, icon), `Card`, `Metric` (custom), `NumberFlow`, `Badge`,
  `Alert`, shadcn `Chart` (Recharts), `BudgetBar`, `TransactionRow`, `Popover` + `Calendar` (month
  picker, month granularity).
- **States:** empty (no data yet): the sentence becomes "Novembro ainda está em branco." plus the
  `caderno-aberto` doodle and "Anotar a primeira despesa"; other sections show one-line hints
  instead of empty charts. Loading: skeleton sentence (3 lines) + section skeletons. Error per
  section, never the whole page.

### 6.3 Transactions list (`/transactions`)

- **Purpose:** review and find any entry; fix categories fast.
- **Hierarchy:** title + month switcher → search + filter chips → month totals strip ("Entrou",
  "Saiu", "Sobrou") → list grouped by day, newest first. Day headers are sticky: "Hoje", "Ontem",
  "sex., 27 de nov." on the left, the day's net total on the right (`text-money-sm`).
- A second segment "Resumo" holds the month-over-month chart on phone.

```
390                                   1440 (split view)
┌──────────────────────────────┐      ┌────────┬───────────────────────────────┬──────────────────┐
│ Lançamentos     ‹ nov ›      │      │sidebar │ Lançamentos  ‹ nov ›  [/ Buscar]│ Detail panel     │
│ [Lista | Resumo]             │      │        │ chips: Tipo Conta Categoria …  │ 440px            │
│ [🔍 Buscar             ]     │      │        │ Entrou  Saiu  Sobrou           │ (§6.4)           │
│ (Tipo)(Conta)(Categoria)(…)  │      │        │ ───────────────────────────────│                  │
│ Entrou 27.400 Saiu 9.812 ... │      │        │ Data  Descrição  Categoria  Conta  Valor          │
│ Hoje               −R$ 64,30 │      │        │ 30/11 Padaria …  Mercado   Ipê   −18,40           │
│ (◍) Padaria       −R$ 18,40  │      │        │ ...  (Table, 48px rows, row click → panel)        │
│ (◍) iFood         −R$ 45,90  │      │        │                                │                  │
│ Ontem             +R$ 4,10   │      │        │                                │                  │
│ ...                          │      │        └────────────────────────────────┴──────────────────┘
└──────────────────────────────┘
```

- Swipe left on a row reveals "Editar" (secondary) and "Excluir" (destructive), 72px each;
  full swipe deletes with an undo toast (motion M5). Long-press opens the same actions in a
  menu. Desktop: row hover shows a "…" `DropdownMenu`; right-click opens `ContextMenu`.
- Bulk categorize: long-press enters selection mode (checkboxes), bottom action bar "Mudar
  categoria", "Excluir".
- "A classificar" (uncategorized) entries get a filter chip with a count when any exist.
- **Components:** `Tabs` (Lista/Resumo), `Input` (search), `ToggleGroup`/`Popover` filters,
  `TransactionRow`, `Table` (desktop), `DropdownMenu`, `ContextMenu`, `Sonner`.
- **States:** empty month / no data / filtered empty / search empty (copy §10). Loading: 8 row
  skeletons under 2 day headers. Error: inline alert above the list.

### 6.4 Transaction detail (`/transactions/[id]`)

- **Purpose:** see and edit everything about one entry; reach its statement and installments.
- **Phone:** the tapped row expands into a full-screen layer (intercepting route over the list,
  shared element, motion M3); direct visits render a normal page. **Desktop:** the right panel
  of the split view.
- **Hierarchy:** amount (`text-money-hero` with sign) → description → category chip (tap to
  change) → date → account and payment method → installments ("Parcela 2 de 3, fatura de
  janeiro" + a mini list of all installments with statement month and status) → notes → source
  ("Anotado por você em 30/11 às 14:02" or the Assistente badge with link) → actions.

```
390
┌──────────────────────────────┐
│ ‹ Voltar                 …   │
│ (◍)                          │
│ −R$ 1.200,00                 │
│ Fone de ouvido               │
│ Categoria   (◍) Compras    › │
│ Data        12/11/2026     › │
│ Pagamento   ▭ Cartão Jabuti  │
│ Parcelas    3x de R$ 400,00  │
│   1/3 nov  paga              │
│   2/3 dez  fatura aberta     │
│   3/3 jan  futura            │
│ Nota        —                │
│ Anotado por você, 12/11 9:40 │
│ [ Editar ]  [ Duplicar ]     │
│ Excluir lançamento           │
└──────────────────────────────┘
```

- Edit happens in place (fields become inputs; "Salvar alterações" / "Cancelar").
- Deleting an installment purchase asks: "Excluir as 3 parcelas?" with options "Todas" and
  "Só as futuras".
- **Components:** `Button`, `Badge`, `Separator`, `Popover` + `Calendar`, `Command` (category
  picker), `AlertDialog` (delete installments).
- **States:** not found ("Esse lançamento não existe mais. Pode ter sido desfeito na
  Atividade." + link); loading skeleton; save error inline.

### 6.5 Quick-add expense sheet

The most important screen. Opens from "+", `N`, the long-press menu, or `?add=expense`.

```
390 (sheet at full height; keypad and button pinned, middle scrolls on short phones)
┌──────────────────────────────┐
│             ───              │ grabber 36×5, 20px zone
│ [Despesa|Receita|Transf.|Câmbio]  segmented, 40px
│                              │
│         −R$ 45,90            │ amount, 44px tnum, caret blinks
│  (◍) Restaurantes e delivery │ summary line: category + method
│                              │
│ Recentes                     │
│ (iFood)(Café R$ 7,50)(Uber)… │ chips, horizontal scroll
│ Categorias                   │
│ [(◍)Restaur.][(◍)Mercado][(◍)Transp.][(◍)Lazer][Todas]  tiles 64×64, scroll
│ Pagamento                    │
│ (Pix)(Débito)(Cartão Jabuti)(Boleto)(Dinheiro)          chips
│ Parcelas (only for a card)   │
│ (À vista)(2x)(3x)(6x)(10x)(12x)(Outro)                  chips
│ 3x de R$ 400,00, 1ª na fatura de dezembro (fecha 05/12) │
│ [Hoje ▾]  [Descrição (opcional)        ]                │
│ ┌────────┬────────┬────────┐ │
│ │   1    │   2    │   3    │ │ keypad 52px rows
│ │   4    │   5    │   6    │ │
│ │   7    │   8    │   9    │ │
│ │   00   │   0    │   ⌫    │ │
│ └────────┴────────┴────────┘ │
│ [+ Outra] [ Anotar despesa ] │ 56px; primary flexes
└──────────────────────────────┘
```

**Defaults**

| Field | Default |
|---|---|
| Type | Despesa (the "+" long-press menu or the segment picks another type) |
| Amount | `R$ 0,00`, focused, custom keypad visible |
| Date | Today (America/Sao_Paulo). Pill "Hoje"; tap opens `Calendar` with "Ontem" shortcut |
| Category | Empty. Saving without one files it under "A classificar" (no error) |
| Payment method | The last method used; when a category is chosen, that category's last method |
| Account | Main checking for Pix/débito/boleto; the card itself for crédito; "Carteira" for dinheiro |
| Installments | À vista; row only visible when a credit card is selected |
| Description | Empty; optional |

**Amount entry (phone):** cents-first, like Pix apps. Digits shift in from the right: `4` →
0,04; `5` → 0,45; `9` → 4,59; `0` → 45,90. The `00` key multiplies by 100 (`4`,`5`,`00` → 45,00).
`⌫` removes the last digit; long-press `⌫` clears. Max R$ 9.999.999,99. Every key press updates
the display in the same frame, with no animation. Hardware keyboards type the same way (digits,
Backspace, Enter saves).

**Amount entry (desktop and tablet with a keyboard):** a real `Input` (`inputmode="decimal"`)
with natural entry: `45,9` or `45.9` → 45,90; `45` → 45,00. The keypad is hidden on
`pointer: fine`.

**Keyboard:** the system keyboard appears only when the description field is tapped; the keypad
collapses while it is up and returns when the amount is tapped. Enter in the description saves.

**Recents (the fast path):** up to 8 chips built from the last 60 days, ranked by frequency ×
recency, de-duplicated by (description, category, method). A chip shows the description (or the
category name) with the category icon; it also shows an amount when the same amount was used in
at least 2 of the last 3 uses ("Café R$ 7,50"). Tapping a chip fills description, category,
payment method and account, and fills the amount only if it is still 0,00 and the chip has one.

**Categories:** the 7 most used in the last 60 days, then "Todas" (opens a `Command` list with
search, grouped, with "Nova categoria" at the end).

**Installments:** chips À vista, 2x, 3x, 6x, 10x, 12x, Outro (stepper 2–24). The amount label
becomes "Valor total"; a link "Informar o valor da parcela" switches the field to the per-installment
amount. Preview line under the chips: "3x de R$ 400,00, 1ª parcela na fatura de dezembro (fecha
05/12)". Cents rounding goes to the last installment (R$ 100,00 in 3x → 33,33 + 33,33 + 33,34)
and the preview shows it when it happens.

**Save:** "Anotar despesa" (`Enter`, or ⌘/Ctrl+Enter on desktop). Never disabled: tapping it with
R$ 0,00 shows an inline message under the amount ("Com R$ 0,00 não dá para anotar. Nem o
cafezinho sai de graça.") and keeps the sheet open.
"+ Outra" saves and resets amount, description and installments, keeping date and method.

**Confirmation:** the sheet starts closing on the same frame as the tap; the write is optimistic.
A toast appears above the bottom nav: check icon + "Anotado! −R$ 45,90 em Restaurantes e
delivery" + "Desfazer" (6 s, paused while focused or touched). When a budget exists for the
category, a second line: "Restaurantes e delivery: sobram R$ 154,10 em novembro". The new row
slides into any visible list (motion M2, M6). First expense ever: the toast carries the
"Primeira!" stamp. On failure: the row stays with a "Não salvo" badge and the toast says what
happened with "Tentar de novo".

**Desktop:** the same content in a `Dialog`, 520px wide, top at 12vh, no keypad, no grabber.
Category tiles become a 2-row grid; Tab order: type → amount → recents → category → method →
installments → date → description → Anotar.

**Other types in the same sheet:** Receita (income categories, account), Transferência (from →
to account; no category), Câmbio (opens the conversion form, §6.10). The button label follows
the type: "Anotar receita", "Anotar transferência".

**States:** opening is instant even before recents load (chips area keeps its height and shows
3 chip skeletons); offline: the save fails gracefully with the "Não salvo" state and "Tentar de
novo" (an offline queue is post-MVP, see §14).

### 6.6 Accounts list (`/accounts`)

- **Purpose:** every place money lives, with totals.
- **Hierarchy:** "Seu patrimônio" total (`Metric`, NumberFlow) → groups: "Contas" (checking),
  "Guardado" (savings and investments), "Cartões de crédito", "Dólar" (Deel) → each group with
  subtotal → "Nova conta".
- **Row:** institution monogram (first letter in a 40px circle, `--muted`; no bank logos), name,
  balance. Card rows: "Fatura atual R$ 3.412,90" and "fecha 05/12" instead of a balance; card
  limit used as a thin bar under the row. Deel row: "US$ 2.140,00" with "≈ R$ 11.432,07 pela
  PTAX de 28/11" under it.
- **390:** single column of grouped lists. **1440:** two columns: groups list (cols 1–7), and a
  "Como está dividido" panel (cols 8–12) with a single-hue bar per group and the net worth
  conta armada entry.
- **Components:** `Card`, `Metric`, `Progress` (custom, scaleX), `Button`, `Dialog`/sheet "Nova
  conta" (type, name, current balance; for cards: limit, closing day, due day).
- **States:** empty (first run is handled by onboarding; afterwards: "Nenhuma conta por aqui.
  Comece pela conta onde o salário cai."), loading skeleton rows, error inline.

### 6.7 Account detail (`/accounts/[id]`)

- **Hierarchy:** name + type → balance (`text-money-hero`) → 90-day balance line (desktop only,
  `--chart-1`) → actions: "Anotar", "Transferir", "Ajustar saldo" → transactions of this account
  (same list as §6.3, filtered).
- **Deel (USD) variant:** balance in US$ with BRL estimate and PTAX date; actions "Converter
  para reais" (opens §6.10 prefilled) and "Anotar recebimento"; a "Conversões" segment listing
  this account's conversions.
- "Ajustar saldo" opens a sheet: "Saldo real hoje" input; the difference becomes an adjustment
  entry ("Ajuste de saldo", category Neutro) with an explanation line.
- **390:** stacked. **1440:** header row with balance left, actions right; list below with the
  detail panel on the right.
- **States:** no transactions: "Nada anotado nesta conta ainda."; loading; error.

### 6.8 Credit card and statement (`/cards/[id]?statement=YYYY-MM`)

- **Purpose:** know what the statement will be, when it closes, when it is due, and what is
  already committed for the next months.
- **Hierarchy:**
  1. Card name, limit bar ("R$ 4.210,00 de R$ 12.000,00 usados").
  2. Statement tabs, scrollable: "out", "nov", "dez (aberta)", "jan", … Each tab shows its status
     dot and label: Paga (`--positive`), Fechada (`--info`), Aberta (`--primary`), Futura
     (`--muted-foreground`), Vencida (`--danger`).
  3. Selected statement: total (`text-money-hero`, conta armada entry), "Fecha em 05/12" and "Vence
     em 12/12", status, primary action "Pagar fatura" (closed or overdue) or "Ver previsão"
     (open: projection based on recurring and installments, shown as "Previsto até o
     fechamento: R$ 3.900,00").
  4. Purchases in the statement (TransactionRows with "2/3" badges), grouped by day.
  5. **Parcelas futuras:** vertical bars for the next 12 months (`--chart-1`), each month's
     committed amount labeled on the tallest bar and on tap; under it, the list of active
     installment plans ("Fone de ouvido, 2 de 3, R$ 400,00/mês, termina em jan").
- **Overdue:** a `--danger-surface` alert at the top: "A fatura de novembro venceu ontem
  (R$ 3.412,90). Pagando hoje, juros e multa ficam menores." + "Registrar pagamento". Glossary
  terms marked: "fatura", "rotativo", "CET".

```
390                                    1440
┌──────────────────────────────┐       ┌────────┬──────────────────────────────┬─────────────────┐
│ ‹ Cartão Jabuti          …   │       │sidebar │ Cartão Jabuti   limit bar     │ Parcelas futuras│
│ ▇▇▇▇▇░░░░░ 4.210 de 12.000   │       │        │ (out)(nov)(dez●)(jan)(fev)    │ 12-month bars   │
│ (out)(nov)(dez ●)(jan)(fev)  │       │        │ R$ 3.412,90  ⊞                │                 │
│ R$ 3.412,90  ⊞               │       │        │ Fecha 05/12  Vence 12/12      │ Active plans    │
│ Fecha 05/12   Vence 12/12    │       │        │ [Pagar fatura]                │ list            │
│ [      Pagar fatura      ]   │       │        │ purchases list (table)        │                 │
│ Compras                      │       │        │        (cols 1–8)             │  (cols 9–12)    │
│ ...                          │       │        └───────────────────────────────┴─────────────────┘
│ Parcelas futuras             │
│ ▂ ▅ ▃ ▂ ▁ ▁ ...              │
└──────────────────────────────┘
```

- **Components:** `Tabs` (scrollable `TabsList`), `Progress` (custom), `Button`, `Chart` (bar),
  `TransactionRow`, `Alert`, pay sheet (§7.4).
- **States:** future statement with nothing: "Nada nesta fatura ainda. Ótimo lugar para ela
  ficar."; no installments: "Nenhuma parcela pela frente."; loading; error.

### 6.9 FX conversions list (`/fx`)

- **Purpose:** see every Deel → Husky → bank trip and what it cost.
- **Hierarchy:** year summary sentence: "Em 2026 você converteu US$ 48.000,00 em R$ 252.300,00.
  Tarifas, spread e IOF custaram R$ 4.210,00 (1,7%)." (each amount opens its conta armada) →
  "Anotar conversão" button → monthly cost bars (single series `--chart-1`) → list of
  conversions.
- **Row:** date; "US$ 5.000,00 → R$ 26.108,40" (USD symbol in `--fx`); effective rate "5,2217";
  cost chip "2,2%" (`--muted` surface; `--attention-surface` with `triangle-alert` when above the
  year's average by more than 0.5 percentage point).
- **390:** stacked. **1440:** summary + chart in cols 1–12, then a `Table` (Data, Enviado,
  Recebido, Taxa efetiva, PTAX, Custo, %) with the X-ray in the right panel.
- **States:** empty (copy §10, `aviao-de-papel` doodle); loading; PTAX fetch failure shows the
  rows with "PTAX pendente" and a retry.

### 6.10 New conversion (`/fx/new`, or the "Câmbio" type in the quick-add sheet)

- **Purpose:** record one conversion in under 15 seconds, with the X-ray building live.
- **Layout:** a vertical pipeline of three stages joined by a line with the `aviao-de-papel`
  doodle at the top (sequence, so the stages are numbered):

```
390                                      1440
┌──────────────────────────────┐         ┌──────────────────────────────┬──────────────────────┐
│ Anotar conversão         ✕   │         │ Anotar conversão             │ Raio-X ao vivo        │
│ ① Deel                       │         │ ① Deel  ② Husky  ③ Banco      │ (sticky, cols 8–12)   │
│  Saiu da Deel   US$ 5.000,00 │         │  (form, cols 1–7)             │ Taxa efetiva 5,2217   │
│  Tarifa Deel    US$ 0,00     │         │                               │ PTAX compra 5,3412    │
│ │                            │         │                               │ Custo R$ 597,60 (2,2%)│
│ ② Husky                      │         │                               │ stacked cost bar      │
│  Cotação Husky  5,2810 (opc.)│         │                               │ conta armada          │
│  Tarifa Husky   R$ 0,00      │         │                               │                       │
│  IOF            R$ 99,21     │         │                               │                       │
│ │                            │         │                               │                       │
│ ③ Banco                      │         │                               │                       │
│  Chegou         R$ 26.108,40 │         │                               │                       │
│  Conta          Conta Ipê  › │         │                               │                       │
│  Data           Hoje       › │         │                               │                       │
│ ┌ Raio-X (sticky) ──────────┐│         │ [ Anotar conversão ]          │                       │
│ │ Taxa efetiva 5,2217       ││         └──────────────────────────────┴──────────────────────┘
│ │ PTAX 5,3412  Custo 2,2%   ││
│ └───────────────────────────┘│
│ [   Anotar conversão   ]     │
└──────────────────────────────┘
```

- **Required:** USD sent and BRL received. Everything else is optional; fee fields are prefilled
  with the previous conversion's values, labeled "como da última vez".
- **IOF:** suggested as 0,38% of the BRL value when empty, labeled "sugerido"; editable.
- **PTAX:** fetched for the date from the Banco Central; shows "PTAX compra de 28/11: 5,3412
  (Banco Central)". Before publication (~13h) the previous business day is used, labeled
  "provisória", and updated automatically.
- **Computed live:** effective rate = BRL received ÷ USD sent; value at PTAX = USD sent ×
  PTAX; total cost = value at PTAX − BRL received; cost % = total cost ÷ value at PTAX. If fees are
  filled, the split is Tarifa Deel, Tarifa Husky, Spread (the remainder), IOF.
- Amount fields use the same keypad on phone (one shared keypad pinned at the bottom, attached
  to the focused field).
- **Components:** `Form`, `Input`, `Label`, custom `AmountField`, `Select` (account),
  `Popover` + `Calendar`, `Chart` (stacked bar), `ContaArmada`.
- **States:** validation: "Informe quanto saiu da Deel e quanto chegou no banco." Error saving:
  inline. First conversion ever: "Câmbio anotado" stamp + the spread/IOF lesson offered.

### 6.11 FX X-ray (`/fx/[id]`)

- **Purpose:** show where the money went in one conversion, and the year so far.
- **Hierarchy:**
  1. Sentence: "Você mandou US$ 5.000,00 e chegaram R$ 26.108,40."
  2. Three metrics in a row: "Taxa efetiva 5,2217", "PTAX compra 5,3412", "Custo R$ 597,60
     (2,2%)" (each with conta armada).
  3. "Para onde foram os R$ 597,60": one horizontal 100% stacked bar, 4 segments in fixed order
     (Spread `--chart-1`, Tarifa Husky `--chart-2`, Tarifa Deel `--chart-3`, IOF `--chart-4`), 2px
     gaps, with a labeled legend list below (name, amount, %). When fees are unknown, a single
     segment "Custo total" and the hint "Detalhe as tarifas para ver a divisão".
  4. Path diagram: Deel (US$) → Husky (conversão) → Banco (R$), amounts under each stop.
  5. Comparison: "Na média de 2026, cada conversão custou 1,9%." with a dot plot of cost % per
     conversion this year (current one highlighted with a 2px ring).
  6. Learn links: glossary terms marked in the text (PTAX, spread, IOF, VET), plus "Lição: para
     onde vão os centavos do seu dólar".
- **390:** stacked. **1440:** sentence + metrics across; stacked bar and path (cols 1–7); comparison
  and learn links (cols 8–12).
- **States:** PTAX pending ("O custo aparece quando a PTAX do dia sair."); loading; error.

### 6.12 Monthly budget (`/plan` > Orçamento)

- **Purpose:** a simple plan per category, and how the month is tracking against it.
- **Hierarchy:**
  1. Segmented control: Orçamento | Metas | Recorrentes (shared by §6.12–6.14).
  2. Month switcher.
  3. Summary sentence: "Do plano de R$ 6.500,00, você usou R$ 4.120,00. Sobram R$ 2.380,00 para
     12 dias, cerca de R$ 198,00 por dia."
  4. Category rows (`BudgetBar`): icon chip, name, "R$ 520,00 de R$ 800,00", bar with a pace
     marker (thin 2px vertical tick at the share of the month elapsed). Over budget: the bar
     fills to 100% in `--primary` and the excess shows as an `--attention-fill` segment past a
     2px gap, with `triangle-alert` and "R$ 82,10 acima" in `--attention`.
  5. "Fora do plano": spending in categories with no budget.
  6. Actions: "Editar plano" (inline number inputs per row), "Copiar do mês anterior", "Sugerir
     com base em 3 meses".
- **Ordering:** over budget first, then by % used descending.
- **390:** stacked rows. **1440:** rows in cols 1–8; right column (cols 9–12): the whole plan as
  one BudgetBar (total plan vs used), "Fora do plano" and the "how to budget" lesson card when
  relevant.
- **Month closed within plan:** on first visit in the next month, a celebration card with the
  "Mês no plano" stamp (§10 copy) and "Mandar a folga para uma meta".
- **Components:** `ToggleGroup` (segments), `BudgetBar` (custom, scaleX), `Input`, `Button`,
  `Card`, `Stamp`.
- **States:** empty (copy §10, two actions); loading; error.

### 6.13 Goals (`/plan` > Metas, `/plan/goals/[id]`)

- **Purpose:** save toward things, see the date it happens.
- **List row:** goal name with a doodle-free icon (user-picked lucide icon), "R$ 6.200,00 de
  R$ 15.000,00", progress bar (`--income` fill), milestone ticks at 25/50/75%, and "Nesse ritmo:
  agosto de 2027" or "Para chegar em dez/2027: R$ 734,00 por mês".
- **Detail:** big progress, contributions list, projection chart (line of saved amount over time
  in `--chart-1`, dashed `--chart-muted` projection to the target date, target as a horizontal
  reference line), actions "Guardar dinheiro" (records a transfer into the goal's account or a
  virtual allocation, see open question 8), "Editar", "Simular com juros" (opens the compound
  interest simulator prefilled).
- **Emergency fund goal** (special type): measured in months, "Cobre 3,4 meses das suas
  despesas" (conta armada: saved ÷ average monthly spending of the last 6 months).
- **390:** list. **1440:** list (cols 1–7) + selected goal detail (cols 8–12).
- **States:** empty (`cofrinho`, copy §10); loading; error. Milestones trigger stamps (M11).

### 6.14 Recurring and subscriptions (`/plan` > Recorrentes)

- **Purpose:** know the fixed monthly load and catch price changes.
- **Hierarchy:** totals sentence: "Seus recorrentes somam R$ 3.840,00 por mês. Só as assinaturas
  dão R$ 186,70 por mês, R$ 2.240,40 por ano." → groups "Contas fixas" and "Assinaturas" → rows:
  name, next date ("dia 15"), amount, method; price change badge "+R$ 5,00 desde junho"
  (`--attention`); paused rows at 60% opacity with "Pausada".
- **Row actions:** "Anotar agora" (creates this month's entry), "Pausar", "Parar de acompanhar",
  "Editar". Recurring entries due today appear on Home as a one-tap "Anotar R$ 120,00 de
  Internet?" card.
- **1440:** table with columns Nome, Próxima, Valor, Forma, Variação; right panel for edit.
- **Components:** `Table`, `Badge`, `DropdownMenu`, `Switch` (auto-anotar), sheet for
  create/edit (name, amount, day, category, method, "Assinatura" toggle).
- **States:** empty (copy §10); loading; error.

### 6.15 Learn hub (`/learn`)

- **Purpose:** the teaching layer in one place, inviting rather than homework-like.
- **Hierarchy:**
  1. "Continue de onde parou" (the current or suggested lesson card, with time "2 min").
  2. **Lições:** list of short lessons; finished ones show the "Aprendido" stamp (40px) and
     stay re-readable.
  3. **Simuladores:** five tiles (Juros compostos; À vista ou parcelado; Rotativo do cartão;
     Reserva de emergência; Poupança, CDB ou Tesouro Selic), each with a one-line promise ("Quanto
     o tempo faz pelo seu dinheiro").
  4. **Glossário:** search field + 6 most-opened terms + "Ver todos (A–Z)".
  5. **Raio-X do câmbio:** link card to `/fx` with the year's cost.
  6. Footer disclaimer, once (§10).
- **390:** sections stacked. **1440:** cols 1–8: continue card, lessons list; cols 9–12:
  simulators and glossary search.
- **States:** all lessons done: "Você leu todas as lições por enquanto. Novas aparecem quando
  o seu dinheiro der motivo." with `xicara`.

**Glossary list (`/learn/glossary`):** search (`Command`-style filter), A–Z grouped list with
sticky letter headers; each row: term, one-line definition (`--muted-foreground`), and a small
"com seus números" chip when a personalized example exists. Desktop: list (cols 1–5) + term page
(cols 6–12). Empty search: copy §10.

**Glossary term page (`/learn/glossary/[slug]`):**

```
390
┌──────────────────────────────┐
│ ‹ Glossário                  │
│ CDI                          │  text-learn-title
│ Certificado de Depósito      │  caption, muted
│ Interbancário                │
│                              │
│ A taxa que os bancos usam    │  text-learn-body (Fraunces)
│ para emprestar dinheiro entre│
│ si por um dia. ...           │
│ ┌ Com seus números ────────┐ │  muted surface box, sans
│ │ Sua reserva de R$ 12.400 │ │
│ │ a 100% do CDI rende cerca│ │
│ │ de R$ 112 por mês. ⊞     │ │  conta armada entry
│ └──────────────────────────┘ │
│ Onde aparece no app          │  links: Simulador, Metas
│ Termos relacionados          │  chips: Selic, CDB, IPCA
│ Fonte: Banco Central, 29/11  │  caption
│ Educação, não recomendação.  │  (investment terms only)
└──────────────────────────────┘
```

**Simulators (`/learn/simulators/[slug]`):** inputs (paired `Slider` + `Input` with units) on
top or left; a result sentence in Fraunces ("Pagando à vista você fica com R$ 87,40 a mais,
considerando o CDI de 29/11"); a chart (single series or two clearly labeled series, never dual
axis); the conta armada; "Usar meus números" `Switch` that prefills from data (and says which:
"Usando a sua fatura de novembro"); rates with date and source; disclaimer footer. 1440: inputs
(cols 1–4), result + chart + conta armada (cols 5–12).

**Lessons (`/learn/lessons/[slug]`):** 3–5 short sections on one scrolling page (no carousel):
title, a 64px doodle, short paragraphs in `text-learn-body`, one conta armada with the owner's
numbers, one "Na prática" tip, and "Entendi" (stamp "Aprendido", marks it learned). Lesson cards
elsewhere offer "Ler (2 min)", "Agora não" (snooze 3 days) and "Já sei" (marks learned without
reading). Only one context lesson is offered at a time across the app; it never interrupts a
flow (appears on the next visit to the related screen or on Home).

### 6.16 Insights and AI reports (`/insights`)

- **Purpose:** the discoveries feed (rule-based and AI) and longer AI reports.
- **Hierarchy:** segments "Descobertas" | "Relatórios".
  - **Descobertas:** cards, newest first. Each: icon (category chip or semantic icon), one
    sentence with real numbers, a "Como chegamos?" link (conta armada), one action ("Ver
    lançamentos", "Ajustar plano"), dismiss (`x`, "Dispensar"). AI-written cards carry the
    "Assistente" badge and the client name from the MCP token label ("via Claude no Mac").
  - **Relatórios:** list rows (title, date, author label, period covered) → report page:
    header with author, date, data range and a fixed note "Escrito pelo seu assistente. É uma
    análise para pensar junto, não uma recomendação de investimento."; body Markdown rendered in
    `text-learn-body`, tables in Sans with tabular numbers; glossary terms auto-marked.
- **1440:** feed (cols 1–7) and selected card detail or report preview (cols 8–12); report page
  centered at 720px reading width.
- **States:** empty feed (copy §10); no reports: "Nenhum relatório ainda. Quando o seu assistente
  escrever um, ele aparece aqui."; loading; error.

### 6.17 Activity log with undo (`/activity`)

- **Purpose:** see and reverse anything the assistant changed (and, for 30 days, your own
  deletions, so a toast is never the only way back).
- **Hierarchy:** filter chips "Assistente" (default), "Você", "Tudo" → batches grouped by day.
  Batch header: client label ("Claude no Mac"), time, summary ("Criou 23 lançamentos"), optional
  note sent by the AI ("Extrato da Conta Ipê, novembro"), and "Desfazer tudo". Expanded: one row
  per change: created (normal row), edited (field diffs "Categoria: Mercado → Restaurantes"),
  deleted (row in `--muted-foreground` with line-through on the description only, not on the
  amount). Each row has "Desfazer".
- After undo: the row or batch shows "Desfeito às 14:10" and "Refazer".
- Unreviewed batches show a 6px `--primary` dot; opening the page marks them reviewed and clears
  the badge.

```
390
┌──────────────────────────────┐
│ Atividade                    │
│ (Assistente)(Você)(Tudo)     │
│ Hoje                         │
│ ┌──────────────────────────┐ │
│ │ ● Claude no Mac   14:02  │ │
│ │ Criou 23 lançamentos     │ │
│ │ "Extrato da Conta Ipê"   │ │
│ │ [Ver itens ▾] [Desfazer tudo]│
│ └──────────────────────────┘ │
└──────────────────────────────┘
```

- **1440:** batches (cols 1–7), selected batch items with diffs (cols 8–12).
- **Components:** `Card`, `Collapsible` (opacity-only reveal, no height animation), `Badge`,
  `Button`, `AlertDialog`, `Sonner`.
- **States:** empty (copy §10); loading; undo conflict: "Este lançamento mudou depois que o
  assistente mexeu. Desfazer mesmo assim?" (AlertDialog); undo failure inline.

### 6.18 Settings (`/settings/[section]`)

- **Phone:** grouped list → section pages. **1440:** left section list (240px) + section content
  (max 720px).
- **Sections:**

| Section | Content | Components |
|---|---|---|
| Aparência | Tema: Sistema / Claro / Escuro; Movimento: Seguir o sistema / Reduzir sempre | `ToggleGroup` |
| Idioma | Português (Brasil) / English (formats follow the language) | `RadioGroup` |
| Categorias | List with icon chips; edit name, icon (lucide picker), color slot (chips, not raw colors), archive; "Nova categoria" | `Command`, `Dialog` |
| Contas e cartões | Manage accounts, card closing and due days | list + sheet |
| Pagamento padrão | Default method and account | `Select` |
| Assistente (MCP) | Tokens list: name, created, last used; "Criar token" (name → token shown once in monospace with "Copiar" and "Guarde agora: depois não dá para ver de novo."), server URL with "Copiar"; "Revogar" (AlertDialog: "Revogar 'Claude no Mac'? O assistente perde o acesso na hora.") | `Table`/list, `Dialog`, `AlertDialog`, `Button` |
| Backup | Status card: "Último backup: hoje, 03:00" with `circle-check` `--positive`; next run; retention; last restore test date; link "Como restaurar" (docs). Failure: `--danger-surface` alert with cause and date of last good backup | `Card`, `Alert` |
| Lições | "Recomeçar lições" (clears learned state, keeps stamps history) | `AlertDialog` |
| Segurança | Change password; active sessions with "Sair deste aparelho" | `Form` |
| Atalhos | Keyboard shortcuts (desktop) | list |
| Sobre | Version, the full "not investment advice" text, open-source licenses, "Laboratório de movimento" (`/dev/motion`) | links |

- **States:** backup status unknown ("Ainda não houve backup. O primeiro roda hoje às 03:00.");
  token list empty ("Nenhum token. Crie um para conectar o seu assistente.").

### 6.19 First-run onboarding (`/welcome`)

Sequential steps, so they are numbered: "Passo 2 de 6" + a thin progress bar. "Voltar" and
"Pular" (optional steps) in the top bar. One idea per screen, doodle at top, primary button at
the bottom (56px).

| Step | Content | Required |
|---|---|---|
| 1. Boas-vindas | Doodle `caderno-aberto`; "Seu caderninho de dinheiro, que ensina enquanto você anota."; language and theme preselected from the device, changeable | yes |
| 2. Senha | Only if none exists: create password (+ confirm), strength hint | if needed |
| 3. Contas | Templates to tap: Conta corrente, Poupança/investimento, Cartão de crédito, Dólar na Deel; each asks name + current balance (cents-first keypad) | at least 1 |
| 4. Cartões | For each card: closing day and due day (two number steppers), limit (optional) | if a card exists |
| 5. Categorias | Default list with switches; "Dá para mudar depois em Ajustes." | no |
| 6. No celular | Only when not in standalone mode on a phone: install steps for iOS Safari (Compartilhar → Adicionar à Tela de Início), with the share icon drawn inline | no |
| Fim | Stamp "Caderninho aberto!"; "Anotar a primeira despesa" (opens quick add) and "Explorar primeiro" | |

- **1440:** a centered 560px column; steps slide horizontally (M10).
- **States:** saving errors inline per step; the flow resumes at the last unfinished step.

---

## 7. Flows

Tap counts exclude typing digits unless stated. Timing assumes a warm app (already open or in
the app switcher). Cold start target: Home interactive in under 1.5 s on the phone over
Tailscale, with "+" usable before data finishes loading.

### 7.1 Repeat expense (target: under 5 s)

**Same amount as usual (coffee):**

| # | Action | Taps |
|---|---|---|
| 1 | Tap "+" | 1 |
| 2 | Tap recent chip "Café R$ 7,50" (fills amount, category, method) | 1 |
| 3 | Tap "Anotar despesa" | 1 |
| | **Total** | **3 taps, about 2 s** |

**New amount, known place (delivery R$ 45,90):**

| # | Action | Taps |
|---|---|---|
| 1 | Tap "+" (keypad ready, amount focused) | 1 |
| 2 | Type 4 5 9 0 | 4 |
| 3 | Tap recent chip "iFood" | 1 |
| 4 | Tap "Anotar despesa" | 1 |
| | **Total** | **7 taps, about 4 s** |

**New expense, new place:** "+" (1), digits, category tile (1), method chip if different (0–1),
optional description, "Anotar" (1): 3–4 taps plus digits, about 6 s.

Confirmation: toast with "Desfazer" (6 s); budget line if a budget exists; nothing to dismiss.

### 7.2 Card purchase in installments (R$ 1.200,00 in 3x)

| # | Action | Taps |
|---|---|---|
| 1 | Tap "+" | 1 |
| 2 | Type 1 2 0 0 00 | 5 |
| 3 | Tap category tile "Compras" | 1 |
| 4 | Tap payment chip "Cartão Jabuti" (installment row appears) | 1 |
| 5 | Tap "3x" (preview: "3x de R$ 400,00, 1ª na fatura de dezembro") | 1 |
| 6 | Tap "Anotar despesa" | 1 |
| | **Total** | **10 taps, about 7 s** |

Result: 3 installments are created in the right statements (closing day decides the first
statement). First installment purchase ever: the CET lesson is offered on the next Home visit,
not in the toast.

### 7.3 Recording an FX conversion

From Home's Câmbio section ("Anotar conversão") or "+" long-press → "Câmbio":

| # | Action | Taps |
|---|---|---|
| 1 | Open the form | 1–2 |
| 2 | USD sent: type 5 0 0 0 00 | 5 |
| 3 | Tap "Chegou no banco" field | 1 |
| 4 | BRL received: type 2 6 1 0 8 4 0 | 7 |
| 5 | (Fees prefilled from last time; edit only if different) | 0 |
| 6 | Tap "Anotar conversão" | 1 |
| | **Total** | **3–4 taps + 12 digits, about 12 s** |

Result: a conversion record (USD out of the Deel account, BRL into the bank account, cost
entries by component) and the X-ray. Toast: "Câmbio anotado. Custo desta viagem: R$ 597,60
(2,2%)." + "Ver raio-X".

### 7.4 Paying a card statement

From Home's Faturas row "Cartão Jabuti, vence em 3 dias":

| # | Action | Taps |
|---|---|---|
| 1 | Tap the card row (opens the card on the closed statement) | 1 |
| 2 | Tap "Pagar fatura" (sheet: amount chips "Total R$ 3.412,90" (selected), "Mínimo R$ 512,00", "Outro valor"; from "Conta Ipê"; date today) | 1 |
| 3 | Tap "Registrar pagamento" | 1 |
| | **Total** | **3 taps** |

If "Mínimo" or a partial amount is chosen, an inline `--attention-surface` note appears before
the button (no extra step): "O que faltar vai para o rotativo, que tem juros entre os mais altos do
mercado. Se puder, pague o total." + "Simular rotativo". The payment is a transfer from checking
to the card; the statement status becomes "Paga" (or "Paga em parte"). Toast: "Pagamento
registrado. Fatura de novembro paga." Payments never trigger stamps.

### 7.5 Undoing an AI change

From Home's banner "Seu assistente fez 23 alterações hoje":

| # | Action | Taps |
|---|---|---|
| 1 | Tap "Revisar" (Activity opens with the batch expanded) | 1 |
| 2 | Tap "Desfazer tudo" | 1 |
| 3 | Confirm in AlertDialog "Desfazer 23 alterações? Tudo volta a ser como antes. Dá para refazer depois." → "Desfazer" | 1 |
| | **Total** | **3 taps** |

Single item: tap "Desfazer" on its row (1 tap, no dialog; toast "Desfeito." + "Refazer"). Undo
of a creation soft-deletes; undo of an edit restores previous values; undo of a deletion
restores. Conflicts ask first (§6.17).

---

## 8. Glossary component

`<GlossaryTerm slug="cdi">CDI</GlossaryTerm>` inside any text; `<GlossaryBubble>` is the
popover; one `<GlossaryProvider>` at the app root keeps a single bubble open at a time.

### 8.1 Marked term in text

```
... rende 100% do  CDI  ao ano ...
                  ▔▔▔▔▔      ← highlighter band (lower 55% of the x-height area)
                  ┈┈┈┈┈      ← dotted underline
```

- Element: `<button type="button" class="term">` rendered inline (inherits font, size, weight
  and color; no padding, no background of its own).
- Highlighter band: `::before`, absolutely positioned, `inset: 0.45em -0.12em 0.02em -0.12em`,
  `background: var(--term-highlight)`, `border-radius: 0.25em`, `z-index: -1`, opacity 0.75; hover
  and open state: opacity 1 (CSS transition `opacity var(--duration-fast)`).
- Underline: `text-decoration: underline dotted var(--term-underline)`, thickness 1.5px,
  `text-underline-offset: 0.22em`.
- `white-space: nowrap` (terms are 1–3 words and never wrap, so the band stays one piece).
- Hit area: `::after` transparent, `inset: -10px -2px` (≥ 44px tall on 17px text).
- `cursor: help` on `pointer: fine`.
- Forced colors: band hidden (`forced-color-adjust: auto`), underline kept as `CanvasText`.
- Marking rule: only the **first occurrence per screen section** of a term is marked; later
  repeats are plain text. Never mark terms inside buttons, labels, chart axes or amounts.
- Terms in another language inside pt-BR text (spread, cashback) get `lang="en"`.

### 8.2 Opening and closing

| Input | Open | Close |
|---|---|---|
| Mouse hover (`pointer: fine`) | After 350ms hover intent; no focus move | 200ms after the pointer leaves both term and bubble (a 12px invisible bridge covers the gap) |
| Mouse click | Immediately; pinned open (stays until dismissed); focus moves into the bubble | Click outside, `Esc`, click the term again |
| Touch tap (`pointer: coarse`) | Immediately; focus moves into the bubble | Tap outside, tap the term again, the bubble's close button, `Esc`, or the term scrolling out of view |
| Keyboard (`Enter`/`Space` on the focused term) | Immediately; focus moves to the bubble container | `Esc` (focus returns to the term); `Tab` past the last control closes it and continues to the next focusable after the term |

Hover-opened bubbles are a pointer convenience only; keyboard and screen-reader users open with
Enter, and get identical content.

### 8.3 Bubble content and layout

```
┌───────────────────────────────────┐  max-width 320px; phone: min(320px, 100vw − 32px)
│ CDI                           [✕] │  title-3 Sans; close button only on touch (44px)
│ Certificado de Depósito           │  caption, muted
│ Interbancário                     │
│                                   │
│ A taxa que os bancos usam para    │  text-bubble (Fraunces), ≤ 240 characters
│ emprestar entre si por um dia.    │
│ Quase toda renda fixa rende       │
│ "um tanto por cento do CDI".      │
│ ┌───────────────────────────────┐ │
│ │ Com seus números              │ │  --muted box, rounded-md, Sans 15/22
│ │ Sua reserva de R$ 12.400,00   │ │  real data; fallback "Por exemplo:" with
│ │ a 100% do CDI rende cerca de  │ │  round numbers when data is missing
│ │ R$ 112,00 por mês.            │ │
│ └───────────────────────────────┘ │
│ Ver página completa               │  link, 44px row
│ Educação, não recomendação.       │  caption, investment terms only
└───────────────────────────────────┘
```

- Surface e2 (`--popover`, 1px `--border`, `rounded-bubble`), padding 16px, arrow 12×6px.
- The example box loads lazily: one-line skeleton while computing; never blocks opening.
- Implementation: Radix `Popover` (not `Tooltip`, because the content is interactive),
  `role="dialog"`, `aria-labelledby` pointing to the bubble's title, non-modal.

### 8.4 Positioning and collisions

- Preferred side: `bottom` on `pointer: fine` (does not cover the line being read), `top` on
  `pointer: coarse` (the finger covers the area below). `align="center"`, `sideOffset={8}`.
- `avoidCollisions`, `sticky="partial"`, `collisionPadding`: top `12px + env(safe-area-inset-top)`
  (+ header height when the header is sticky), bottom `12px + var(--nav-height) +
  env(safe-area-inset-bottom)` on phone, left and right 16px. Radix flips sides when needed.
- `hideWhenDetached`: if the term scrolls out of view, the bubble closes on touch and hides on
  desktop.
- Inside a bottom sheet the bubble portals into the sheet's container so it stacks above the
  sheet content and below toasts.

### 8.5 Several terms close together

- Only one bubble open at a time. Opening another term replaces the content and re-anchors the
  same bubble (motion M8); no close-then-open flicker.
- Desktop: once a bubble is open, moving onto another term switches after 100ms (skip-delay
  window of 300ms after closing).
- Hit areas never overlap: the horizontal hit extension is only 2px, and the first-occurrence
  rule keeps density low. Content authors keep at most one marked term per 12 words; a lint test
  over the content files enforces it.

### 8.6 Screen readers

- The term button's accessible name is the term text; `aria-describedby` points to one shared
  visually hidden node: "Abre a definição do glossário." / "Opens the glossary definition."
- `aria-expanded` and `aria-controls` on the button reflect the bubble state.
- On open by keyboard or tap, focus moves to the bubble container (`tabIndex={-1}`), so the
  definition is read; Tab reaches "Ver página completa"; `Esc` returns focus.

---

## 9. "How did we get this number?" (conta armada)

Every metric on Home, Accounts, Cards, FX, Plan and the simulators is a `<Metric>`; every
`<Metric>` has a calculation.

### 9.1 Entry point

- The metric's label row ends with a 16px `calculator` icon button (44×44 hit area),
  `aria-label="Como chegamos nesse número: Seu patrimônio"`. On phone the value itself is also a
  button opening the same panel. In sentences (Home, FX, Plan), each bold amount is a button.
- Phone: bottom sheet, snap points 60% and 92%. Desktop: right `Sheet` 440px, non-blocking (the
  metric stays visible).

### 9.2 Layout

```
┌───────────────────────────────────────────┐
│ Como chegamos nesse número            ✕   │  title-2
│ Seu patrimônio em 30/11/2026              │  caption
│                                           │
│ Em palavras: tudo o que você tem menos    │  text-learn-body (Fraunces)
│ tudo o que você deve.                     │
│                                           │
│    Contas e poupança        R$ 31.240,10 ›│  operator column 24px, muted
│ +  Dólar na Deel            R$ 11.432,07 ›│  label (Sans 17) left, amount right (tnum)
│      US$ 2.140,00 × PTAX 5,3421           │  sub-line: caption, muted, the formula
│ +  Investimentos            R$  8.958,61 ›│
│ −  Faturas em aberto        R$  3.418,41 ›│
│ ───────────────────────────────────────── │  2px rule in --foreground (the "risco")
│ =  Seu patrimônio           R$ 48.212,37  │  title-3, 600
│                                           │
│ Fontes: saldos que você informou; PTAX do │  caption
│ Banco Central de 28/11.                   │
│ [Ver os 14 lançamentos usados]            │  secondary button
└───────────────────────────────────────────┘
```

- Rows: operator (`+ − × ÷ =`, Sans 17, `--muted-foreground`), label, right-aligned amount with
  `text-money-row`. 52px tall; the chevron (when present) expands the row in place to list its
  contributing items (accounts or transactions, max 8 then "Ver todos").
- The "Em palavras" line states the formula in plain language before any number. Glossary terms
  in labels and sub-lines are marked (PTAX, CDI, spread).
- Always exact cents; the total equals the sum of the displayed rows. If inputs are estimates
  (pending PTAX, projected statement), the row shows "estimado" in `--attention` with `info`.
- Percent metrics show the division explicitly: `÷ Entrou em novembro R$ 27.400,00` then
  `× 100` then `= 64,2%`.
- Max 7 top-level rows; more inputs are grouped ("Outras 9 contas").
- Copy rule: labels use the same words as the metric on screen.

### 9.3 Catalog of metrics with a conta armada

Seu patrimônio; Entrou, Saiu, Sobrou (month); % guardado; Plano usado and Sobra por dia; each
category budget; Fatura atual and Previsto até o fechamento; Parcelas futuras (month); Taxa
efetiva, Custo da conversão, Custo do câmbio no ano; Meta: ritmo e data prevista; Reserva de
emergência em meses; every simulator result; every rule-based insight.

---

## 10. Voice and copy

### 10.1 Tone rules

1. **Talk like a friend who knows money.** "Você", short sentences, plain verbs. No banking
   jargon without a glossary bubble.
2. **Celebrate real progress, of any size.** Never invent a reason to celebrate; never
   celebrate spending.
3. **A setback is information plus a next step.** Never "atenção!", "cuidado!", "você não
   deveria", "de novo?".
4. **Humor is playful and kind.** Never sarcastic, never mocking, never at the owner's expense,
   never about the owner's choices. The joke never touches the number.
5. **Serious moments stay clear and kind, no jokes:** overdue statement, revolving credit, real
   losses, security, backup, data loss.
6. **At most one playful line per screen.** Buttons, labels, field names, amounts and dates
   never joke.
7. **Same action, same name, start to finish.** "Anotar despesa" → toast "Anotado!"; "Desfazer"
   → "Desfeito."; "Pagar fatura" → "Registrar pagamento" → "Pagamento registrado".
8. **Numbers are exact.** "Cerca de" only for real estimates, and then the conta armada says why.
9. **Repetition kills jokes.** Routine events (a normal save) get plain copy. Celebratory messages
   have 3 variants, picked deterministically from the event id, so the same moment never changes
   on re-render and the owner rarely sees a repeat.
10. **en adapts, never translates jokes word for word.** If a pun does not survive, use plain
    warm copy.

Vocabulary: "anotar" (log), "lançamento" (entry), "fatura" (statement), "parcela"
(installment), "plano" (budget plan), "meta" (goal), "descoberta" (insight), "assistente" (the
owner's AI), "conta armada" is internal only; the UI says "Como chegamos nesse número".

### 10.2 Examples (pt-BR), with do and don't

**Empty states**

| Where | Do | Don't |
|---|---|---|
| Lançamentos, never used | **Página em branco.** Anote o primeiro gasto e o caderninho começa a trabalhar. Leva uns 5 segundos. [Anotar despesa] | Você ainda não possui transações cadastradas. |
| Lançamentos, filtered | Nada com esses filtros. Talvez eles estejam exigentes demais. [Limpar filtros] | Nenhum resultado encontrado. |
| Busca sem resultado | Procuramos "padaria" por todo canto e nada. Vale conferir a grafia ou buscar pelo valor. | Sua busca não retornou resultados. |
| Metas | **Meta é sonho com data marcada.** Qual vai ser a primeira? [Criar meta] | Você não tem metas. Comece a economizar! |
| Orçamento | **Orçamento é só um combinado entre você e o seu dinheiro.** Começamos com base em outubro? [Usar outubro como base] [Começar do zero] | Crie um orçamento para controlar seus gastos. |
| Câmbio | Nenhuma conversão anotada. Quando o dólar fizer a viagem Deel → Husky → banco, anote aqui e a gente mostra quanto ficou pelo caminho. | Sem dados de câmbio. |
| Recorrentes | Nenhuma assinatura por aqui. Se alguma estiver escondida na fatura, ela aparece quando você anotar. | |
| Descobertas | Ainda estamos conhecendo o seu dinheiro. Com umas duas semanas de anotações, aparecem as primeiras descobertas. | Dados insuficientes. |
| Atividade | Seu assistente ainda não mexeu em nada. Quando mexer, fica tudo aqui, com botão de desfazer. | Nenhum registro. |
| Glossário, busca | Esse termo ainda não está no glossário. Tente outra palavra ou pergunte ao seu assistente. | Termo não encontrado. |
| Fatura futura vazia | Nada nesta fatura ainda. Ótimo lugar para ela ficar. | |

**First expense logged** (stamp "Primeira!")

- Do: "Anotado! Primeira página do caderninho preenchida." / "Anotado! O caderninho agradece a
  estreia." / "Anotado! A primeira de muitas, e a mais difícil já foi."
- Don't: "Parabéns!!! Você registrou sua primeira transação! 🎉🎉🎉"

**Routine save** (plain, every time): "Anotado! −R$ 45,90 em Restaurantes e delivery."

**Budget kept** (month close; stamp "Mês no plano")

- Do: "Novembro fechou dentro do plano, com R$ 312,40 de folga. Carimbo merecido."
  [Mandar a folga para uma meta] / "Plano cumprido em novembro. Sobraram R$ 312,40, e eles podem
  ir para a Viagem."
- Category: "Mercado ficou dentro do combinado. Bonito de ver."
- Don't: "Finalmente você conseguiu seguir o orçamento!" (implies past failure)

**Budget getting close**

- Do: "Restaurantes e delivery já usou 85% do plano e faltam 10 dias. Ainda dá para fechar o mês no
  combinado."
- Don't: "Cuidado! Você está quase estourando o orçamento!"

**Budget overspent**

- Do: "Restaurantes e delivery passou R$ 82,10 do plano. Acontece! Dá para cobrir com a folga de
  Lazer (R$ 140,00) ou ajustar o plano de dezembro." [Cobrir com Lazer] [Ajustar dezembro]
- Don't: "Atenção! Você estourou o orçamento de delivery." / "De novo? Assim fica difícil."
- Lesson title (first overrun): "Estourou o orçamento? Boas-vindas ao clube." Lead: "Todo mundo
  que faz orçamento estoura um dia. O que muda o jogo é o que vem depois: três jeitos de ajustar
  sem drama."

**Goal progress**

- 25% (stamp "Meta 25%"): "Um quarto do caminho até Viagem a Lisboa. Nesse ritmo, você chega lá
  em agosto de 2027."
- 50%: "Metade da reserva de emergência! Já dá para segurar 3 meses de despesas."
- 75%: "Falta só um quarto. A linha de chegada já aparece no horizonte."
- 100% (stamp "Meta batida!"): "Meta batida! R$ 15.000,00 guardados. Isso merece carimbo, e um
  brinde. 🎉"
- A month without progress: "Este mês a meta não andou. Tudo bem: meta é maratona, não tiro
  curto. Quer ajustar o valor mensal ou a data?"
- Don't: "Você não guardou nada este mês." / "Você está atrasado na sua meta."

**FX losses (X-ray)**

- Do: "Nesta conversão, R$ 597,60 ficaram pelo caminho entre tarifas, spread e IOF: 2,2% do
  valor. É o pedágio da viagem do dólar até aqui."
- Do (year): "Em 2026, o pedágio do câmbio somou R$ 4.210,00. Dá mais ou menos um mês do seu
  mercado." (comparison computed from the owner's own average; omitted when not comparable)
- Above average: "Esta conversão saiu mais cara que a sua média (2,2% contra 1,9%). A diferença
  foi no spread; vale comparar a cotação no dia da próxima."
- Don't: "Você perdeu R$ 597,60!" / "A Husky ficou com o seu dinheiro." (no alarm, no blaming
  providers; facts only)

**Revolving credit lesson** (serious: clear and kind, no jokes)

- Title: "Rotativo: o crédito mais caro que existe"
- Do: "Quando a fatura não é paga inteira, o que falta vira rotativo. Os juros do rotativo estão
  entre os mais altos do mercado e crescem rápido. Se acontecer, tem saída: o caminho costuma ser
  trocar essa dívida por um parcelamento com juros menores. Vamos simular com a sua fatura?"
- Don't: "Nunca entre no rotativo! É uma armadilha." / any pun.

**Insights (rule-based)**

- "O delivery andou animado em novembro: +30% em relação a outubro (R$ 612,00 contra
  R$ 470,00)." [Ver lançamentos]
- "A fatura do Cartão Jabuti vai fechando acima do costume: R$ 3.900,00 previstos contra
  R$ 3.100,00 de média. Faltam 8 dias para o fechamento."
- "Seu streaming ficou R$ 5,00 mais caro (de R$ 44,90 para R$ 49,90). Continua valendo? Só você
  sabe."
- "Você guardou 41% do que entrou em novembro. O você do futuro manda um abraço."

**Errors** (say what happened and what to do; humor only when nothing is at stake)

| Situation | Do | Don't |
|---|---|---|
| Server unreachable | Não conseguimos falar com o servidor de casa. Confira se o Tailscale está ligado neste aparelho e tente de novo. [Tentar de novo] | Ops! Algo deu errado :( |
| Offline save | Sem conexão agora. A despesa ficou guardada neste aparelho e sobe sozinha quando a conexão voltar. | Erro de rede. |
| Amount zero | Com R$ 0,00 não dá para anotar. Nem o cafezinho sai de graça. | Valor inválido. |
| PTAX not out yet | A PTAX de hoje sai depois das 13h. Por enquanto usamos a do último dia útil e atualizamos sozinhos. | Falha ao obter cotação. |
| Unexpected save error | Não deu para salvar agora. Nada foi perdido: tente de novo. Se continuar, o detalhe técnico está aqui. [Copiar detalhe] | Erro 500. |
| Overdue statement (serious) | A fatura de novembro venceu ontem (R$ 3.412,90). Pagando hoje, juros e multa ficam menores. [Registrar pagamento] | VOCÊ ESTÁ EM ATRASO! |
| Backup failed (serious) | O backup de hoje falhou: o disco de destino está cheio. Seus dados estão aqui, mas sem cópia nova desde ontem, 03:00. [Ver detalhes] | Backup error. |

**"Not investment advice"**

| Where | Text | How |
|---|---|---|
| Simulator footer (always) | Isto é educação financeira, não recomendação de investimento. Quem decide é você; a gente só acende a luz. | One `text-caption` line, `info` icon, under the result |
| Glossary bubble, investment terms only (CDI, Selic, CDB, Tesouro, poupança, FGC, IPCA) | Educação, não recomendação. | Last line of the bubble, caption |
| AI report header (always) | Escrito pelo seu assistente. É uma análise para pensar junto, não uma recomendação de investimento. | `--info-surface` note above the body |
| Learn hub footer (once, at the bottom) | Tudo aqui é para aprender. Nada é recomendação de investimento. | caption |
| Ajustes > Sobre | Full text | page |
| Don't | "AVISO LEGAL: as informações contidas neste aplicativo não constituem..." on every screen, or a dialog to accept each time | |

Never on transactions, budget, goals or spending insights: they are not investment content.

### 10.3 en examples (same rules, adapted)

- Empty transactions: "**A blank page.** Log your first expense and the notebook gets to work.
  Takes about 5 seconds."
- First expense: "Logged! Page one of the notebook, done."
- Budget kept: "November stayed on plan, with R$ 312.40 to spare. Stamp earned."
- Overspent: "Dining out went R$ 82.10 over plan. It happens! You can cover it from Leisure
  (R$ 140.00 left) or adjust December."
- FX: "R$ 597.60 stayed behind on this trip between fees, spread and IOF: 2.2% of the amount."
- Disclaimer: "This is financial education, not investment advice. You decide; we just turn the
  lights on."

---

## 11. Data visualization

Shared rules: shadcn `Chart` (`ChartContainer` + `ChartConfig` mapped to CSS variables);
Recharts' own animation off (`isAnimationActive={false}`: it animates geometry, not transforms);
entrance handled by motion M7. One y-axis per chart, always. Horizontal grid lines only, 1px
`--border`; zero baseline 1px `--muted-foreground`. Bars 4px radius on the data end, 2px gaps
between adjacent bars and stacked segments. Axis text `text-axis` in `--muted-foreground`;
values and labels always in text tokens, never in series colors.

| Question | Chart | Details |
|---|---|---|
| Where does the money go? | Horizontal single-hue bars (`--chart-1`), sorted by amount; top 5 + "Outras" (`--chart-muted`) | Each row starts with the category icon chip and name, ends with exact amount and % of total. No pie or donut. Tap a row → transactions filtered by that category. |
| Month over month | Grouped vertical bars: "Entrou" `--chart-3`, "Saiu" `--chart-1`; 6 months on phone, 12 on desktop | Legend above (2 series) + direct labels on the current month only; current month's axis label in `--foreground` 600; average of "Saiu" as a dashed `--chart-muted` line labeled "média". |
| Net worth over time | Line, 2px, `--chart-1`, 12 months, dots only on first, last and hovered | Desktop Home and Accounts. Y-axis does not start at zero; the axis says so ("eixo não começa no zero" caption) when the range is narrow. |
| FX losses, one conversion | One horizontal 100% stacked bar (Spread, Tarifa Husky, Tarifa Deel, IOF = chart-1..4) | Legend list below with amount and %; the bar has `role="img"` with the full sentence. |
| FX losses, year | Vertical bars of BRL cost per month (`--chart-1`), plus a dot plot of cost % per conversion | Two separate charts, never a dual axis. |
| Budget progress | `BudgetBar`: 8px bar, track `--muted`, fill `--primary`, over-budget segment `--attention-fill` after a 2px gap, pace tick 2px × 14px `--foreground` at % of month elapsed | Text above the bar carries the meaning ("R$ 520,00 de R$ 800,00"; "R$ 82,10 acima"). |
| Goals | 8px progress bar (`--income` fill) with milestone ticks; detail: line of saved amount + dashed projection (`--chart-muted`) + target reference line | The projected date is written, not only drawn. |
| Future installments | Vertical bars per month, `--chart-1`, next 12 months | Value label on the tallest bar and on tap. |

**Number formatting:** axes compact ("R$ 2 mil", "R$ 1,2 mi"; en "R$2K", "R$1.2M"); tooltips and
labels exact ("R$ 2.140,35"); percentages one decimal; months short lowercase in pt-BR ("nov",
"dez"), title case in en ("Nov").

**Interaction:** desktop: per-mark tooltip on hover (bars) and crosshair + tooltip (lines), hit
area larger than the mark (full column band). Phone: tap a mark to pin its value above the chart
(no hover-only information); tap elsewhere to clear.

**Accessibility:** every chart has `role="img"` and an `aria-label` sentence summarizing it
("Saídas por mês, de junho a novembro; maior em agosto, R$ 11.200,00"); a "Ver como tabela" toggle
renders the same data as a `Table`; identity is never color alone (legend + direct labels + icon
chips); all marks ≥ 3:1 against the card (§2.4).

---

## 12. Motion language

### 12.1 Personality

Motion is the ink settling on paper: quick, soft and sure, with no wobble. Things move to show
what changed and where it went, and get out of the way. A few rare moments of delight (a stamp
landing, a goal ticking over) are the only places with a little bounce.

### 12.2 Tokens (`lib/motion/tokens.ts`, mirrored as CSS variables in `globals.css`)

**Springs** (Motion `type: "spring"`; the stiffness/damping column is what Motion derives with
mass 1, for reference and for `/dev/motion`)

| Token | `visualDuration` | `bounce` | ≈ stiffness / damping | Settles | Overshoot | Use |
|---|---|---|---|---|---|---|
| `spring.snappy` | 0.18 | 0.10 | 846 / 52.4 | ~290ms | 0.2% | Press feedback, chips, toggles, tab indicator, bubble |
| `spring.smooth` | 0.30 | 0.12 | 305 / 30.7 | ~500ms | 0.3% | Default enter/exit, list items, toasts, content swaps |
| `spring.gentle` | 0.42 | 0.08 | 155 / 22.9 | ~525ms | none | Shared elements, layout changes, progress fills |
| `spring.sheet` | 0.36 | 0.04 | 212 / 27.9 | ~550ms | none | Bottom sheet open, close and release (uses gesture velocity) |
| `spring.pop` | 0.32 | 0.38 | 268 / 20.3 | ~630ms | 8.4% | Delight only: stamp, check pop, milestone tick |

**Durations** (CSS and simple Motion tweens)

| Token | Value | Use |
|---|---|---|
| `duration.instant` | 0ms | Reduced-motion snaps |
| `duration.fast` | 120ms | Hover, pressed and selected color changes; reduced-motion fades; bubble exit |
| `duration.base` | 200ms | Backdrop fade, tab content crossfade |
| `duration.slow` | 320ms | View Transitions (page push/pop) |
| `duration.highlighter` | 400ms | Highlighter pass in lessons |
| `duration.inkDots` | 500ms | Stamp ink dots |

**Easing curves (CSS)**

```css
:root {
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
  --ease-exit: cubic-bezier(0.4, 0, 1, 1);
  /* spring.smooth sampled over 500ms */
  --ease-spring-smooth: linear(0, 0.053, 0.171, 0.313, 0.454, 0.581, 0.688, 0.775, 0.842, 0.893,
    0.93, 0.956, 0.974, 0.986, 0.994, 0.999, 1.001, 1.003, 1.003, 1.003, 1.003, 1.002, 1.002, 1.001, 1);
  /* spring.gentle sampled over 525ms */
  --ease-spring-gentle: linear(0, 0.032, 0.107, 0.205, 0.31, 0.414, 0.512, 0.599, 0.675, 0.74,
    0.794, 0.839, 0.876, 0.905, 0.929, 0.947, 0.961, 0.972, 0.98, 0.986, 0.991, 0.994, 0.996, 0.998, 1);
  /* spring.pop sampled over 625ms (delight only) */
  --ease-spring-pop: linear(0, 0.076, 0.25, 0.457, 0.655, 0.819, 0.941, 1.022, 1.066, 1.082,
    1.081, 1.069, 1.052, 1.035, 1.02, 1.008, 1, 0.996, 0.993, 0.993, 0.994, 0.995, 0.997, 0.998, 1);
  --duration-fast: 120ms;
  --duration-base: 200ms;
  --duration-slow: 320ms;
  --duration-spring-smooth: 500ms;
  --duration-spring-gentle: 525ms;
  --duration-spring-pop: 625ms;
}
```

**Stagger**

| Token | Value | Cap |
|---|---|---|
| `stagger.list` | 25ms | first 6 items; the rest enter with the 6th |
| `stagger.chart` | 30ms | 12 marks (max 360ms total) |
| `stagger.steps` | 40ms | 7 conta armada rows |

**NumberFlow** (`number.flow`): `transformTiming: { duration: 500, easing: <--ease-spring-smooth
value> }`, `spinTiming` same, `opacityTiming: { duration: 200, easing: "ease-out" }`,
`trend` by sign of the change, `respectMotionPreference` on. Numbers animate only on change,
never count up from zero on first render.

### 12.3 Catalog

All rows use `transform` and `opacity` only. "Interruptible" means a new trigger retargets from
the current value (springs keep velocity).

| # | Where | Trigger | Element | Properties | Token | Interruptible | Reduced-motion version |
|---|---|---|---|---|---|---|---|
| M1 | Dashboard values changing | Value changes (new entry, undo, month switch, sync) | Hero and metric numbers (NumberFlow) | digit `translateY` spin, `opacity` | `number.flow` | yes | Instant swap |
| M2 | List items entering and reordering | Entry added (local or MCP), sort change, filter change | `TransactionRow` (Motion `layout="position"`, `AnimatePresence`) | enter: `opacity` 0→1, `y` 8→0; siblings: layout `transform`; exit: `opacity` 1→0, `x` 0→−24 | `spring.smooth` (exit `spring.snappy`); `stagger.list` only on first page load | yes | `opacity` 120ms, no stagger, siblings snap |
| M3 | Card → detail shared element | Tap a transaction row (phone) | Row container → detail layer (Motion `layoutId`); detail content | shared box `transform` (FLIP scale/translate); content `opacity` 0→1 after 60ms; backdrop `opacity` | `spring.gentle` | yes (back mid-flight reverses) | Crossfade 150ms, no shared box |
| M3b | Card → page (cross-route) | Tap account card, goal card | `view-transition-name: account-<id>` / `goal-<id>` header | View Transition group `transform`, `opacity` | `duration.slow`, `--ease-spring-gentle` | no (browser-managed) | Root crossfade 120ms |
| M4 | Bottom sheet with drag-to-dismiss | Open, drag, release, close | Sheet panel; backdrop | panel `y` 100%→0; backdrop `opacity` 0→1 (`duration.base`); drag: `y` follows finger (`dragElastic` top 0.05, bottom 0.6); release closes if offset > 30% of height or velocity > 500px/s, else snaps back | `spring.sheet` with release velocity | yes | Panel and backdrop fade 150ms; drag still works and releases snap instantly |
| M5 | Swipe to edit/delete | Horizontal drag on a row | Row foreground; action buttons behind | foreground `x` follows finger; actions `scale` 0.8→1 and `opacity` tied to progress; snap open at > 40% of 144px; full swipe > 70% of row width deletes (then M2 exit) | `spring.snappy` | yes | Same gesture; snaps are instant; no scale |
| M6 | Save confirmation | Tap "Anotar" | Sheet (closes, M4), toast, check icon, new row | toast `y` 16→0 + `opacity`; check icon `scale` 0.6→1; new row: tinted overlay (`--accent`) `opacity` 1→0 over 1.2s | toast `spring.smooth`, check `spring.pop`, overlay `duration` 1200ms `--ease-out` | yes | Toast fades 120ms; no pop; overlay static 1.2s then removed |
| M7 | Charts entering | Chart scrolls into view, first time per session | Bars; line; dots | bars `scaleY` 0→1 from baseline (`transform-origin: bottom`; horizontal bars `scaleX` from left); line and dots `opacity` 0→1 + `y` 4→0 | `spring.smooth`, `stagger.chart` | yes | Fade 120ms |
| M7b | Chart data change | Month switch, filter | Whole plot | `opacity` crossfade (no geometry morph) | `duration.base` | yes | Instant |
| M8 | Glossary bubble | Open, close, switch term | Bubble | open: `opacity` 0→1, `scale` 0.96→1, `y` ±4→0 from `--radix-popover-content-transform-origin`; close: `opacity` →0, `scale` →0.98; switch: wrapper `transform` transition to new anchor + content crossfade | open `spring.snappy`; close `duration.fast` `--ease-exit`; switch `duration.base` `--ease-out` | yes | `opacity` only, 120ms; switch jumps |
| M9 | Tab changes | Tap a bottom-nav tab or a segmented control | Active pill (Motion `layoutId`); pressed icon; segment content | pill `transform`; icon `scale` 0.92→1 on press; content: View Transition crossfade (nav tabs) or `opacity` + `x` ±12 by direction (segments) | pill `spring.snappy`; content `duration.base` / `spring.smooth` | yes | Pill jumps; content fades 120ms |
| M10 | Page transitions | Route change | Root (View Transitions API) | push: new `x` 24→0 + `opacity` 0→1, old `x` 0→−24 + `opacity` 1→0; pop: mirrored; tab switch: crossfade only | `duration.slow`, `--ease-spring-smooth` | no (browser-managed; new navigation skips the running one) | Crossfade 120ms, no translate |
| M11 | Stamp (delight) | First expense; month in plan; goal milestone; first conversion; lesson finished | `<Stamp>`; 6 ink dots | stamp `scale` 1.35→1, `rotate` −14°→−8°, `opacity` 0→1; dots `translate` outward 12–20px + `opacity` 1→0 | stamp `spring.pop`; dots `duration.inkDots` `--ease-out` | no (plays once, 600ms, `pointer-events: none`) | Stamp fades in 150ms at −8°; no dots |
| M12 | Goal and budget progress fills | New value after save, or first view | Bar fill (`transform-origin: left`) and milestone tick | fill `scaleX` from previous to new; crossing 25/50/75/100% pops the tick `scale` 0.6→1 | fill `spring.gentle`; tick `spring.pop` | yes | Instant fill; no pop |
| M13 | Highlighter pass (delight) | A lesson page's marked term scrolls into view the first time | Term band (`::before`) | `scaleX` 0→1 from left | `duration.highlighter` `--ease-out`, 80ms between terms, max 3 per page | no | Band shown static |
| M14 | Conta armada reveal | Panel opens | Rows; rule line; result | rows `opacity` + `y` 6→0; rule `scaleX` 0→1; result `opacity` | `spring.smooth`, `stagger.steps` | yes | Fade 120ms, no stagger |
| M15 | Keypad and button press | Pointer down / up | Key, button | `scale` 0.96 on press, back on release; pressed tint via `opacity` of an overlay | `duration.fast` `--ease-out` (CSS) | yes | Tint only, no scale |
| M16 | Toasts | Show, dismiss, swipe away | Toast | `y` and `opacity`; swipe `x` follows finger | `spring.smooth` | yes | Fade 120ms |
| M17 | Collapsibles and accordions | Toggle | Content | content `opacity` 0→1 and `y` −4→0; height changes instantly (no height animation; override shadcn's `accordion-down`/`accordion-up` keyframes) | `spring.smooth` | yes | Instant |
| M18 | Skeletons | Loading > 150ms | Skeleton blocks | `opacity` 0.6 ↔ 1 loop, 1.2s `--ease-in-out` | n/a | n/a | Static at 0.8 |

### 12.4 Where not to animate (and why)

| Don't animate | Why |
|---|---|
| Amount digits while typing | Every keystroke must feel instant; any delay reads as lag in the most important flow. |
| Numbers in list rows | Dozens of NumberFlows during scroll cost frames; rows are static text. |
| Counting up from zero on load | Delays reading the number and adds nothing. |
| Form validation errors (no shake, no flash) | Shaking is a scolding gesture; errors appear instantly and calmly. |
| Over-budget states (no pulse, no red flash) | Setbacks are information, not alarms. |
| Chart geometry on data change | Morphing bars invites misreading; crossfade instead. |
| AI insight text (no typewriter effect) | It delays reading and fakes "live" generation. |
| Login, security, backup and error screens | Serious moments stay still and clear. |
| Scroll-linked parallax, idle loops, background motion | Noise; drains battery; hurts focus. |
| Width, height, top/left, filter blur, box-shadow | Layout and paint cost; banned by the rules. |
| Anything before an action completes | Navigation and saves never wait for an animation to finish. |

### 12.5 Rules

1. **Never delay an action.** Inputs are live from the first frame of any enter animation;
   exits run without blocking (`AnimatePresence mode="popLayout"`, View Transitions snapshot).
   The quick-add sheet starts closing on the same frame as the save tap.
2. **Only `transform` and `opacity`.** Layout animations use Motion's FLIP (transforms). No
   width, height, top/left, filter or shadow animation, ever.
3. **Reduced motion is reduced, never broken.** `prefers-reduced-motion: reduce` or the in-app
   setting "Reduzir sempre" switch every row to its reduced version via `MotionConfig
   reducedMotion="user"` plus a `useReducedMotionPreference()` hook that also reads the app
   setting. Gestures keep working; content is never left at `opacity: 0`.
4. **Tokens in one place.** Components import from `lib/motion/tokens.ts`; no inline spring or
   duration literals (lint rule). CSS reads the variables from §12.2.
5. **Load Motion lazily.** Wrap the app in `<LazyMotion features={() =>
   import("@/lib/motion/features").then(m => m.default)} strict>` where `features` exports
   `domMax` (needed for drag and layout). Use `m.*` components only.
6. **First paint never depends on animation.** Anything present on first render uses
   `initial={false}`; only post-hydration changes animate. If Motion features have not loaded
   yet, the UI is complete and static.
7. **Delight is rare.** Pop-spring moments (M6 check, M11, M12 tick, M13) fire only for the
   events listed; at most one per screen at a time; never for spending.
8. **View Transitions** run through Next.js's View Transitions integration (React
   `<ViewTransition>`) or a `document.startViewTransition` wrapper around router navigation;
   unsupported browsers navigate instantly. Names: `account-<id>`, `goal-<id>`, `page-title`.

### 12.6 `/dev/motion` (Motion lab)

Available behind login (linked from Ajustes > Sobre), works on the phone.

```
390                                       1440
┌──────────────────────────────┐          ┌────────────────────┬───────────────────────────────┐
│ Laboratório de movimento     │          │ Tokens (sticky)    │ Catálogo (2-column grid)      │
│ [Reduzir: off] [Velocidade:  │          │ spring.snappy      │ ┌ M1 Valores ┐ ┌ M2 Lista ┐  │
│  1× | 0,5× | 0,25×] [FPS 60] │          │  vd ──●── 0.18     │ │ [Repetir]  │ │ [Repetir]│  │
│ Tokens ▾                     │          │  bounce ●── 0.10   │ └────────────┘ └──────────┘  │
│  spring.smooth               │          │  [▶] curve graph   │ ┌ M4 Sheet ┐  ┌ M5 Swipe ┐  │
│  vd ──●──  bounce ●──        │          │ spring.smooth ...  │ │ real sheet│  │ real row │  │
│  [▶ Tocar]  ⌁ curve          │          │ durations, easings │ └──────────┘  └──────────┘  │
│ Catálogo                     │          │ [Copiar tokens]    │ ...                           │
│  M1 ... [Repetir]            │          │ [Restaurar]        │                               │
│  ...                         │          │                    │                               │
└──────────────────────────────┘          └────────────────────┴───────────────────────────────┘
```

- **Global controls (sticky top bar):** "Reduzir movimento" switch (simulates the reduced
  version regardless of the OS); speed `ToggleGroup` 1× / 0,5× / 0,25× (multiplies every
  `visualDuration` and duration through the token provider); FPS meter (rAF-based, shows dropped
  frames during the last animation); "Contornos" switch (outlines animated elements).
- **Tokens panel:** one row per spring with sliders for `visualDuration` (0.10–0.80, step 0.01)
  and `bounce` (0–0.50, step 0.01), the derived stiffness/damping/settle time, a ▶ button that
  moves a 48px square 160px, and an SVG plot of the curve. Durations and easings show a bar that
  translates across. Stagger shows 8 dots. "Copiar tokens" copies a ready-to-paste
  `tokens.ts` object; "Restaurar" resets. Tuned values persist in `localStorage` for this page
  only and never affect the rest of the app.
- **Catalog:** one demo card per row M1–M18, using the real components with fake data (a real
  bottom sheet, a real swipeable row, a real glossary term in a sentence, a stamp, a NumberFlow
  with +/− buttons). Each card shows its token names and has "Repetir" and its own reduced-motion
  toggle.
- **Typography strip:** the tabular-figures check from §3.1.

---

## 13. Accessibility checklist

- [ ] Every text/background pair in §2.6 meets its ratio in both themes; no text in chart or
      category colors.
- [ ] Income, expense and transfer are distinguishable without color (sign, icon, label).
      Over-budget, overdue and errors always have an icon and words.
- [ ] Money has a spoken accessible name ("menos 45,90 reais"); signs use U+2212.
- [ ] `<html lang>` matches the locale; English terms inside pt-BR text carry `lang="en"`.
- [ ] Touch targets ≥ 44×44px (keypad ≥ 64×52px), ≥ 8px apart; glossary terms extend their hit
      area.
- [ ] Visible focus everywhere: 2px `--ring` outline, 2px offset, never removed; works in forced
      colors.
- [ ] Logical focus order in the quick-add sheet: type → amount → recents → categories → method →
      installments → date → description → Anotar.
- [ ] Sheets and dialogs: focus trapped, labelled, `Esc` closes, visible close button (drag is
      never the only way), focus returns to the trigger.
- [ ] Swipe actions have equivalents: long-press menu, row "…" menu, detail page actions.
- [ ] The custom keypad is real buttons with labels ("apagar", "zero zero"); hardware keyboards
      work; the amount is announced after a 500ms pause in an `aria-live="polite"` region.
- [ ] Toasts use `role="status"`; errors that block an action use `role="alert"`. Toasts pause
      while focused or touched; undo is also available in Atividade (30 days for own deletions).
- [ ] Forms: visible labels (never placeholder-only), errors next to the field via
      `aria-describedby`, no shake.
- [ ] Glossary terms are buttons with `aria-expanded`; bubble is a labelled non-modal dialog;
      keyboard opening moves focus; `Esc` returns it.
- [ ] Charts: `role="img"` with a summary sentence, "Ver como tabela" toggle, no information
      available only on hover.
- [ ] Reduced motion (OS or in-app) gives every animation its reduced version; nothing ends
      invisible or half-moved.
- [ ] Layouts survive 200% zoom and 320px width: rem units, no fixed text-box heights, hero
      numbers shrink with container queries instead of truncating.
- [ ] Decorative doodles and emoji are `aria-hidden`; stamps have `role="img"` and an
      `aria-label` ("Carimbo: meta batida"), and the toast text says the same in words.
- [ ] Login works with password managers (`autocomplete`), allows paste, has no time limit.
- [ ] No content depends on haptics or sound.
- [ ] Landscape and both themes are tested on the phone in standalone mode (safe areas).

---

## 14. Open questions for the owner

1. **Name and app mark.** This direction works without a name (the mark is a doodle notebook,
   no letters). When a name exists, does it go anywhere besides the install label and `<title>`?
2. **FX reference rate.** Recommended: compare against **PTAX compra** (the rate at which the
   market buys your dollars, the fair benchmark when you sell USD), and show PTAX venda in the
   X-ray detail. Alternative: the midpoint. Which one?
3. **Husky fees.** Are Husky's fees reported in USD, in BRL, or folded into its quoted rate? The
   form supports all three; the default currency for the fee field depends on the answer.
4. **Saving without a category.** Recommended yes ("A classificar", reviewed later) to keep entry
   under 5 seconds. OK?
5. **Offline quick add.** Recommended: keep unsent entries on the phone (IndexedDB) and sync when
   Tailscale reconnects, with the "Não salvo / Sincronizando" states above. In MVP scope?
6. **"Ocultar valores".** A Home toggle that masks amounts as "R$ ••••" (common in Brazilian bank
   apps, useful in public). Add it?
7. **Login.** Password only, or also passkeys (Face ID) for faster unlock on the phone?
8. **Goals and money.** Is a goal a real account (money moves there) or a virtual allocation on
   top of existing accounts? Changes "Guardar dinheiro" and the net worth conta armada.
9. **Budget month.** Calendar month (recommended), or a cycle starting on the Deel payday?
10. **Budget leftovers.** Recommended: no automatic rollover in MVP; the month-close card offers
    to move the leftover to a goal. OK?

### Resolutions (owner, 2026-11-30)

| # | Decision |
|---|---|
| 1 | Name: **Pocketbook**. Shown only in `<title>`, the PWA install label and Ajustes > Sobre; no wordmark. |
| 2 | FX X-ray compares against **PTAX compra**; PTAX venda is shown in the detail. |
| 3 | The fee fields accept USD, BRL or "folded into the rate". Default fee currency: USD until the owner confirms from a real Husky receipt. |
| 4 | Saving without a category is allowed ("A classificar"). |
| 5 | Offline queue is **post-MVP**; saving needs the tailnet. Keep the "Não salvo" failure state. |
| 6 | "Ocultar valores" on Home: **yes**. |
| 7 | Login: password **and** passkey. |
| 8 | A goal is a **virtual allocation** over existing accounts, optionally linked to one account. |
| 9 | Budget month = **calendar month**. |
| 10 | No automatic rollover; the month-close card offers to move the leftover to a goal. |

### Resolutions (stage 3 build, 2026-12-02)

Where §6.3–§6.5 left a choice open or two lines disagreed, this is what was built.

| # | Decision |
|---|---|
| 11 | Long-press on a row opens the actions menu (as on desktop right-click). Bulk selection ("Mudar categoria" for many rows) is deferred; when it comes, it starts from that menu ("Selecionar"). |
| 12 | The "Resumo" segment (month-over-month chart on phone) arrives with the dashboard (stage 8). |
| 13 | Date in the sheet: chips "Hoje", "Ontem" and "Outra data", which opens the native date picker (no custom `Calendar`). |
| 14 | Search covers the month on screen, by description, note or amount ("67,80" finds R$ 67,80); a new month clears it. |
| 15 | Month totals: one card, a column each for "Entrou", "Saiu", "Sobrou" and a row per currency (BRL first). Transfers are not income or expense. |
| 16 | Desktop: while the detail panel is open, the "Conta" column steps aside; picking another row swaps the panel; closing returns to the list. |
| 17 | Toasts are in-house (ADR 0011), not Sonner. |
| 18 | Saving with an empty amount field says the zero message, same as the keypad at R$ 0,00. |
| 19 | Arrive with their stages: installments row (5), "Câmbio" type (7), the budget line in the save confirmation (6). |
