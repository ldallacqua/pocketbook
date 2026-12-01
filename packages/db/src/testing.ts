// In-process Postgres (PGlite) for Vitest: real SQL, constraints and transactions, no container.
import { PGlite } from "@electric-sql/pglite";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { type Database, schema } from "./index";
import { MIGRATIONS_DIR } from "./migrations-dir";

export type TestDatabase = {
  db: Database;
  /** Empties every table; call it in `beforeEach`. */
  reset: () => Promise<void>;
  close: () => Promise<void>;
};

export async function createTestDatabase(): Promise<TestDatabase> {
  const client = new PGlite();
  const db = drizzle({ client, schema });
  await migrate(db, { migrationsFolder: MIGRATIONS_DIR });
  return {
    db,
    reset: async () => {
      await db.execute(
        sql`truncate change_log, operations, transactions, categories, accounts, auth_users restart identity cascade`,
      );
    },
    close: () => client.close(),
  };
}
