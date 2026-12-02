"use client";

import {
  addDays,
  type BusinessDate,
  formatAmountInput,
  formatMoney,
  formatMoneyParts,
  isLocale,
  type KeypadKey,
  type Locale,
  money,
  type PaymentMethod,
  parseAmountInput,
  pressKeypad,
  type QuickAddContext,
  type RecentEntry,
  todayBusinessDate,
} from "@pocketbook/core";
import { ArrowLeft, CalendarDays, ChevronRight, Plus } from "lucide-react";
import { AnimatePresence, m, type PanInfo, useDragControls } from "motion/react";
import { useLocale, useTranslations } from "next-intl";
import { Dialog } from "radix-ui";
import { type KeyboardEvent, type ReactNode, useMemo, useRef, useState } from "react";
import type { NewEntry } from "@/app/(app)/transactions/actions";
import { CategoryList } from "@/components/entries/category-list";
import { categoryLook, IconChip } from "@/components/entries/entry-icon";
import { Money } from "@/components/money";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Segmented } from "@/components/ui/segmented";
import { formatDayMonth } from "@/lib/dates";
import { type AccountOption, type CategoryOption, useCategoryName } from "@/lib/entries";
import { useReducedMotionPreference } from "@/lib/motion/provider";
import { duration, instantSnap, spring } from "@/lib/motion/tokens";
import { FINE_POINTER_QUERY, TABLET_QUERY, useMediaQuery } from "@/lib/use-media-query";
import { cn } from "@/lib/utils";
import {
  accountsForMethod,
  defaultChoice,
  incomeAccounts,
  mainAccount,
  type PaymentChoice,
  paymentOptions,
  resolveChoice,
  transferTargets,
} from "./choices";
import type { EntryType, QuickAddPrefill } from "./context";
import { Keypad } from "./keypad";

export type QuickAddData = {
  accounts: AccountOption[];
  categories: CategoryOption[];
  context: QuickAddContext;
};

export type QuickAddRequest = { type: EntryType; prefill?: QuickAddPrefill; nonce: number };

/** Release closes the sheet past 30% of its height or faster than 500 px/s (motion M4). */
const CLOSE_FRACTION = 0.3;
const CLOSE_VELOCITY = 500;
const TOP_CATEGORIES = 7;

type Draft = {
  type: EntryType;
  /** Cents typed on the keypad. */
  cents: number;
  /** Text typed in the amount field (mouse and keyboard). */
  text: string;
  categoryId: string | null;
  paymentMethod: PaymentMethod | null;
  accountId: string | null;
  toAccountId: string | null;
  date: BusinessDate;
  description: string;
  /** The owner picked the method or account by hand: choosing a category keeps it. */
  choiceTouched: boolean;
};

type Problem = "zero" | "invalid" | "sameAccount" | null;

function initialDraft(
  request: QuickAddRequest,
  data: QuickAddData,
  locale: Locale,
  today: BusinessDate,
): Draft {
  const { type, prefill } = request;
  const accounts = data.accounts;
  const base: Draft = {
    type,
    cents: prefill?.amountCents ?? 0,
    text: prefill?.amountCents ? formatAmountInput(prefill.amountCents, locale) : "",
    categoryId: prefill?.categoryId ?? null,
    paymentMethod: null,
    accountId: null,
    toAccountId: null,
    date: today,
    description: prefill?.description ?? "",
    choiceTouched: Boolean(prefill?.paymentMethod || prefill?.accountId),
  };
  if (type === "expense") {
    const wanted = prefill?.paymentMethod
      ? resolveChoice(accounts, {
          paymentMethod: prefill.paymentMethod,
          accountId: prefill.accountId,
        })
      : null;
    const choice = wanted ?? defaultChoice(accounts, data.context.expense.last);
    return {
      ...base,
      paymentMethod: choice?.paymentMethod ?? null,
      accountId: choice?.accountId ?? null,
    };
  }
  if (type === "income") {
    const options = incomeAccounts(accounts);
    const remembered = prefill?.accountId ?? data.context.income.last?.accountId;
    const account = options.find((option) => option.id === remembered) ?? mainAccount(options);
    return { ...base, accountId: account?.id ?? null };
  }
  const from =
    accounts.find((account) => account.id === prefill?.accountId) ?? mainAccount(accounts);
  const targets = transferTargets(accounts, from?.id ?? null);
  const to = targets.find((account) => account.id === prefill?.toAccountId) ?? targets[0];
  return { ...base, categoryId: null, accountId: from?.id ?? null, toAccountId: to?.id ?? null };
}

