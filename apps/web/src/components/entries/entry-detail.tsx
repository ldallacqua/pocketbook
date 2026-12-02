"use client";

import {
  formatAmountInput,
  isLocale,
  type Locale,
  PAYMENT_METHODS,
  type PaymentMethod,
  parseAmountInput,
  type TransactionDetail,
  type UpdateTransactionInput,
} from "@pocketbook/core";
import { ArrowLeft, ChevronRight, Copy, Pencil, Trash2, X } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Dialog } from "radix-ui";
import { type ReactNode, useEffect, useId, useState } from "react";
import { deleteEntry, undoEntryOperation, updateEntry } from "@/app/(app)/transactions/actions";
import { Money } from "@/components/money";
import { useQuickAdd } from "@/components/quick-add/context";
import { showToast } from "@/components/toast/store";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { formatDate, formatInstant } from "@/lib/dates";
import {
  type AccountOption,
  type CategoryOption,
  useCategoryName,
  useEntryTitle,
} from "@/lib/entries";
import { DESKTOP_QUERY, useMediaQuery } from "@/lib/use-media-query";
import { cn } from "@/lib/utils";
import { CategoryList } from "./category-list";
import { categoryLook, entryLook, IconChip } from "./entry-icon";
import { amountOf, signOf, toneOf } from "./entry-row";

type Variant = "layer" | "panel" | "page";

const fieldClass =
  "h-11 w-full rounded-lg border border-input bg-card px-3 text-body outline-none focus-visible:outline-2 focus-visible:outline-ring aria-invalid:border-danger dark:bg-muted";

/**
 * One entry, to read and to fix (design §6.4): amount, description, category (tap to change),
 * date, account and method, note, who noted it; Editar turns the fields into inputs in place.
 */
