// `pnpm --filter @pocketbook/core run e2e:db`: recreates the end-to-end test database from
// scratch (migrations + fictional data) before Playwright starts the app. It only ever touches a
// database whose name ends in `_e2e`.
import { createDatabase } from "@pocketbook/db";
import { MIGRATIONS_DIR } from "@pocketbook/db/migrations-dir";
import { sql } from "drizzle-orm";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { seedFictionalData } from "./seed";

const url = process.env.E2E_DATABASE_URL;
if (!url) throw new Error("E2E_DATABASE_URL is not set");
const target = new URL(url);
const name = target.pathname.slice(1);
if (!/^[a-z0-9_]+_e2e$/.test(name)) {
  throw new Error(`Refusing to recreate "${name}": the e2e database name must end in _e2e`);
}

const admin = new URL(url);
admin.pathname = "/postgres";
const server = createDatabase(admin.toString(), { max: 1 });
try {
  await server.db.execute(sql.raw(`drop database if exists "${name}" with (force)`));
  await server.db.execute(sql.raw(`create database "${name}"`));
} finally {
  await server.close();
}

const { db, close } = createDatabase(url, { max: 1 });
try {
  await migrate(db as Parameters<typeof migrate>[0], { migrationsFolder: MIGRATIONS_DIR });
  const summary = await seedFictionalData(db);
  console.log(`✓ e2e database "${name}" ready (${summary.status})`);
} finally {
  await close();
}
