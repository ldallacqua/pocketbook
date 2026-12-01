import { formatMoney, isLocale, money } from "@pocketbook/core";
import { listAccounts } from "@pocketbook/core/server";
import { History, Settings } from "lucide-react";
import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getDb } from "@/server/db";

// Interim Home: where the money is, from real data. The full dashboard is stage 8 (design §6.2).
export default async function HomePage() {
  const [t, nav, types, locale, accounts] = await Promise.all([
    getTranslations("home"),
    getTranslations("nav"),
    getTranslations("accountTypes"),
    getLocale(),
    listAccounts(getDb()),
  ]);
  const displayLocale = isLocale(locale) ? locale : "pt-BR";

  return (
    <>
      <PageHeader
        title={t("title")}
        actions={
          <>
            <Button asChild variant="ghost" size="icon" className="lg:hidden">
              <Link href="/activity" aria-label={nav("activity")}>
                <History />
              </Link>
            </Button>
            <Button asChild variant="ghost" size="icon" className="md:hidden">
              <Link href="/settings" aria-label={nav("settings")}>
                <Settings />
              </Link>
            </Button>
          </>
        }
      />
      <section aria-labelledby="accounts-title" className="flex flex-col gap-3">
        <h2 id="accounts-title" className="text-title-2">
          {t("accounts")}
        </h2>
        <Card className="p-0 lg:p-0">
          {accounts.length === 0 ? (
            <p className="p-4 text-body text-muted-foreground">{t("noAccounts")}</p>
          ) : (
            <ul className="divide-y divide-border">
              {accounts.map((account) => (
                <li
                  key={account.id}
                  className="flex min-h-16 items-center justify-between gap-4 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-title-3">{account.name}</p>
                    <p className="text-body-sm text-muted-foreground">{types(account.type)}</p>
                  </div>
                  <p className="text-money-row whitespace-nowrap">
                    {formatMoney(money(account.balanceCents, account.currency), displayLocale)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </section>
    </>
  );
}