/**
 * The quick-add sheet (design §6.5): a bottom sheet with a cents-first keypad on phones, a dialog
 * with a typed amount on larger screens. It hands the entry to `onSubmit` and closes in the same
 * frame; saving, the toast and undo happen in the provider.
 */
export function QuickAddSheet({
  open,
  onOpenChange,
  request,
  data,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  request: QuickAddRequest;
  data: QuickAddData;
  onSubmit: (entry: NewEntry) => void;
}) {
  const tablet = useMediaQuery(TABLET_QUERY);
  const reduced = useReducedMotionPreference();
  const dragControls = useDragControls();
  const panel = useRef<HTMLDivElement>(null);

  function onDragEnd(_: unknown, info: PanInfo) {
    const height = panel.current?.offsetHeight ?? 0;
    if (info.offset.y > height * CLOSE_FRACTION || info.velocity.y > CLOSE_VELOCITY) {
      onOpenChange(false);
    }
  }

  const fade = { duration: reduced ? duration.fast : duration.base };
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount key="quick-add">
            <Dialog.Overlay forceMount asChild>
              <m.div
                className="fixed inset-0 z-60 bg-overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={fade}
              />
            </Dialog.Overlay>
            <Dialog.Content
              forceMount
              asChild
              aria-describedby={undefined}
              onOpenAutoFocus={(event) => {
                event.preventDefault();
                const target = panel.current?.querySelector<HTMLElement>("[data-autofocus]");
                (target ?? panel.current)?.focus({ preventScroll: true });
              }}
            >
              {tablet ? (
                <m.div
                  ref={panel}
                  tabIndex={-1}
                  className="fixed inset-x-0 top-[12vh] z-70 mx-auto flex max-h-[76vh] w-[520px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-xl border border-border bg-card shadow-e3 outline-none"
                  initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }}
                  transition={reduced ? fade : spring.smooth}
                >
                  <QuickAddForm
                    key={request.nonce}
                    request={request}
                    data={data}
                    onSubmit={onSubmit}
                    onClose={() => onOpenChange(false)}
                  />
                </m.div>
              ) : (
                <m.div
                  ref={panel}
                  tabIndex={-1}
                  className="fixed inset-x-0 bottom-0 z-60 flex max-h-[calc(100dvh-env(safe-area-inset-top)-8px)] flex-col rounded-t-sheet bg-card pb-[max(1rem,env(safe-area-inset-bottom))] shadow-e3 outline-none"
                  initial={reduced ? { opacity: 0 } : { y: "100%" }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduced ? { opacity: 0 } : { y: "100%" }}
                  transition={reduced ? fade : spring.sheet}
                  drag="y"
                  dragListener={false}
                  dragControls={dragControls}
                  dragConstraints={{ top: 0, bottom: 0 }}
                  dragElastic={{ top: 0.05, bottom: 0.6 }}
                  dragTransition={reduced ? instantSnap : undefined}
                  onDragEnd={onDragEnd}
                >
                  <div
                    className="flex h-5 shrink-0 touch-none items-center justify-center"
                    onPointerDown={(event) => dragControls.start(event)}
                    aria-hidden
                  >
                    <span className="h-[5px] w-9 rounded-full bg-border" />
                  </div>
                  <QuickAddForm
                    key={request.nonce}
                    request={request}
                    data={data}
                    onSubmit={onSubmit}
                    onClose={() => onOpenChange(false)}
                    onHeaderPointerDown={(event) => dragControls.start(event)}
                  />
                </m.div>
              )}
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}

