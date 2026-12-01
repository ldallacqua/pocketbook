import {
  ArrowLeftRight,
  Briefcase,
  Bus,
  CircleDashed,
  Gift,
  GraduationCap,
  HeartPulse,
  House,
  Inbox,
  Landmark,
  Laptop,
  Lightbulb,
  type LucideIcon,
  PawPrint,
  Plane,
  Scale,
  Scissors,
  ShoppingBag,
  ShoppingBasket,
  Ticket,
  TrendingUp,
  Tv,
  Undo2,
  Utensils,
} from "lucide-react";
import type { CSSProperties } from "react";
import type { CategoryOption, EntryLike } from "@/lib/entries";
import { cn } from "@/lib/utils";

/** The icons of the default categories (design §2.3), by their lucide name. */
const ICONS: Record<string, LucideIcon> = {
  "shopping-basket": ShoppingBasket,
  utensils: Utensils,
  bus: Bus,
  house: House,
  lightbulb: Lightbulb,
  tv: Tv,
  "heart-pulse": HeartPulse,
  "shopping-bag": ShoppingBag,
  scissors: Scissors,
  ticket: Ticket,
  "graduation-cap": GraduationCap,
  plane: Plane,
  "paw-print": PawPrint,
  gift: Gift,
  landmark: Landmark,
  "circle-dashed": CircleDashed,
  briefcase: Briefcase,
  laptop: Laptop,
  "trending-up": TrendingUp,
  "undo-2": Undo2,
};

type Look = { Icon: LucideIcon; surface: string; foreground: string };

const slot = (n: number): Pick<Look, "surface" | "foreground"> => ({
  surface: `var(--cat-${n}-surface)`,
  foreground: `var(--cat-${n}-fg)`,
});

/** Income uses the income color, transfers the transfer color, the rest the category palette. */
export function categoryLook(category: CategoryOption | null | undefined): Look {
  if (!category) return { Icon: Inbox, ...slot(0) };
  const Icon = ICONS[category.icon] ?? CircleDashed;
  if (category.kind === "income") {
    return { Icon, surface: "var(--income-surface)", foreground: "var(--income)" };
  }
  return { Icon, ...slot(category.colorSlot ?? 0) };
}

export function entryLook(entry: EntryLike, category: CategoryOption | null | undefined): Look {
  if (entry.kind === "transfer") {
    return {
      Icon: ArrowLeftRight,
      surface: "var(--transfer-surface)",
      foreground: "var(--transfer)",
    };
  }
  if (entry.kind === "adjustment") return { Icon: Scale, ...slot(0) };
  return categoryLook(category);
}

const sizes = { sm: "size-8 [&_svg]:size-4", md: "size-10 [&_svg]:size-5" } as const;

/** The icon chip: the category's main identity carrier, always shown next to its name. */
export function IconChip({
  look,
  size = "md",
  className,
}: {
  look: Look;
  size?: keyof typeof sizes;
  className?: string;
}) {
  const { Icon } = look;
  return (
    <span
      aria-hidden
      className={cn("grid shrink-0 place-items-center rounded-full", sizes[size], className)}
      style={{ background: look.surface, color: look.foreground } as CSSProperties}
    >
      <Icon />
    </span>
  );
}
