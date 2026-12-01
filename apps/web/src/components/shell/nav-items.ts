import {
  BookOpen,
  CircleDollarSign,
  History,
  House,
  type LucideIcon,
  NotebookTabs,
  ReceiptText,
  Settings,
  Sparkles,
  Wallet,
} from "lucide-react";
import type { Route } from "next";

export type NavKey =
  | "home"
  | "transactions"
  | "accounts"
  | "fx"
  | "plan"
  | "learn"
  | "insights"
  | "activity"
  | "settings";

export type NavItem = { key: NavKey; href: Route; icon: LucideIcon };

const item = (key: NavKey, href: Route, icon: LucideIcon): NavItem => ({ key, href, icon });

/** Bottom bar on the phone (design §5.2): two tabs, the "+", two tabs. */
export const TABS_LEFT = [
  item("home", "/", House),
  item("transactions", "/transactions", ReceiptText),
];
export const TABS_RIGHT = [item("plan", "/plan", NotebookTabs), item("learn", "/learn", BookOpen)];

/** Sidebar and rail (design §5.3), in groups separated by a divider. */
export const SIDEBAR_GROUPS: NavItem[][] = [
  [
    item("home", "/", House),
    item("transactions", "/transactions", ReceiptText),
    item("accounts", "/accounts", Wallet),
    item("fx", "/fx", CircleDollarSign),
    item("plan", "/plan", NotebookTabs),
    item("learn", "/learn", BookOpen),
  ],
  [item("insights", "/insights", Sparkles), item("activity", "/activity", History)],
];
export const SETTINGS_ITEM = item("settings", "/settings", Settings);

export function isActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}
