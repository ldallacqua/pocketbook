import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Card } from "@/components/ui/card";
import pkg from "../../../../../package.json";
import { isSettingsSection } from "../sections";
import { SettingsNav } from "../settings-nav";
import { LanguagePicker, MotionPicker, ThemePicker } from "./pickers";
import { SecurityPanel } from "./security-panel";

export default async function SettingsSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  if (!isSettingsSection(section)) notFound();
  const t = await getTranslations("settings");

  return (
    <div className="lg:grid lg:grid-cols-[240px_minmax(0,720px)] lg:gap-8">
      <aside className="hidden lg:block">
        <h1 className="sr-only">{t("title")}</h1>
        <SettingsNav current={section} />
      </aside>
      <div className="flex flex-col gap-4">
        <Link
          href="/settings"
          className="flex min-h-11 items-center gap-1 text-label text-primary lg:hidden"
        >
          <ChevronLeft className="size-5" aria-hidden />
          {t("title")}
        </Link>
        <h2 className="text-title-1">{t(section)}</h2>

        {section === "appearance" && (
          <Card className="flex flex-col gap-6">
            <ThemePicker />
            <MotionPicker />
          </Card>
        )}
        {section === "language" && (
          <Card className="flex flex-col gap-3">
            <LanguagePicker />
            <p className="text-body-sm text-muted-foreground">{t("languageHint")}</p>
          </Card>
        )}
        {section === "security" && <SecurityPanel />}
        {section === "about" && (
          <Card className="flex flex-col gap-4">
            <p className="text-body-sm text-muted-foreground">
              {t("version", { version: pkg.version })}
            </p>
            <div className="flex flex-col gap-2">
              <h3 className="text-title-3">{t("notAdviceTitle")}</h3>
              <p className="text-learn-body">{t("notAdvice")}</p>
            </div>
            <Link
              href="/dev/motion"
              className="min-h-11 text-label text-primary underline-offset-4 hover:underline"
            >
              {t("motionLab")}
            </Link>
          </Card>
        )}
      </div>
    </div>
  );
}
