import { type ReactNode, ViewTransition } from "react";
import { AppNav } from "@/components/shell/app-nav";
import { requireOwner } from "@/server/session";

// Everything behind login. Pages render inside the content column next to the navigation.
export default async function AppLayout({ children }: { children: ReactNode }) {
  await requireOwner();
  return (
    <>
      <AppNav />
      <main className="min-h-dvh px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[calc(var(--nav-height)+env(safe-area-inset-bottom)+1.5rem)] md:pb-8 md:pl-[calc(72px+1.5rem)] lg:pl-[calc(248px+2rem)] lg:pr-8">
        {/* Route changes crossfade the content column (motion M10; see globals.css). */}
        <ViewTransition default="page">
          <div className="mx-auto w-full max-w-[1120px]">{children}</div>
        </ViewTransition>
      </main>
    </>
  );
}