function QuickAddForm({
  request,
  data,
  onSubmit,
  onClose,
  onHeaderPointerDown,
}: {
  request: QuickAddRequest;
  data: QuickAddData;
  onSubmit: (entry: NewEntry) => void;
  onClose: () => void;
  onHeaderPointerDown?: (event: React.PointerEvent) => void;
}) {
  const t = useTranslations("quickAdd");
  const kinds = useTranslations("entryKinds");
  const methods = useTranslations("paymentMethods");
  const current = useLocale();
  const locale: Locale = isLocale(current) ? current : "pt-BR";
  const categoryName = useCategoryName();
  const fine = useMediaQuery(FINE_POINTER_QUERY);
  const [today] = useState(() => todayBusinessDate());
  const [draft, setDraft] = useState(() => initialDraft(request, data, locale, today));
  const [problem, setProblem] = useState<Problem>(null);
  const [view, setView] = useState<"main" | "categories">("main");
  const [typingDescription, setTypingDescription] = useState(false);
  const amountInput = useRef<HTMLInputElement>(null);
  const descriptionInput = useRef<HTMLInputElement>(null);
  const dateInput = useRef<HTMLInputElement>(null);

  const { accounts, categories, context } = data;
  const accountsById = useMemo(() => new Map(accounts.map((a) => [a.id, a])), [accounts]);
  const categoriesById = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);
  const account = draft.accountId ? accountsById.get(draft.accountId) : undefined;
  const currency = account?.currency ?? "BRL";
  const kind = draft.type === "transfer" ? null : draft.type;
  const kindContext = kind ? context[kind] : null;
  const category = draft.categoryId ? categoriesById.get(draft.categoryId) : undefined;
  // An empty field is "nothing typed yet": it gets the zero message, not "that looks wrong".
  const cents = fine ? (draft.text.trim() === "" ? 0 : parseAmountInput(draft.text)) : draft.cents;

  const patch = (next: Partial<Draft>) => {
    setProblem(null);
    setDraft((previous) => ({ ...previous, ...next }));
  };

  function changeType(type: EntryType) {
    const next = initialDraft({ type, nonce: 0 }, data, locale, today);
    setProblem(null);
    setView("main");
    setDraft((previous) => ({
      ...next,
      cents: previous.cents,
      text: previous.text,
      date: previous.date,
      description: previous.description,
    }));
  }

  function chooseCategory(id: string | null) {
    setView("main");
    if (draft.type !== "expense" || draft.choiceTouched || !id) {
      patch({ categoryId: id });
      return;
    }
    const remembered = resolveChoice(accounts, context.expense.byCategory[id]);
    patch({
      categoryId: id,
      ...(remembered && {
        paymentMethod: remembered.paymentMethod,
        accountId: remembered.accountId,
      }),
    });
  }

  function chooseRecent(recent: RecentEntry) {
    let choice: Partial<Draft> = {};
    if (recent.kind === "expense") {
      const resolved = resolveChoice(accounts, recent);
      if (resolved) choice = resolved;
    } else if (incomeAccounts(accounts).some((option) => option.id === recent.accountId)) {
      choice = { accountId: recent.accountId };
    }
    const fillAmount = recent.amountCents !== null && (cents ?? 0) === 0;
    patch({
      description: recent.description,
      categoryId: recent.categoryId,
      ...choice,
      choiceTouched: true,
      ...(fillAmount && {
        cents: recent.amountCents ?? 0,
        text: formatAmountInput(recent.amountCents ?? 0, locale),
      }),
    });
  }

  function choosePayment(choice: PaymentChoice) {
    patch({ ...choice, choiceTouched: true });
  }

  function press(key: KeypadKey) {
    setProblem(null);
    setDraft((previous) => ({ ...previous, cents: pressKeypad(previous.cents, key) }));
  }

  function save(again: boolean) {
    if (cents === null) {
      setProblem("invalid");
      amountInput.current?.focus();
      return;
    }
    if (cents === 0) {
      setProblem("zero");
      amountInput.current?.focus();
      return;
    }
    if (!draft.accountId) return;
    let entry: NewEntry;
    if (draft.type === "transfer") {
      if (!draft.toAccountId || draft.toAccountId === draft.accountId) {
        setProblem("sameAccount");
        return;
      }
      entry = {
        type: "transfer",
        fromAccountId: draft.accountId,
        toAccountId: draft.toAccountId,
        amountCents: cents,
        occurredOn: draft.date,
        description: draft.description.trim(),
      };
    } else {
      entry = {
        type: draft.type,
        accountId: draft.accountId,
        amountCents: cents,
        categoryId: draft.categoryId,
        paymentMethod: draft.type === "expense" ? draft.paymentMethod : null,
        occurredOn: draft.date,
        description: draft.description.trim(),
      };
    }
    onSubmit(entry);
    if (!again) {
      onClose();
      return;
    }
    // "+ Outra": keep type, date, method and account; start a fresh amount and description.
    setDraft((previous) => ({
      ...previous,
      cents: 0,
      text: "",
      description: "",
      categoryId: null,
    }));
    setTypingDescription(false);
    (fine ? amountInput.current : null)?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const target = event.target as HTMLElement;
    const typing = target.matches("input, textarea, select");
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      save(false);
      return;
    }
    if (typing) {
      if (event.key === "Enter" && target !== dateInput.current) {
        event.preventDefault();
        save(false);
      }
      return;
    }
    if (fine) return;
    if (/^[0-9]$/.test(event.key)) press(event.key as KeypadKey);
    else if (event.key === "Backspace") press("backspace");
    else if (event.key === "Enter" && !target.matches("button")) save(false);
    else return;
    event.preventDefault();
  }

  if (accounts.length === 0) {
    return (
      <div className="flex flex-col gap-4 px-4 pb-2 md:p-6">
        <Dialog.Title className="text-title-2">{t("title")}</Dialog.Title>
        <p className="text-body text-muted-foreground">{t("noAccounts")}</p>
        <Button variant="secondary" size="lg" onClick={onClose}>
          {t("close")}
        </Button>
      </div>
    );
  }

  const signed = draft.type === "expense" ? -(cents ?? 0) : (cents ?? 0);
  const sign = draft.type === "transfer" ? "never" : "always";
  const zero = formatMoney(money(0, currency), locale);
  const showKeypad = !fine && !typingDescription && view === "main";

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: the keyboard feeds the keypad, as on a calculator
    <div className="flex min-h-0 flex-1 flex-col" onKeyDown={onKeyDown}>
      <Dialog.Title className="sr-only">{t("title")}</Dialog.Title>
      {/* Header: type, amount and summary. On phones it is also where the sheet is dragged. */}
      <div
        className="flex shrink-0 flex-col gap-2 px-4 pt-1 pb-3 md:px-6 md:pt-6"
        onPointerDown={(event) => {
          if (!(event.target as HTMLElement).closest("button, input")) onHeaderPointerDown?.(event);
        }}
      >
        <Segmented
          label={t("type")}
          value={draft.type}
          onChange={changeType}
          options={(["expense", "income", "transfer"] as const).map((value) => ({
            value,
            label: kinds(value),
          }))}
        />
        <div className="flex min-h-16 items-center justify-center pt-2">
          {fine ? (
            <label className="flex w-full items-baseline justify-center gap-1">
              <span className="text-title-2 text-muted-foreground">
                {sign === "always" && (draft.type === "expense" ? "−" : "+")}
                {
                  formatMoneyParts(money(0, currency), locale).find((p) => p.type === "currency")
                    ?.value
                }
              </span>
              <span className="sr-only">{t("amount")}</span>
              <input
                ref={amountInput}
                data-autofocus
                inputMode="decimal"
                autoComplete="off"
                value={draft.text}
                onChange={(event) => patch({ text: event.target.value })}
                placeholder={formatAmountInput(0, locale)}
                aria-invalid={problem === "zero" || problem === "invalid"}
                aria-describedby={problem ? "quick-add-problem" : undefined}
                // Sized to its text, so the symbol stays right next to the number.
                style={{ width: `${Math.max(draft.text.length, 4) + 0.5}ch` }}
                className="max-w-full bg-transparent text-[2.75rem] leading-[3.25rem] font-semibold tracking-tight tabular-nums outline-none placeholder:text-muted-foreground/60"
              />
            </label>
          ) : (
            <button
              type="button"
              data-autofocus
              onClick={() => {
                setTypingDescription(false);
                descriptionInput.current?.blur();
              }}
              aria-describedby={problem ? "quick-add-problem" : undefined}
              className="flex items-center rounded-lg px-2 outline-none focus-visible:outline-2 focus-visible:outline-ring"
            >
              <span className="sr-only">{t("amount")}: </span>
              <Money
                cents={signed}
                currency={currency}
                sign={sign}
                size="hero"
                className="text-[2.75rem] leading-[3.25rem] tracking-tight"
              />
              <span
                aria-hidden
                className={cn(
                  "ml-1 h-10 w-0.5 rounded-full bg-primary",
                  showKeypad ? "caret-blink calm:animate-none" : "opacity-0",
                )}
              />
            </button>
          )}
        </div>
        <p
          id="quick-add-problem"
          aria-live="polite"
          className={cn("text-center text-body-sm text-danger", !problem && "sr-only")}
        >
          {problem === "zero" && t("zero", { zero })}
          {problem === "invalid" && t("amountInvalid")}
          {problem === "sameAccount" && t("sameAccount")}
        </p>
        <Summary
          draft={draft}
          category={category}
          account={account}
          toAccount={draft.toAccountId ? accountsById.get(draft.toAccountId) : undefined}
          categoryName={categoryName}
          methodName={(method) => methods(method)}
        />
      </div>

      {/* Middle: scrolls on short phones while the amount and the keypad stay put. */}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain border-t border-border px-4 py-3 md:px-6">
        {view === "categories" && kind ? (
          <div className="flex flex-col gap-3">
            <Button variant="ghost" className="self-start px-2" onClick={() => setView("main")}>
              <ArrowLeft aria-hidden />
              {t("back")}
            </Button>
            <CategoryList
              categories={categories}
              kind={kind}
              selectedId={draft.categoryId}
              onSelect={chooseCategory}
              allowNone
              autoFocus={fine}
            />
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {kindContext && kindContext.recents.length > 0 && (
              <Section title={t("recents")}>
                <ChipRow className="md:[&>*:nth-child(n+7)]:hidden">
                  {kindContext.recents.map((recent) => {
                    const recentCategory = recent.categoryId
                      ? categoriesById.get(recent.categoryId)
                      : undefined;
                    const look = categoryLook(recentCategory);
                    return (
                      <Chip key={recent.key} onClick={() => chooseRecent(recent)}>
                        <look.Icon style={{ color: look.foreground }} aria-hidden />
                        {recent.description || categoryName(recentCategory)}
                        {recent.amountCents !== null && (
                          <span className="font-normal text-muted-foreground">
                            {formatMoney(money(recent.amountCents, recent.currency), locale)}
                          </span>
                        )}
                      </Chip>
                    );
                  })}
                </ChipRow>
              </Section>
            )}

            {kind && (
              <Section title={t("categories")}>
                <CategoryTiles
                  categories={categories}
                  kind={kind}
                  topIds={kindContext?.topCategoryIds ?? []}
                  selectedId={draft.categoryId}
                  onSelect={(id) => chooseCategory(id === draft.categoryId ? null : id)}
                  onAll={() => setView("categories")}
                  allLabel={t("allCategories")}
                  categoryName={categoryName}
                />
              </Section>
            )}

            {draft.type === "expense" && (
              <ExpensePayment
                accounts={accounts}
                draft={draft}
                onChoose={choosePayment}
                title={t("payment")}
                accountTitle={t("account")}
                methodName={(method) => methods(method)}
              />
            )}

            {draft.type === "income" && (
              <Section title={t("account")}>
                <AccountChips
                  accounts={incomeAccounts(accounts)}
                  selectedId={draft.accountId}
                  onSelect={(id) => patch({ accountId: id, choiceTouched: true })}
                />
              </Section>
            )}

            {draft.type === "transfer" && (
              <>
                <Section title={t("from")}>
                  <AccountChips
                    accounts={accounts}
                    selectedId={draft.accountId}
                    onSelect={(id) => {
                      const targets = transferTargets(accounts, id);
                      const keep = targets.some((target) => target.id === draft.toAccountId);
                      patch({
                        accountId: id,
                        toAccountId: keep ? draft.toAccountId : (targets[0]?.id ?? null),
                      });
                    }}
                  />
                </Section>
                <Section title={t("to")}>
                  {transferTargets(accounts, draft.accountId).length > 0 ? (
                    <AccountChips
                      accounts={transferTargets(accounts, draft.accountId)}
                      selectedId={draft.toAccountId}
                      onSelect={(id) => patch({ toAccountId: id })}
                    />
                  ) : (
                    <p className="text-body-sm text-muted-foreground">{t("noDestination")}</p>
                  )}
                </Section>
              </>
            )}

            <Section title={t("date")}>
              <ChipRow>
                <Chip selected={draft.date === today} onClick={() => patch({ date: today })}>
                  {t("today")}
                </Chip>
                <Chip
                  selected={draft.date === addDays(today, -1)}
                  onClick={() => patch({ date: addDays(today, -1) })}
                >
                  {t("yesterday")}
                </Chip>
                <Chip
                  selected={draft.date !== today && draft.date !== addDays(today, -1)}
                  onClick={() => {
                    const input = dateInput.current;
                    if (!input) return;
                    try {
                      input.showPicker();
                    } catch {
                      input.focus();
                    }
                  }}
                >
                  <CalendarDays aria-hidden />
                  {draft.date !== today && draft.date !== addDays(today, -1)
                    ? formatDayMonth(draft.date, locale)
                    : t("otherDate")}
                </Chip>
                <input
                  ref={dateInput}
                  type="date"
                  tabIndex={-1}
                  aria-label={t("otherDate")}
                  value={draft.date}
                  onChange={(event) => event.target.value && patch({ date: event.target.value })}
                  className="pointer-events-none absolute size-px opacity-0"
                />
              </ChipRow>
            </Section>

            <label className="block">
              <span className="sr-only">{t("description")}</span>
              <input
                ref={descriptionInput}
                value={draft.description}
                maxLength={200}
                enterKeyHint="done"
                onChange={(event) => patch({ description: event.target.value })}
                onFocus={() => setTypingDescription(true)}
                onBlur={() => setTypingDescription(false)}
                placeholder={t("description")}
                className="h-11 w-full rounded-lg border border-input bg-card px-3 text-body outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring dark:bg-muted"
              />
            </label>
          </div>
        )}
      </div>

      {/* Bottom: keypad (phones) and the save buttons, pinned. */}
      <div className="flex shrink-0 flex-col gap-3 border-t border-border px-4 pt-3 md:px-6 md:pb-6">
        {showKeypad && <Keypad onKey={press} label={t("keypad")} backspaceLabel={t("backspace")} />}
        <div className="flex gap-2">
          <Button
            variant="secondary"
            size="lg"
            className="px-4"
            aria-label={t("anotherLabel")}
            onClick={() => save(true)}
          >
            <Plus aria-hidden />
            {t("another")}
          </Button>
          <Button size="lg" className="flex-1" onClick={() => save(false)}>
            {t("submit", { type: draft.type })}
          </Button>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-1">
      <h3 className="text-caption font-semibold text-muted-foreground">{title}</h3>
      {children}
    </section>
  );
}

