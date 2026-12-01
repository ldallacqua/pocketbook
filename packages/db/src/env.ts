// Scripts (migrate, seed) read the repository's root `.env`, created by `pnpm run bootstrap`.
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

export function loadRootEnv(): void {
  const path = fileURLToPath(new URL("../../../.env", import.meta.url));
  if (existsSync(path)) process.loadEnvFile(path);
}

export function requireDatabaseUrl(): string {
  loadRootEnv();
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set. Run `pnpm run bootstrap` to create .env.");
  }
  return url;
}
