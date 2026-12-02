"use client";

import type { ListedTransaction } from "@pocketbook/core";
import { Copy, Ellipsis, Pencil, Trash2 } from "lucide-react";
import { animate, m, type PanInfo, useMotionValue, useTransform } from "motion/react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { type Ref, useRef } from "react";
import { Money, type MoneyTone } from "@/components/money";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/menu";
import type { AccountOption, CategoryOption } from "@/lib/entries";
import { useReducedMotionPreference } from "@/lib/motion/provider";
import { duration, ease, instantSnap, savedHighlight, spring } from "@/lib/motion/tokens";
import { cn } from "@/lib/utils";
import { entryLook, IconChip } from "./entry-icon";

export type ListRow = ListedTransaction & {
  /** React key: stays the same from the optimistic row to the saved one. */
  key: string;
  /** Set while the quick-add save is in flight or failed. */
  pending?: "saving" | "failed" | "saved";
};

export type RowActions = {
  onEdit: (row: ListRow) => void;
  onDuplicate: (row: ListRow) => void;
  onDelete: (row: ListRow) => void;
};

export type RowView = {
  title: string;
  category: CategoryOption | undefined;
  account: AccountOption | undefined;
  counterpart: AccountOption | undefined;
  categoryLabel: string;
  href: string;
};

/** Revealed actions: two 72px buttons (motion M5). */
const ACTIONS_WIDTH = 144;
const OPEN_THRESHOLD = 0.4 * ACTIONS_WIDTH;
/** A swipe past 70% of the row deletes it outright. */
const DELETE_FRACTION = 0.7;
/** A fast fling (px/s) to the left deletes too. */
const FLING_VELOCITY = 1500;

export function toneOf(row: Pick<ListRow, "kind" | "amountCents">): MoneyTone {
  if (row.kind === "income") return "income";
  if (row.kind === "transfer") return "transfer";
  return row.kind === "expense" ? "expense" : "neutral";
}

/** Sign shown in rows: + and − for income, expenses and adjustments; none for transfers. */
export const signOf = (row: Pick<ListRow, "kind">) =>
  row.kind === "transfer" ? "never" : "always";

/** Transfers show their size, without a direction sign. */
export const amountOf = (row: Pick<ListRow, "kind" | "amountCents">) =>
  row.kind === "transfer" ? Math.abs(row.amountCents) : row.amountCents;

function Secondary({ row, view }: { row: ListRow; view: RowView }) {
  const t = useTranslations("transactions");
  return (
    <span className="flex min-w-0 items-center gap-3 text-body-sm text-muted-foreground">
      {row.kind === "transfer" ? (
        <span className="truncate">
          {t("transferRoute", {
            from: view.account?.name ?? "",
            to: view.counterpart?.name ?? "",
          })}
        </span>
      ) : (
        <>
          <span className="truncate">{view.categoryLabel}</span>
          <span className="truncate">{view.account?.name}</span>
        </>
      )}
      {row.source === "mcp" && (
        <span className="shrink-0 rounded-sm bg-muted px-1.5 text-caption">{t("assistant")}</span>
      )}
      {row.pending === "failed" && (
        <span className="shrink-0 rounded-sm bg-danger-surface px-1.5 text-caption text-danger">
          {t("notSaved")}
        </span>
      )}
    </span>
  );
}

/** The tint over a row that was just saved, fading out over 1.2 s (motion M6). */
function SavedTint({ active }: { active: boolean }) {
  const reduced = useReducedMotionPreference();
  return (
    <m.span
      aria-hidden
      className="pointer-events-none absolute inset-0 bg-accent"
      initial={false}
      animate={{ opacity: active ? 1 : 0 }}
      transition={
        active
          ? { duration: duration.instant }
          : reduced
            ? { duration: duration.instant, delay: savedHighlight.duration }
            : { duration: savedHighlight.duration, ease: ease.out }
      }
    />
  );
}

function RowMenuItems({
  row,
  actions,
  Item,
}: {
  row: ListRow;
  actions: RowActions;
  Item: typeof ContextMenuItem | typeof DropdownMenuItem;
}) {
  const t = useTranslations("transactions");
  return (
    <>
      <Item onSelect={() => actions.onEdit(row)}>
        <Pencil aria-hidden />
        {t("edit")}
      </Item>
      {row.kind !== "adjustment" && (
        <Item onSelect={() => actions.onDuplicate(row)}>
          <Copy aria-hidden />
          {t("duplicate")}
        </Item>
      )}
      <Item tone="danger" onSelect={() => actions.onDelete(row)}>
        <Trash2 aria-hidden />
        {t("delete")}
      </Item>
    </>
  );
}

