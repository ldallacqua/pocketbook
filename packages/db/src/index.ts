import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as authSchemaModule from "./auth-schema";
import * as domainSchema from "./schema";

const schema = { ...domainSchema, ...authSchemaModule };

export * from "./auth-schema";
export * from "./enums";
export * from "./schema";
export { schema };

/** Any Drizzle Postgres database with this schema: postgres.js in production, PGlite in tests. */
export type Database = PgDatabase<PgQueryResultHKT, typeof schema>;
/** A database transaction; every write runs inside one. */
export type Transaction = Parameters<Parameters<Database["transaction"]>[0]>[0];
/** Either a database or a transaction: what read functions accept. */
export type Executor = Database | Transaction;

export type DatabaseHandle = { db: Database; close: () => Promise<void> };

/** Connects to Postgres. Only packages/core and the db scripts call this. */
export function createDatabase(url: string, options: { max?: number } = {}): DatabaseHandle {
  const client = postgres(url, { max: options.max ?? 10, onnotice: () => {} });
  const db = drizzle({ client, schema });
  return { db, close: () => client.end() };
}
