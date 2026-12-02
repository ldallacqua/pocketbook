import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * A toggle chip (design §5.6): 36px to the eye inside a 44px touch target, 32px with a mouse.
 * Selected chips get a 2px primary ring, so the size never changes.
 */
export function Chip({
  selected = false,
  className,
  children,
  ...props
}: ComponentProps<"button"> & { selected?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn("group shrink-0 py-1 outline-none pointer-fine:py-0", className)}
      {...props}
    >
      <span
        className={cn(
          "flex h-9 items-center gap-1.5 rounded-chip bg-card px-3 text-label whitespace-nowrap ring-1 ring-input transition-[transform,box-shadow] duration-(--duration-fast) ease-out pointer-fine:h-8 group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-ring group-active:scale-[0.96] calm:group-active:scale-100 dark:bg-muted [&_svg]:size-4 [&_svg]:shrink-0",
          selected && "bg-accent text-primary ring-2 ring-primary dark:bg-accent",
        )}
      >
        {children}
      </span>
    </button>
  );
}
