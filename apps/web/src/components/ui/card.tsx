import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Elevation e1 (design §4.5): border plus a faint shadow in light, border only in dark. */
export function Card({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-card p-4 text-card-foreground shadow-[0_1px_2px_oklch(0.26_0.035_264/0.05)] lg:p-6 dark:shadow-none",
        className,
      )}
      {...props}
    />
  );
}
