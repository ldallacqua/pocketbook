import { ChevronRight } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { cn } from "@/lib/utils";
import { SETTINGS_SECTIONS, type SettingsSection } from "./sections";

export async function SettingsNav({ current }: { current?: SettingsSection }) {
  const t = await getTranslations("settings");
  return (
    <ul className="flex flex-col divide-y divide-border rounded-xl border border-border bg-card">
      {SETTINGS_SECTIONS.map(({ key, icon: Icon }) => (
        <li key={key}>
          <Link
            href={`/settings/${key}` as Route}
            aria-current={current === key ? "page" : undefined}
            className={cn(
              "flex min-h-14 items-center gap-3 px-4 text-body hover:bg-accent",
              current === key && "text-primary",
            )}
          >
            <Icon className="size-5 text-muted-foreground" aria-hidden />
            <span className="flex-1">{t(key)}</span>
            <ChevronRight className="size-5 text-muted-foreground lg:hidden" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  );
}
