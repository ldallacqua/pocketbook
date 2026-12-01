// `pnpm db:migrate`: applies pending SQL migrations to the database in DATABASE_URL.
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { requireDatabaseUrl } from "./env";
import { createDatabase } from "./index";
import { MIGRATIONS_DIR } from "./migrations-dir";

const { db, close } = createDatabase(requireDatabaseUrl(), { max: 1 });
try {
  await migrate(db as Parameters<typeof migrate>[0], { migrationsFolder: MIGRATIONS_DIR });
  console.log("✓ migrations applied");
} finally {
  await close();
}