export function EntryDetail({
  detail,
  accounts,
  categories,
  closeHref,
  variant,
}: {
  detail: TransactionDetail | null;
  accounts: AccountOption[];
  categories: CategoryOption[];
  closeHref: string;
  variant: Variant;
}) {
  const t = useTranslations("detail");
  const router = useRouter();
  const params = useSearchParams();
  const desktop = useMediaQuery(DESKTOP_QUERY);
  const [editing, setEditing] = useState(params.get("edit") === "1");
  // Beside the list on desktop the layer is a panel.
  const mode: Variant = variant === "layer" && desktop ? "panel" : variant;

  // The layer and the panel always sit on top of the list in history (rows swap the panel with a
  // replace), so they close with back: no fetch, and the list comes back as it was left. A push
  // here could also be dropped by the router while a revalidation's prefetch is still in flight.
  const close = () => {
    if (mode === "page") router.push(closeHref as Route, { scroll: false });
    else router.back();
  };

  useEffect(() => {
    if (mode === "page") return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !document.querySelector("[role=dialog], [role=menu]")) {
        close();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  });

  const top = (
    <div className="flex items-center justify-between gap-2">
      {mode === "panel" ? (
        <span />
      ) : mode === "layer" ? (
        <Button variant="ghost" className="-ml-2 px-2" onClick={close}>
          <ArrowLeft aria-hidden />
          {t("back")}
        </Button>
      ) : (
        <Button asChild variant="ghost" className="-ml-2 px-2">
          <Link href={closeHref as Route}>
            <ArrowLeft aria-hidden />
            {t("back")}
          </Link>
        </Button>
      )}
      {mode === "panel" && (
        <Button variant="ghost" size="icon" onClick={close} aria-label={t("close")}>
          <X aria-hidden />
        </Button>
      )}
    </div>
  );

  if (!detail) {
    return (
      <div className="flex flex-col gap-4">
        {top}
        <div className="flex flex-col items-center gap-3 py-10 text-center">
          <h2 className="font-display text-title-2">{t("notFoundTitle")}</h2>
          <p className="text-body text-muted-foreground">{t("notFoundBody")}</p>
          <Button asChild variant="secondary">
            <Link href="/transactions">{t("notFoundLink")}</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {top}
      {editing ? (
        <EditForm
          detail={detail}
          accounts={accounts}
          categories={categories}
          onDone={() => setEditing(false)}
        />
      ) : (
        <ReadView
          detail={detail}
          accounts={accounts}
          categories={categories}
          onEdit={() => setEditing(true)}
          onDeleted={close}
        />
      )}
    </div>
  );
}

function useUndoToast() {
  const t = useTranslations("toast");
  return (message: string, operationId: string, afterUndo?: () => void) =>
    showToast({
      message,
      action: {
        label: t("undo"),
        onClick: async () => {
          const undone = await undoEntryOperation(operationId).catch(() => null);
          if (undone?.ok) afterUndo?.();
          showToast({
            tone: undone?.ok ? "info" : "error",
            message: undone?.ok
              ? t("undone")
              : undone?.code === "already_undone"
                ? t("alreadyUndone")
                : t("undoConflict"),
          });
        },
      },
    });
}

function ReadView({
  detail,
  accounts,
  categories,
  onEdit,
  onDeleted,
}: {
  detail: TransactionDetail;
  accounts: AccountOption[];
  categories: CategoryOption[];
  onEdit: () => void;
  onDeleted: () => void;
}) {
  const t = useTranslations("detail");
  const toastT = useTranslations("toast");
  const methods = useTranslations("paymentMethods");
  const current = useLocale();
  const locale: Locale = isLocale(current) ? current : "pt-BR";
  const quickAdd = useQuickAdd();
  const categoryName = useCategoryName();
  const entryTitle = useEntryTitle();
  const undoToast = useUndoToast();
  const [picking, setPicking] = useState(false);
  const [busy, setBusy] = useState(false);

  const { transaction: entry, counterpart, createdBy } = detail;
  const category = categories.find((option) => option.id === entry.categoryId);
  const account = accounts.find((option) => option.id === entry.accountId);
  const other = counterpart
    ? accounts.find((option) => option.id === counterpart.accountId)
    : undefined;
  const outgoing = entry.amountCents < 0;
  const categorized = entry.kind === "income" || entry.kind === "expense";
  const recorded = formatInstant(entry.createdAt, locale);

  async function changeCategory(categoryId: string | null) {
    setPicking(false);
    if (categoryId === entry.categoryId) return;
    const result = await updateEntry({ id: entry.id, categoryId }).catch(() => null);
    if (!result?.ok) {
      showToast({ tone: "error", message: toastT("notSaved") });
      return;
    }
    const chosen = categories.find((option) => option.id === categoryId);
    undoToast(toastT("categoryChanged", { category: categoryName(chosen) }), result.operationId);
  }

  async function remove() {
    // Close first: nothing waits on the server, and the list (where the undo toast belongs) is
    // already back when the deletion lands.
    setBusy(true);
    onDeleted();
    const result = await deleteEntry(entry.id).catch(() => null);
    setBusy(false);
    if (!result?.ok) {
      showToast({ tone: "error", message: toastT("notSaved") });
      return;
    }
    undoToast(toastT("deleted"), result.operationId);
  }

  function duplicate() {
    if (entry.kind === "transfer") {
      quickAdd.open("transfer", {
        amountCents: Math.abs(entry.amountCents),
        accountId: outgoing ? entry.accountId : counterpart?.accountId,
        toAccountId: outgoing ? counterpart?.accountId : entry.accountId,
        description: entry.description,
      });
    } else if (categorized) {
      quickAdd.open(entry.kind as "income" | "expense", {
        amountCents: Math.abs(entry.amountCents),
        categoryId: entry.categoryId,
        paymentMethod: entry.paymentMethod,
        accountId: entry.accountId,
        description: entry.description,
      });
    }
  }

  return (
    <>
      <div className="flex flex-col items-start gap-3">
        <IconChip look={entryLook(entry, category)} className="size-12 [&_svg]:size-6" />
        <Money
          cents={amountOf(entry)}
          currency={entry.currency}
          tone={toneOf(entry)}
          sign={signOf(entry)}
          size="hero"
          className="text-foreground"
        />
        <h2 className="text-title-2 break-words">{entryTitle(entry, category)}</h2>
      </div>

      <dl className="flex flex-col divide-y divide-border border-y border-border">
        {categorized && (
          <Field label={t("category")}>
            <button
              type="button"
              onClick={() => setPicking(true)}
              className="-mr-2 flex min-h-11 items-center gap-2 rounded-lg px-2 outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
            >
              <IconChip look={categoryLook(category)} size="sm" />
              {categoryName(category)}
              <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
            </button>
          </Field>
        )}
        <Field label={t("date")}>{formatDate(entry.occurredOn, locale)}</Field>
        {entry.kind === "transfer" ? (
          <>
            <Field label={t("from")}>{(outgoing ? account : other)?.name}</Field>
            <Field label={t("to")}>{(outgoing ? other : account)?.name}</Field>
          </>
        ) : (
          <Field label={t("account")}>{account?.name}</Field>
        )}
        {entry.kind === "expense" && (
          <Field label={t("payment")}>
            {entry.paymentMethod ? methods(entry.paymentMethod) : t("noMethod")}
          </Field>
        )}
        <Field label={t("notes")}>
          <span className="whitespace-pre-wrap">{entry.notes || "—"}</span>
        </Field>
      </dl>

      <p className="text-caption text-muted-foreground">
        {t("recordedBy", {
          actor: createdBy === "mcp_token" ? "mcp" : (createdBy ?? "system"),
          date: recorded.date,
          time: recorded.time,
        })}
      </p>

      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={onEdit}>
          <Pencil aria-hidden />
          {t("edit")}
        </Button>
        {entry.kind !== "adjustment" && (
          <Button variant="secondary" onClick={duplicate}>
            <Copy aria-hidden />
            {t("duplicate")}
          </Button>
        )}
      </div>
      <Button
        variant="ghost"
        className="self-start px-2 text-danger"
        onClick={remove}
        disabled={busy}
      >
        <Trash2 aria-hidden />
        {t("delete")}
      </Button>

      {categorized && (
        <CategoryPicker
          open={picking}
          onOpenChange={setPicking}
          title={t("category")}
          categories={categories}
          kind={entry.kind as "income" | "expense"}
          selectedId={entry.categoryId}
          onSelect={changeCategory}
        />
      )}
    </>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-h-13 items-center justify-between gap-4 py-1">
      <dt className="text-body-sm text-muted-foreground">{label}</dt>
      <dd className="min-w-0 text-right text-body">{children}</dd>
    </div>
  );
}

function CategoryPicker({
  open,
  onOpenChange,
  title,
  categories,
  kind,
  selectedId,
  onSelect,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  categories: CategoryOption[];
  kind: "income" | "expense";
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-60 bg-overlay" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-x-0 bottom-0 z-70 flex max-h-[80dvh] flex-col gap-3 overflow-y-auto rounded-t-sheet bg-card p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-e3 outline-none menu-in md:inset-x-0 md:top-[12vh] md:bottom-auto md:mx-auto md:w-[440px] md:rounded-xl md:border md:border-border"
        >
          <Dialog.Title className="text-title-3">{title}</Dialog.Title>
          <CategoryList
            categories={categories}
            kind={kind}
            selectedId={selectedId}
            onSelect={onSelect}
            allowNone
          />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function EditForm({
  detail,
  accounts,
  categories,
  onDone,
}: {
  detail: TransactionDetail;
  accounts: AccountOption[];
  categories: CategoryOption[];
  onDone: () => void;
}) {
  const t = useTranslations("detail");
  const kinds = useTranslations("entryKinds");
  const methods = useTranslations("paymentMethods");
  const toastT = useTranslations("toast");
  const current = useLocale();
  const locale: Locale = isLocale(current) ? current : "pt-BR";
  const categoryName = useCategoryName();
  const undoToast = useUndoToast();
  const id = useId();
  const entry = detail.transaction;
  const categorized = entry.kind === "income" || entry.kind === "expense";

  const [kind, setKind] = useState(entry.kind);
  const [amount, setAmount] = useState(formatAmountInput(entry.amountCents, locale));
  const [description, setDescription] = useState(entry.description);
  const [categoryId, setCategoryId] = useState(entry.categoryId);
  const [occurredOn, setOccurredOn] = useState(entry.occurredOn);
  const [accountId, setAccountId] = useState(entry.accountId);
  const [method, setMethod] = useState<PaymentMethod | "">(entry.paymentMethod ?? "");
  const [notes, setNotes] = useState(entry.notes ?? "");
  const [problem, setProblem] = useState<"invalid" | "zero" | "failed" | null>(null);
  const [picking, setPicking] = useState(false);
  const [saving, setSaving] = useState(false);

  const sameCurrency = accounts.filter((option) => option.currency === entry.currency);
  const category = categories.find((option) => option.id === categoryId);

  async function save() {
    const cents = amount.trim() === "" ? 0 : parseAmountInput(amount);
    if (cents === null) return setProblem("invalid");
    if (cents === 0) return setProblem("zero");
    const sign = entry.kind === "adjustment" && entry.amountCents < 0 ? -1 : 1;
    const input: UpdateTransactionInput = {
      id: entry.id,
      amountCents: sign * cents,
      occurredOn,
      description: description.trim(),
      notes: notes.trim(),
    };
    if (categorized) {
      if (kind !== entry.kind) input.kind = kind as "income" | "expense";
      input.categoryId = categoryId;
      if (accountId !== entry.accountId) input.accountId = accountId;
    }
    if (kind === "expense") input.paymentMethod = method || null;
    else if (entry.kind === "expense") input.paymentMethod = null;

    setSaving(true);
    const result = await updateEntry(input).catch(() => null);
    setSaving(false);
    if (!result?.ok) return setProblem("failed");
    undoToast(t("saved"), result.operationId);
    onDone();
  }

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        void save();
      }}
    >
      {categorized && (
        <Segmented
          label={t("kind")}
          value={kind as "income" | "expense"}
          onChange={(next) => {
            setKind(next);
            if (category && category.kind !== next) setCategoryId(null);
          }}
          options={(["expense", "income"] as const).map((value) => ({
            value,
            label: kinds(value),
          }))}
        />
      )}
      <Labeled label={t("amount")} htmlFor={`${id}-amount`}>
        <input
          id={`${id}-amount`}
          inputMode="decimal"
          autoComplete="off"
          value={amount}
          onChange={(event) => {
            setProblem(null);
            setAmount(event.target.value);
          }}
          aria-invalid={problem === "invalid" || problem === "zero"}
          aria-describedby={problem ? `${id}-problem` : undefined}
          className={cn(fieldClass, "text-money-row")}
        />
      </Labeled>
      <Labeled label={t("description")} htmlFor={`${id}-description`}>
        <input
          id={`${id}-description`}
          value={description}
          maxLength={200}
          onChange={(event) => setDescription(event.target.value)}
          className={fieldClass}
        />
      </Labeled>
      {categorized && (
        <div className="flex flex-col gap-1">
          <span className="text-label">{t("category")}</span>
          <button
            type="button"
            onClick={() => setPicking(true)}
            className={cn(fieldClass, "flex items-center gap-2 text-left")}
          >
            <IconChip look={categoryLook(category)} size="sm" className="size-7" />
            <span className="flex-1">{categoryName(category)}</span>
            <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
          </button>
        </div>
      )}
      <Labeled label={t("date")} htmlFor={`${id}-date`}>
        <input
          id={`${id}-date`}
          type="date"
          required
          value={occurredOn}
          onChange={(event) => event.target.value && setOccurredOn(event.target.value)}
          className={fieldClass}
        />
      </Labeled>
      {categorized && (
        <Labeled label={t("account")} htmlFor={`${id}-account`}>
          <select
            id={`${id}-account`}
            value={accountId}
            onChange={(event) => setAccountId(event.target.value)}
            className={fieldClass}
          >
            {sameCurrency.map((option) => (
              <option key={option.id} value={option.id}>
                {option.name}
              </option>
            ))}
          </select>
        </Labeled>
      )}
      {kind === "expense" && (
        <Labeled label={t("payment")} htmlFor={`${id}-method`}>
          <select
            id={`${id}-method`}
            value={method}
            onChange={(event) => setMethod(event.target.value as PaymentMethod | "")}
            className={fieldClass}
          >
            <option value="">{t("noMethod")}</option>
            {PAYMENT_METHODS.map((value) => (
              <option key={value} value={value}>
                {methods(value)}
              </option>
            ))}
          </select>
        </Labeled>
      )}
      <Labeled label={t("notes")} htmlFor={`${id}-notes`}>
        <textarea
          id={`${id}-notes`}
          value={notes}
          maxLength={2000}
          rows={3}
          placeholder={t("notesPlaceholder")}
          onChange={(event) => setNotes(event.target.value)}
          className={cn(fieldClass, "h-auto py-2")}
        />
      </Labeled>
      {problem && (
        <p id={`${id}-problem`} role="alert" className="text-body-sm text-danger">
          {problem === "invalid"
            ? t("amountInvalid")
            : problem === "zero"
              ? t("amountZero")
              : toastT("notSaved")}
        </p>
      )}
      <div className="flex gap-2">
        <Button type="submit" disabled={saving}>
          {t("save")}
        </Button>
        <Button type="button" variant="ghost" onClick={onDone}>
          {t("cancel")}
        </Button>
      </div>
      {categorized && (
        <CategoryPicker
          open={picking}
          onOpenChange={setPicking}
          title={t("category")}
          categories={categories}
          kind={kind as "income" | "expense"}
          selectedId={categoryId}
          onSelect={(next) => {
            setCategoryId(next);
            setPicking(false);
          }}
        />
      )}
    </form>
  );
}

function Labeled({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={htmlFor} className="text-label">
        {label}
      </label>
      {children}
    </div>
  );
}
