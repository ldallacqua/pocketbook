import "server-only";
import { passkey } from "@better-auth/passkey";
import { newId } from "@pocketbook/core";
import { ownerExists as ownerExistsIn } from "@pocketbook/core/server";
import { authSchema } from "@pocketbook/db";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { getDb } from "./db";

/**
 * Pocketbook has one person (ADR 0006). Better Auth needs an email for password sign-in, so the
 * owner gets this fixed internal one; the UI never shows it.
 */
export const OWNER_EMAIL = "owner@pocketbook.local";
export const MIN_PASSWORD_LENGTH = 12;

export function ownerExists(): Promise<boolean> {
  return ownerExistsIn(getDb());
}

function createAuth() {
  const baseURL = process.env.BETTER_AUTH_URL;
  if (!baseURL) throw new Error("BETTER_AUTH_URL is not set. Run `pnpm run bootstrap`.");
  const origin = new URL(baseURL).origin;

  return betterAuth({
    appName: "Pocketbook",
    baseURL,
    secret: process.env.BETTER_AUTH_SECRET,
    database: drizzleAdapter(getDb(), { provider: "pg", schema: authSchema }),
    user: { modelName: "auth_users" },
    account: { modelName: "auth_accounts" },
    verification: { modelName: "auth_verifications" },
    session: {
      modelName: "auth_sessions",
      // "Manter conectado neste aparelho": 30 days, renewed daily while in use (design §6.1).
      expiresIn: 60 * 60 * 24 * 30,
      updateAge: 60 * 60 * 24,
    },
    emailAndPassword: {
      enabled: true,
      minPasswordLength: MIN_PASSWORD_LENGTH,
      maxPasswordLength: 256,
      autoSignIn: true,
    },
    // Five sign-in attempts per 30 seconds (design §6.1), on in every environment.
    rateLimit: {
      enabled: true,
      storage: "memory",
      customRules: {
        "/sign-in/email": { window: 30, max: 5 },
        "/sign-up/email": { window: 60, max: 5 },
      },
    },
    advanced: { database: { generateId: () => newId() } },
    databaseHooks: {
      user: {
        create: {
          // Sign-up closes for good once the owner exists.
          before: async () => ((await ownerExists()) ? false : undefined),
        },
      },
    },
    plugins: [
      passkey({
        rpID: process.env.PASSKEY_RP_ID ?? new URL(baseURL).hostname,
        rpName: "Pocketbook",
        origin,
        schema: { passkey: { modelName: "auth_passkeys" } },
      }),
      nextCookies(),
    ],
  });
}

type Auth = ReturnType<typeof createAuth>;
const cache = globalThis as typeof globalThis & { pocketbookAuth?: Auth };

/** Created on first use, so `next build` never needs the secrets. */
export function getAuth(): Auth {
  cache.pocketbookAuth ??= createAuth();
  return cache.pocketbookAuth;
}
