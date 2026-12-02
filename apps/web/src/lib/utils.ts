import { type ClassValue, clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * The type scale utilities from globals.css (design §3.2). tailwind-merge has to know they are font
 * sizes: an unknown `text-*` class is taken for a color, and `text-button-lg` would then remove
 * `text-primary-foreground` from the same button.
 */
const TYPE_SCALE = [
  "money-hero",
  "title-1",
  "title-2",
  "title-3",
  "body",
  "body-sm",
  "label",
  "button-lg",
  "caption",
  "nav",
  "money-row",
  "money-sm",
  "learn-body",
];

const twMerge = extendTailwindMerge({
  extend: { classGroups: { "font-size": [{ text: TYPE_SCALE }] } },
});

/** Joins class names, letting later Tailwind classes win over earlier ones. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