function ChipRow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "scrollbar-none relative -mx-4 flex gap-2 overflow-x-auto px-4 md:-mx-6 md:flex-wrap md:overflow-visible md:px-6",
        className,
      )}
    >
      {children}
    </div>
  );
}

function Summary({
  draft,
  category,
  account,
  toAccount,
  categoryName,
  methodName,
}: {
  draft: Draft;
  category: CategoryOption | undefined;
  account: AccountOption | undefined;
  toAccount: AccountOption | undefined;
  categoryName: (category: CategoryOption | null | undefined) => string;
  methodName: (method: PaymentMethod) => string;
}) {
  if (draft.type === "transfer") {
    return (
      <p className="text-center text-body-sm text-muted-foreground">
        {account?.name} → {toAccount?.name ?? "…"}
      </p>
    );
  }
  const detail =
    draft.type === "expense" && draft.paymentMethod
      ? draft.paymentMethod === "credit"
        ? account?.name
        : methodName(draft.paymentMethod)
      : account?.name;
  return (
    <p className="flex items-center justify-center gap-2 text-body-sm text-muted-foreground">
      <IconChip look={categoryLook(category)} size="sm" className="size-6 [&_svg]:size-3.5" />
      <span className="text-foreground">{categoryName(category)}</span>
      {detail && <span aria-hidden>·</span>}
      {detail && <span>{detail}</span>}
    </p>
  );
}

