"use server";

import { isLocale } from "@pocketbook/core";
import { cookies } from "next/headers";
import { LOCALE_COOKIE } from "@/i18n/request";
import {
  MOTION_COOKIE,
  MOTION_PREFERENCES,
  type MotionPreference,
  ONE_YEAR_SECONDS,
} from "@/lib/preferences";
import { requireOwner } from "@/server/session";

const cookieOptions = {
  maxAge: ONE_YEAR_SECONDS,
  sameSite: "lax",
  path: "/",
  httpOnly: true,
} as const;

export async function setLocale(locale: string): Promise<void> {
  await requireOwner();
  if (!isLocale(locale)) return;
  (await cookies()).set(LOCALE_COOKIE, locale, cookieOptions);
}

export async function setMotionPreference(preference: string): Promise<void> {
  await requireOwner();
  if (!(MOTION_PREFERENCES as readonly string[]).includes(preference)) return;
  (await cookies()).set(MOTION_COOKIE, preference as MotionPreference, cookieOptions);
}
