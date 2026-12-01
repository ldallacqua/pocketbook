import { existsSync } from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

// In development the app reads the repository's root .env (created by `pnpm run bootstrap`).
// Production gets its environment from compose; e2e from the Playwright config.
const rootEnv = path.resolve(process.cwd(), "../../.env");
if (existsSync(rootEnv)) process.loadEnvFile(rootEnv);

const nextConfig: NextConfig = {
  // Self-hosted on the Mac mini inside Docker: ship the minimal standalone server.
  output: "standalone",
  poweredByHeader: false,
  // Workspace packages are published as TypeScript source.
  transpilePackages: ["@pocketbook/core", "@pocketbook/db"],
  typedRoutes: true,
};

export default createNextIntlPlugin("./src/i18n/request.ts")(nextConfig);
