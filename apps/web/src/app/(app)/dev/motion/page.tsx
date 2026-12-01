import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/shell/page-header";
import { MotionLab } from "./motion-lab";

// Motion lab (design §12.6), behind login and linked from Ajustes > Sobre.
export default async function MotionLabPage() {
  const t = await getTranslations("devMotion");
  return (
    <>
      <PageHeader title={t("title")} />
      <MotionLab />
    </>
  );
}
