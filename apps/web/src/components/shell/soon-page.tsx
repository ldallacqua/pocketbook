import { NotebookPen } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Card } from "@/components/ui/card";
import type { NavKey } from "./nav-items";
import { PageHeader } from "./page-header";

/** Friendly placeholder for screens that arrive in later stages. */
export async function SoonPage({ page }: { page: NavKey }) {
  const t = await getTranslations();
  const title = t(`nav.${page}`);
  return (
    <>
      <PageHeader title={title} />
      <Card className="flex flex-col items-center gap-3 py-10 text-center">
        <span className="grid size-16 place-items-center rounded-full bg-accent text-primary">
          <NotebookPen className="size-8" aria-hidden />
        </span>
        <h2 className="font-display text-title-2">{t("soon.title")}</h2>
        <p className="max-w-md text-body text-muted-foreground">
          {t("soon.body", { page: title })}
        </p>
      </Card>
    </>
  );
}
