"use client";

import { m } from "motion/react";
import { ToggleGroup } from "radix-ui";
import { useId } from "react";
import { spring } from "@/lib/motion/tokens";
import { cn } from "@/lib/utils";

/**
 * Segmented control with a sliding pill (motion M9). Always has a value: tapping the selected
 * segment again keeps it.
 */
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
  className,
}: {
  value: T;
  onChange: (value: T) => void;
  options: readonly { value: T; label: string }[];
  label: string;
  className?: string;
}) {
  const pillId = useId();
  return (
    <ToggleGroup.Root
      type="single"
      value={value}
      onValueChange={(next) => next && onChange(next as T)}
      aria-label={label}
      className={cn("grid auto-cols-fr grid-flow-col rounded-chip bg-muted p-1", className)}
    >
      {options.map((option) => (
        <ToggleGroup.Item
          key={option.value}
          value={option.value}
          className="relative h-10 rounded-chip px-2 text-label text-muted-foreground outline-none transition-colors duration-(--duration-fast) focus-visible:outline-2 focus-visible:outline-ring data-[state=on]:text-foreground pointer-fine:h-8"
        >
          {option.value === value && (
            <m.span
              layoutId={pillId}
              transition={spring.snappy}
              className="absolute inset-0 rounded-chip bg-card shadow-[0_1px_2px_oklch(0.26_0.035_264/0.08)] dark:bg-accent"
              aria-hidden
            />
          )}
          <span className="relative">{option.label}</span>
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  );
}
