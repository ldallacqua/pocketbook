import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/shell/page-header";
import { SettingsNav } from "./settings-nav";

export default async function SettingsPage() {
  const t = await getTranslations("settings");
  return (
    <div className="max-w-[720px]">
      <PageHeader title={t("title")} />
      <SettingsNav />
    </div>
  );
}