function CategoryTiles({
  categories,
  kind,
  topIds,
  selectedId,
  onSelect,
  onAll,
  allLabel,
  categoryName,
}: {
  categories: readonly CategoryOption[];
  kind: "expense" | "income";
  topIds: readonly string[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onAll: () => void;
  allLabel: string;
  categoryName: (category: CategoryOption | null | undefined) => string;
}) {
  const tiles = useMemo(() => {
    const ofKind = categories.filter((category) => category.kind === kind);
    const byId = new Map(ofKind.map((category) => [category.id, category]));
    const ordered = [
      ...topIds.flatMap((id) => byId.get(id) ?? []),
      ...ofKind.filter((category) => !topIds.includes(category.id)),
    ].slice(0, TOP_CATEGORIES);
    const selected = selectedId ? byId.get(selectedId) : undefined;
    if (selected && !ordered.includes(selected)) {
      return [selected, ...ordered.slice(0, TOP_CATEGORIES - 1)];
    }
    return ordered;
  }, [categories, kind, topIds, selectedId]);

  return (
    <div className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-4 md:overflow-visible md:px-0">
      {tiles.map((category) => (
        <Tile
          key={category.id}
          selected={category.id === selectedId}
          onClick={() => onSelect(category.id)}
          label={categoryName(category)}
        >
          <IconChip look={categoryLook(category)} />
        </Tile>
      ))}
      <Tile onClick={onAll} label={allLabel}>
        <span className="grid size-10 place-items-center rounded-full bg-muted text-muted-foreground">
          <ChevronRight className="size-5" aria-hidden />
        </span>
      </Tile>
    </div>
  );
}

function Tile({
  selected,
  onClick,
  label,
  children,
}: {
  selected?: boolean;
  onClick: () => void;
  label: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "flex w-20 shrink-0 flex-col items-center gap-1 rounded-lg px-1 py-2 text-center text-caption ring-1 ring-transparent outline-none transition-transform duration-(--duration-fast) ease-out focus-visible:outline-2 focus-visible:outline-ring active:scale-[0.96] calm:active:scale-100 md:w-auto",
        selected ? "bg-accent text-primary ring-2 ring-primary" : "hover:bg-accent",
      )}
    >
      {children}
      <span className="line-clamp-2 min-h-9 leading-[1.125rem]">{label}</span>
    </button>
  );
}

