import type { ReactNode } from "react";

/** Login and first run: no navigation, one calm centered column (design §6.1, §6.19). */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[400px] flex-col justify-center px-4 pt-[env(safe-area-inset-top)] pb-[max(1rem,env(safe-area-inset-bottom))] lg:max-w-[440px]">
      {children}
    </main>
  );
}
