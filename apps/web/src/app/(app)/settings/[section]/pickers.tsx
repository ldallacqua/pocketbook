"use client";

import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { useEffect, useState, useTransition } from "react";
import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useAlwaysReduceSetting } from "@/lib/motion/provider";
import { setLocale, setMotionPreference } from "../actions";

function Field({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <Label id={id}>{label}</Label>
      {children}
    </div>
  );
}

export function ThemePicker() {
  const t = useTranslations("settings");
  const { theme, setTheme } = useTheme();
  // The stored theme is only known in the browser; render it after mount to match the server.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return (
    <Field id="theme-label" label={t("theme")}>
      <ToggleGroup
        type="single"
        aria-labelledby="theme-label"
        value={mounted ? (theme ?? "system") : ""}
        onValueChange={(value) => value && setTheme(value)}
      >
        <ToggleGroupItem value="system">{t("themeSystem")}</ToggleGroupItem>
        <ToggleGroupItem value="light">{t("themeLight")}</ToggleGroupItem>
        <ToggleGroupItem value="dark">{t("themeDark")}</ToggleGroupItem>
      </ToggleGroup>
    </Field>
  );
}

export function MotionPicker() {
  const t = useTranslations("settings");
  const router = useRouter();
  const alwaysReduce = useAlwaysReduceSetting();
  const [, startTransition] = useTransition();
  return (
    <Field id="motion-label" label={t("motion")}>
      <ToggleGroup
        type="single"
        aria-labelledby="motion-label"
        value={alwaysReduce ? "reduce" : "system"}
        onValueChange={(value) =>
          value &&
          startTransition(async () => {
            await setMotionPreference(value);
            router.refresh();
          })
        }
      >
        <ToggleGroupItem value="system">{t("motionSystem")}</ToggleGroupItem>
        <ToggleGroupItem value="reduce">{t("motionReduce")}</ToggleGroupItem>
      </ToggleGroup>
    </Field>
  );
}

export function LanguagePicker() {
  const t = useTranslations("settings");
  const router = useRouter();
  const locale = useLocale();
  const [, startTransition] = useTransition();
  return (
    <Field id="language-label" label={t("language")}>
      <ToggleGroup
        type="single"
        aria-labelledby="language-label"
        value={locale}
        onValueChange={(value) =>
          value &&
          startTransition(async () => {
            await setLocale(value);
            router.refresh();
          })
        }
      >
        <ToggleGroupItem value="pt-BR" lang="pt-BR">
          Português (Brasil)
        </ToggleGroupItem>
        <ToggleGroupItem value="en" lang="en">
          English
        </ToggleGroupItem>
      </ToggleGroup>
    </Field>
  );
}