/**
 * A row of the phone list (design §6.3): 64px, icon chip, title, category and account, amount.
 * Swipe left reveals Editar and Excluir; a long swipe deletes (motion M5). Long-press (touch) or
 * right-click opens the same actions in a menu, so nothing depends on the gesture.
 */
export function EntryRow({
  row,
  view,
  actions,
  ref,
}: {
  row: ListRow;
  view: RowView;
  actions: RowActions;
  ref?: Ref<HTMLLIElement>;
}) {
  const t = useTranslations("transactions");
  const reduced = useReducedMotionPreference();
  const x = useMotionValue(0);
  const container = useRef<HTMLDivElement>(null);
  const dragged = useRef(false);
  const progress = useTransform(x, [-ACTIONS_WIDTH, 0], [1, 0], { clamp: true });
  const actionScale = useTransform(progress, [0, 1], [reduced ? 1 : 0.8, 1]);
  const interactive = !row.pending;
  const snap = reduced ? { duration: duration.instant } : spring.snappy;

  function onDragEnd(_: unknown, info: PanInfo) {
    const width = container.current?.offsetWidth ?? 0;
    const offset = x.get();
    if (offset < -width * DELETE_FRACTION || info.velocity.x < -FLING_VELOCITY) {
      animate(x, -width, snap);
      actions.onDelete(row);
    } else if (offset < -OPEN_THRESHOLD) {
      animate(x, -ACTIONS_WIDTH, snap);
    } else {
      animate(x, 0, snap);
    }
  }

  const content = (
    <>
      <IconChip look={entryLook(row, view.category)} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-title-3">{view.title}</span>
        <Secondary row={row} view={view} />
      </span>
      <Money
        cents={amountOf(row)}
        currency={row.currency}
        tone={toneOf(row)}
        sign={signOf(row)}
        className={cn(row.pending === "saving" && "opacity-70")}
      />
    </>
  );

  return (
    <m.li
      ref={ref}
      layout="position"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{
        opacity: 0,
        x: -24,
        transition: reduced ? { duration: duration.fast } : spring.snappy,
      }}
      transition={reduced ? { duration: duration.fast } : spring.smooth}
      data-entry-id={row.pending ? undefined : row.id}
      className="relative"
    >
      <ContextMenu>
        <ContextMenuTrigger asChild disabled={!interactive}>
          <div ref={container} className="relative overflow-hidden">
            {interactive && (
              // The buttons repeat the menu's actions for the gesture; the menu is the accessible path.
              <div className="absolute inset-y-0 right-0 flex" aria-hidden>
                <m.button
                  type="button"
                  tabIndex={-1}
                  style={{ scale: actionScale, opacity: progress }}
                  onClick={() => actions.onEdit(row)}
                  className="flex w-[72px] flex-col items-center justify-center gap-1 bg-secondary text-caption font-semibold text-secondary-foreground"
                >
                  <Pencil className="size-5" aria-hidden />
                  {t("edit")}
                </m.button>
                <m.button
                  type="button"
                  tabIndex={-1}
                  style={{ scale: actionScale, opacity: progress }}
                  onClick={() => actions.onDelete(row)}
                  className="flex w-[72px] flex-col items-center justify-center gap-1 bg-destructive text-caption font-semibold text-destructive-foreground"
                >
                  <Trash2 className="size-5" aria-hidden />
                  {t("delete")}
                </m.button>
              </div>
            )}
            <m.div
              style={{ x }}
              drag={interactive ? "x" : false}
              dragDirectionLock
              dragConstraints={{ right: 0 }}
              dragElastic={0}
              dragMomentum={false}
              dragTransition={reduced ? instantSnap : undefined}
              onDragStart={() => {
                dragged.current = true;
              }}
              onDragEnd={onDragEnd}
              onPointerDown={() => {
                dragged.current = false;
              }}
              onClickCapture={(event) => {
                // A drag, or a tap on a row whose actions are open, is not a navigation.
                if (dragged.current || x.get() !== 0) {
                  event.preventDefault();
                  event.stopPropagation();
                  if (!dragged.current) animate(x, 0, snap);
                }
              }}
              className="relative touch-pan-y bg-background"
            >
              <div className="relative bg-background">
                <SavedTint active={row.pending === "saving"} />
                {interactive ? (
                  <Link
                    href={view.href as never}
                    scroll={false}
                    draggable={false}
                    className="relative flex min-h-16 items-center gap-3 px-4 py-2 outline-none select-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring [-webkit-touch-callout:none]"
                  >
                    {content}
                  </Link>
                ) : (
                  <div className="relative flex min-h-16 items-center gap-3 px-4 py-2">
                    {content}
                  </div>
                )}
              </div>
            </m.div>
          </div>
        </ContextMenuTrigger>
        <ContextMenuContent>
          <RowMenuItems row={row} actions={actions} Item={ContextMenuItem} />
        </ContextMenuContent>
      </ContextMenu>
    </m.li>
  );
}

