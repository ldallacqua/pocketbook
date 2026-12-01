"use client";

import { ThemeProvider } from "next-themes";
import type { ReactNode } from "react";
import { MotionProvider } from "@/lib/motion/provider";

export function Providers({
  alwaysReduce,
  children,
}: {
  alwaysReduce: boolean;
  children: ReactNode;
}) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <MotionProvider alwaysReduce={alwaysReduce}>{children}</MotionProvider>
    </ThemeProvider>
  );
}
