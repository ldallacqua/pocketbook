import type { Metadata, Viewport } from "next";
import { Fraunces, Source_Sans_3 } from "next/font/google";
import { cookies } from "next/headers";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { Providers } from "@/components/providers";
import { MOTION_COOKIE } from "@/lib/preferences";
import "./globals.css";

// Fonts are downloaded at build time and served from this origin (design §3.1).
const sans = Source_Sans_3({ subsets: ["latin"], variable: "--font-source-sans", display: "swap" });
const display = Fraunces({
  subsets: ["latin"],
  axes: ["SOFT", "WONK", "opsz"],
  variable: "--font-fraunces",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("app");
  return {
    title: "Pocketbook",
    description: t("description"),
    applicationName: "Pocketbook",
    appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "Pocketbook" },
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f9fc" },
    { media: "(prefers-color-scheme: dark)", color: "#0f141e" },
  ],
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const locale = await getLocale();
  const alwaysReduce = (await cookies()).get(MOTION_COOKIE)?.value === "reduce";
  return (
    <html
      lang={locale}
      className={`${sans.variable} ${display.variable}`}
      data-motion={alwaysReduce ? "reduce" : undefined}
      suppressHydrationWarning
    >
      <body className="min-h-dvh antialiased">
        <NextIntlClientProvider>
          <Providers alwaysReduce={alwaysReduce}>{children}</Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
