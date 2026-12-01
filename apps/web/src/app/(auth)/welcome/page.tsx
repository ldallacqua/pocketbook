import { redirect } from "next/navigation";
import { MIN_PASSWORD_LENGTH, ownerExists } from "@/server/auth";
import { getSession } from "@/server/session";
import { WelcomeFlow } from "./welcome-flow";

// First run (design §6.19). This stage covers welcome and password; the account, card and
// category steps arrive with the screens they need.
export default async function WelcomePage() {
  if (await getSession()) redirect("/");
  if (await ownerExists()) redirect("/login");
  return <WelcomeFlow minLength={MIN_PASSWORD_LENGTH} />;
}
