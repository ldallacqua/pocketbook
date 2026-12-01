"use client";

import { Plus } from "lucide-react";
import { m } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { AppMark } from "@/app/app-mark";
import { spring } from "@/lib/motion/tokens";
import { cn } from "@/lib/utils";
import {
  isActive,
  type NavItem,
  SETTINGS_ITEM,
  SIDEBAR_GROUPS,
  TABS_LEFT,
  TABS_RIGHT,
} from "./nav-items";

const ADD_HREF = "/transactions?add=expense" as const;

/** Bottom tab with the moving active pill (motion M9). */
function Tab({ item, pathname, label }: { item: NavItem; pathname: string; label: string }) {
  const active = isActive(pathname, item.href);
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group flex min-h-11 flex-1 flex-col items-center justify-center gap-1 text-nav",
        active ? "text-primary" : "text-muted-foreground",
      )}
    >
      <span className="relative grid h-8 w-14 place-items-center">
        {active && (
          <m.span
            layoutId="nav-pill"
            transition={spring.snappy}
            className="absolute inset-0 rounded-chip bg-accent"
            aria-hidden
          />
        )}
        {/* Press feedback (motion M9): the icon dips to 0.92 while pressed. */}
        <Icon
          className="relative size-6 transition-transform duration-(--duration-fast) ease-out group-active:scale-[0.92] calm:group-active:scale-100"
          aria-hidden
        />
      </span>
      {label}
    </Link>
  );
}

export function AppNav() {
  const t = useTranslations("nav");
  const pathname = usePathname();

  return (
    <>
      {/* Phone (< 768px): bottom bar, never hidden on scroll (design §5.2). */}
      <nav
        aria-label={t("label")}
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/92 pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <div className="flex h-(--nav-height) items-center px-1">
          {TABS_LEFT.map((item) => (
            <Tab key={item.key} item={item} pathname={pathname} label={t(item.key)} />
          ))}
          <div className="flex flex-1 justify-center">
            <Link
              href={ADD_HREF}
              aria-label={t("add")}
              className="grid size-14 place-items-center rounded-full bg-primary text-primary-foreground transition-transform duration-(--duration-fast) active:scale-[0.96] calm:active:scale-100"
            >
              <Plus className="size-7" aria-hidden />
            </Link>
          </div>
          {TABS_RIGHT.map((item) => (
            <Tab key={item.key} item={item} pathname={pathname} label={t(item.key)} />
          ))}
        </div>
      </nav>

      {/* Tablet (768–1023px): icon rail. Desktop (≥ 1024px): sidebar (design §5.3, §5.4). */}
      <nav
        aria-label={t("label")}
        className="fixed inset-y-0 left-0 z-40 hidden w-[72px] flex-col gap-1 border-r border-sidebar-border bg-sidebar px-2 pt-[max(1rem,env(safe-area-inset-top))] pb-4 md:flex lg:w-[248px] lg:px-3"
      >
        {/* The app mark, no wordmark (design §5.3 and resolution 1): the name lives in the title. */}
        <Link
          href="/"
          aria-label="Pocketbook"
          className="mb-3 flex justify-center lg:justify-start lg:px-1"
        >
          <AppMark size={32} />
        </Link>
        <Link
          href={ADD_HREF}
          aria-label={t("add")}
          className="mb-3 flex h-11 items-center justify-center gap-2 rounded-lg bg-primary text-label text-primary-foreground hover:bg-primary-hover lg:justify-start lg:px-4"
        >
          <Plus className="size-5" aria-hidden />
          <span className="hidden lg:inline">{t("addShort")}</span>
        </Link>
        {SIDEBAR_GROUPS.map((group, index) => (
          <div
            key={group[0]?.key}
            className={cn(
              "flex flex-col gap-1",
              index > 0 && "mt-2 border-t border-sidebar-border pt-3",
            )}
          >
            {group.map((item) => (
              <SideLink key={item.key} item={item} pathname={pathname} label={t(item.key)} />
            ))}
          </div>
        ))}
        <div className="mt-auto">
          <SideLink item={SETTINGS_ITEM} pathname={pathname} label={t("settings")} />
        </div>
      </nav>
    </>
  );
}

function SideLink({ item, pathname, label }: { item: NavItem; pathname: string; label: string }) {
  const active = isActive(pathname, item.href);
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      title={label}
      className={cn(
        "flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-lg text-nav lg:h-10 lg:min-h-0 lg:flex-row lg:justify-start lg:gap-3 lg:px-3 lg:text-label",
        active
          ? "bg-sidebar-accent text-primary"
          : "text-sidebar-foreground hover:bg-sidebar-accent",
      )}
    >
      <Icon className="size-5" aria-hidden />
      <span className="max-lg:max-w-16 max-lg:truncate">{label}</span>
    </Link>
  );
}
