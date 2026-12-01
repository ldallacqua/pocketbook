import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      className={cn(
        "h-12 w-full rounded-lg border border-input bg-card px-3 text-body text-foreground placeholder:text-muted-foreground dark:bg-muted aria-invalid:border-danger disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}
