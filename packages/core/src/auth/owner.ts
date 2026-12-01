// Read-only questions about the login tables, so the web app never queries the database itself.
// The tables are written by Better Auth (ADR 0009).
import { authPasskeys, authUsers, type Executor } from "@pocketbook/db";
import { count } from "drizzle-orm";

/** True once the single owner has created a password (sign-up then closes). */
export async function ownerExists(db: Executor): Promise<boolean> {
  const [row] = await db.select({ total: count() }).from(authUsers);
  return (row?.total ?? 0) > 0;
}

/** Whether to offer "Entrar com passkey" on the login screen. */
export async function hasPasskeys(db: Executor): Promise<boolean> {
  const [row] = await db.select({ total: count() }).from(authPasskeys);
  return (row?.total ?? 0) > 0;
}
