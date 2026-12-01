import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth, ownerExists } from "./auth";

export async function getSession() {
  return getAuth().api.getSession({ headers: await headers() });
}

/**
 * Every page and server action behind login starts here. Without a session it sends the person
 * to the first-run welcome (no owner yet) or to the login page.
 */
export async function requireOwner() {
  const session = await getSession();
  if (session) return session;
  redirect((await ownerExists()) ? "/login" : "/welcome");
}