function AccountChips({
  accounts,
  selectedId,
  onSelect,
}: {
  accounts: readonly AccountOption[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  return (
    <ChipRow>
      {accounts.map((account) => (
        <Chip
          key={account.id}
          selected={account.id === selectedId}
          onClick={() => onSelect(account.id)}
        >
          {account.name}
          {account.currency === "USD" && <span className="text-fx">US$</span>}
        </Chip>
      ))}
    </ChipRow>
  );
}

function ExpensePayment({
  accounts,
  draft,
  onChoose,
  title,
  accountTitle,
  methodName,
}: {
  accounts: readonly AccountOption[];
  draft: Draft;
  onChoose: (choice: PaymentChoice) => void;
  title: string;
  accountTitle: string;
  methodName: (method: PaymentMethod) => string;
}) {
  const options = paymentOptions(accounts);
  const method = draft.paymentMethod;
  const sources = method && method !== "credit" ? accountsForMethod(accounts, method) : [];
  return (
    <>
      <Section title={title}>
        <ChipRow>
          {options.map((option) => {
            const selected = option.card
              ? method === "credit" && draft.accountId === option.card.id
              : method === option.paymentMethod;
            return (
              <Chip
                key={option.key}
                selected={selected}
                onClick={() => {
                  const choice = option.card
                    ? { paymentMethod: "credit" as const, accountId: option.card.id }
                    : resolveChoice(accounts, {
                        paymentMethod: option.paymentMethod,
                        accountId: draft.accountId ?? undefined,
                      });
                  if (choice) onChoose(choice);
                }}
              >
                {option.card ? option.card.name : methodName(option.paymentMethod)}
              </Chip>
            );
          })}
        </ChipRow>
      </Section>
      {method && sources.length > 1 && (
        <Section title={accountTitle}>
          <AccountChips
            accounts={sources}
            selectedId={draft.accountId}
            onSelect={(accountId) => onChoose({ paymentMethod: method, accountId })}
          />
        </Section>
      )}
    </>
  );
}