/**
 * A row of the desktop table (design §6.3): 48px, the whole row opens the detail panel; hover shows
 * a "…" menu and right-click opens the same actions.
 */
export function EntryTableRow({
  row,
  view,
  actions,
  dateLabel,
  selected,
  showAccount,
  replace,
  ref,
}: {
  row: ListRow;
  view: RowView;
  actions: RowActions;
  dateLabel: string;
  selected: boolean;
  /** Off while the detail panel is open, so descriptions keep their room. */
  showAccount: boolean;
  /** While the panel is open, opening another row replaces the history entry. */
  replace: boolean;
  ref?: Ref<HTMLTableRowElement>;
}) {
  const t = useTranslations("transactions");
  const reduced = useReducedMotionPreference();
  const interactive = !row.pending;
  return (
    <ContextMenu>
      <ContextMenuTrigger asChild disabled={!interactive}>
        <m.tr
          ref={ref}
          layout="position"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{
            opacity: 0,
            x: -24,
            transition: reduced ? { duration: duration.fast } : spring.snappy,
          }}
          transition={reduced ? { duration: duration.fast } : spring.smooth}
          aria-current={selected ? "true" : undefined}
          className={cn(
            "group relative h-12 border-b border-border text-body-sm",
            selected ? "bg-accent" : "hover:bg-muted/60",
          )}
        >
          <td className="relative w-20 pl-4 whitespace-nowrap text-muted-foreground">
            <SavedTint active={row.pending === "saving"} />
            <span className="relative">{dateLabel}</span>
          </td>
          <td className="max-w-0 py-1 pr-3">
            <span className="flex items-center gap-3">
              <IconChip look={entryLook(row, view.category)} size="sm" />
              {interactive ? (
                <Link
                  href={view.href as never}
                  scroll={false}
                  replace={replace}
                  className="truncate text-label outline-none after:absolute after:inset-0 focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ring"
                >
                  {view.title}
                </Link>
              ) : (
                <span className="truncate text-label">{view.title}</span>
              )}
              {row.pending === "failed" && (
                <span className="shrink-0 rounded-sm bg-danger-surface px-1.5 text-caption text-danger">
                  {t("notSaved")}
                </span>
              )}
            </span>
          </td>
          <td className="max-w-0 truncate pr-3 text-muted-foreground">
            {row.kind === "transfer" ? "" : view.categoryLabel}
          </td>
          {showAccount && (
            <td className="max-w-0 truncate pr-3 text-muted-foreground">
              {row.kind === "transfer"
                ? t("transferRoute", {
                    from: view.account?.name ?? "",
                    to: view.counterpart?.name ?? "",
                  })
                : view.account?.name}
            </td>
          )}
          <td className="pr-2 text-right">
            <Money
              cents={amountOf(row)}
              currency={row.currency}
              tone={toneOf(row)}
              sign={signOf(row)}
              size="sm"
            />
          </td>
          <td className="relative z-10 w-12 pr-2">
            {interactive && (
              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label={t("rowActions", { name: view.title })}
                  className="grid size-9 place-items-center rounded-lg text-muted-foreground opacity-0 outline-none group-hover:opacity-100 hover:bg-accent focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-ring data-[state=open]:opacity-100"
                >
                  <Ellipsis className="size-5" aria-hidden />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <RowMenuItems row={row} actions={actions} Item={DropdownMenuItem} />
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </td>
        </m.tr>
      </ContextMenuTrigger>
      <ContextMenuContent>
        <RowMenuItems row={row} actions={actions} Item={ContextMenuItem} />
      </ContextMenuContent>
    </ContextMenu>
  );
}
