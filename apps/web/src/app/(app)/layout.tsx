import { todayBusinessDate } from "@pocketbook/core";
import { getQuickAddContext, listAccounts, listCategories } from "@pocketbook/core/server";
import { type ReactNode, ViewTransition } from "react";
import { QuickAddProvider } from "@/components/quick-add/provider";
import { AppNav } from "@/components/shell/app-nav";
import { Toaster } from "@/components/toast/toaster";
import { getDb } from "@/server/db";
import { toAccountOption, toCategoryOption } from "@/server/options";
import { requireOwner } from "@/server/session";

// Everything behind login. Pages render inside the content column next to the navigation; the
// quick-add sheet and the toasts are available on every page.
export default async function AppLayout({ children }: { children: ReactNode }) {
  await requireOwner();
  const db = getDb();
  const [accounts, categories, context] = await Promise.all([
    listAccounts(db),
    listCategories(db),
    getQuickAddContext(db, todayBusinessDate()),
  ]);
  return (
    <QuickAddProvider
      data={{
        accounts: accounts.map(toAccountOption),
        categories: categories.map(toCategoryOption),
        context,
      }}
    >
      <AppNav />
      <main className="min-h-dvh px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[calc(var(--nav-height)+env(safe-area-inset-bottom)+1.5rem)] md:pb-8 md:pl-[calc(72px+1.5rem)] lg:pl-[calc(248px+2rem)] lg:pr-8">
        {/* Route changes crossfade the content column (motion M10; see globals.css). */}
        <ViewTransition default="page">
          <div className="mx-auto w-full max-w-[1120px]">{children}</div>
        </ViewTransition>
      </main>
      <Toaster />
    </QuickAddProvider>
  );
}
