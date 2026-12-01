import { defineConfig } from "vitest/config";

// Unit and integration tests for every workspace package. Integration tests run on PGlite
// (in-process Postgres), so they need no container. Browser flows live in apps/web/e2e and run
// with Playwright (`pnpm test:e2e`).
export default defineConfig({
  test: {
    include: ["packages/*/src/**/*.test.ts", "apps/*/src/**/*.test.{ts,tsx}"],
    exclude: ["**/node_modules/**", "**/e2e/**"],
    // Starting PGlite and applying migrations takes a moment per test file.
    hookTimeout: 30_000,
    testTimeout: 15_000,
  },
});
