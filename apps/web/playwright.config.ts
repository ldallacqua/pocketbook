import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.E2E_PORT ?? 3219);
const baseURL = `http://127.0.0.1:${PORT}`;

// Main flows run on a phone (WebKit, like the owner's iPhone) and on desktop (Chromium).
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL,
    trace: "retain-on-failure",
  },
  projects: [
    { name: "phone", use: { ...devices["iPhone 15"] } },
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
    },
  ],
  webServer: {
    // `turbo run test:e2e` builds first; this serves the production build. Never reuse a server
    // that is already running: it could be an older build, and `pnpm check` would test stale code.
    command: `PORT=${PORT} pnpm start`,
    url: baseURL,
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
