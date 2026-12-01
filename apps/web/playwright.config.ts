import { existsSync } from "node:fs";
import path from "node:path";
import { defineConfig, devices } from "@playwright/test";

// Locally the database server comes from the root .env; CI sets DATABASE_URL itself.
const rootEnv = path.resolve(process.cwd(), "../../.env");
if (existsSync(rootEnv)) process.loadEnvFile(rootEnv);

const PORT = Number(process.env.E2E_PORT ?? 3219);
// localhost, not 127.0.0.1: passkeys need a host name (WebAuthn rejects IP addresses).
const baseURL = `http://localhost:${PORT}`;

/** A fresh database on the same server, recreated for every run (packages/core e2e-db.ts). */
function e2eDatabaseUrl(): string {
  if (process.env.E2E_DATABASE_URL) return process.env.E2E_DATABASE_URL;
  if (!process.env.DATABASE_URL) throw new Error("Set DATABASE_URL (run `pnpm run bootstrap`).");
  const url = new URL(process.env.DATABASE_URL);
  url.pathname = "/pocketbook_e2e";
  return url.toString();
}
const databaseUrl = e2eDatabaseUrl();

export const OWNER_STATE = "e2e/.auth/owner.json";
const authed = { storageState: OWNER_STATE };
const flows = [/\.setup\.ts/, /screenshots\.ts/];

// Main flows run on a phone (WebKit, like the owner's iPhone) and on desktop (Chromium).
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  // Like the owner's phone: Portuguese and São Paulo time. The app preselects the device language.
  use: { baseURL, locale: "pt-BR", timezoneId: "America/Sao_Paulo", trace: "retain-on-failure" },
  projects: [
    // Creates the owner through /welcome, like a first run, and saves the session.
    { name: "setup", testMatch: /owner\.setup\.ts/, use: { ...devices["Desktop Chrome"] } },
    {
      name: "phone",
      testIgnore: flows,
      dependencies: ["setup"],
      use: { ...devices["iPhone 15"], ...authed },
    },
    {
      name: "desktop",
      testIgnore: flows,
      dependencies: ["setup"],
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 }, ...authed },
    },
    // `pnpm screenshots`: not part of `pnpm check`.
    { name: "screenshots", testMatch: /screenshots\.ts/, dependencies: ["setup"], use: authed },
  ],
  webServer: {
    // `turbo run test:e2e` builds first. This recreates the e2e database, then serves the
    // production build. Never reuse a running server: it could be an older build.
    command: `pnpm --filter @pocketbook/core run e2e:db && PORT=${PORT} pnpm start`,
    url: `http://127.0.0.1:${PORT}/api/auth/ok`,
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      DATABASE_URL: databaseUrl,
      E2E_DATABASE_URL: databaseUrl,
      BETTER_AUTH_URL: baseURL,
      // Test-only value for a throwaway database; real secrets come from .env.
      BETTER_AUTH_SECRET: "e2e-only-secret-e2e-only-secret-e2e-only",
    },
  },
});
