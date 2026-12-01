import { CircleAlert, Info } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const tones = {
  danger: { box: "bg-danger-surface text-foreground", icon: "text-danger", Icon: CircleAlert },
  info: { box: "bg-info-surface text-foreground", icon: "text-info", Icon: Info },
} as const;

export function Alert({
  tone = "info",
  className,
  children,
  ...props
}: ComponentProps<"div"> & { tone?: keyof typeof tones }) {
  const { box, icon, Icon } = tones[tone];
  return (
    <div
      role="alert"
      className={cn("flex gap-3 rounded-lg p-3 text-body-sm", box, className)}
      {...props}
    >
      <Icon className={cn("mt-0.5 size-5 shrink-0", icon)} aria-hidden />
      <div>{children}</div>
    </div>
  );
}
