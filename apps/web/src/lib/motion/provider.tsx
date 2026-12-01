"use client";

import { LazyMotion, MotionConfig, useReducedMotion } from "motion/react";
import { createContext, type ReactNode, useContext } from "react";

const loadFeatures = () => import("./features").then((module) => module.default);

/** The app setting "Movimento: Reduzir sempre" (Ajustes > Aparência). */
const AlwaysReduceContext = createContext(false);

/**
 * Motion for the whole app (design §12.5): features load lazily, only `m.*` components are allowed
 * (`strict`), and reduced motion follows the OS unless the owner chose "Reduzir sempre".
 */
export function MotionProvider({
  alwaysReduce,
  children,
}: {
  alwaysReduce: boolean;
  children: ReactNode;
}) {
  return (
    <AlwaysReduceContext.Provider value={alwaysReduce}>
      <LazyMotion features={loadFeatures} strict>
        <MotionConfig reducedMotion={alwaysReduce ? "always" : "user"}>{children}</MotionConfig>
      </LazyMotion>
    </AlwaysReduceContext.Provider>
  );
}

/** True when animations must use their reduced version: OS preference or the app setting. */
export function useReducedMotionPreference(): boolean {
  const system = useReducedMotion();
  const always = useContext(AlwaysReduceContext);
  return always || Boolean(system);
}

/** The app setting alone, for the Ajustes picker. */
export function useAlwaysReduceSetting(): boolean {
  return useContext(AlwaysReduceContext);
}
