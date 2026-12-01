import { hasPasskeys } from "@pocketbook/core/server";
import { redirect } from "next/navigation";
import { ownerExists } from "@/server/auth";
import { getDb } from "@/server/db";
import { getSession } from "@/server/session";
import { LoginForm } from "./login-form";

export default async function LoginPage() {
  if (await getSession()) redirect("/");
  if (!(await ownerExists())) redirect("/welcome");
  return <LoginForm offerPasskey={await hasPasskeys(getDb())} />;
}
