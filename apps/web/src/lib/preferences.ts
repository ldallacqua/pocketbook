// Per-device preferences, kept in cookies so the server renders them on first paint.
export const MOTION_COOKIE = "pb-motion";
export const MOTION_PREFERENCES = ["system", "reduce"] as const;
export type MotionPreference = (typeof MOTION_PREFERENCES)[number];
export const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;
