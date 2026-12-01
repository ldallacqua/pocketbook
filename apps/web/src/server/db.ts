import "server-only";
import { createDatabase, type Database } from "@pocketbook/db";

// One connection pool per server process (kept across hot reloads in development).
const cache = globalThis as typeof globalThis & { pocketbookDb?: Database };

export function getDb(): Database {
  if (!cache.pocketbookDb) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL is not set. Run `pnpm run bootstrap`.");
    cache.pocketbookDb = createDatabase(url).db;
  }
  return cache.pocketbookDb;
}
