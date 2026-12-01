// Sets up a fresh clone in one command: `pnpm run bootstrap`.
// Idempotent: safe to run again at any time. Uses only Node built-ins so it works before install.
import { execSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const run = (command) => execSync(command, { stdio: "inherit" });
const step = (message) => console.log(`\n▸ ${message}`);

step("Checking Docker");
try {
  execSync("docker info", { stdio: "ignore" });
} catch {
  console.error("Docker is not running. Start OrbStack or Docker Desktop and try again.");
  process.exit(1);
}

step("Environment file");
if (existsSync(".env")) {
  console.log(".env already exists; leaving it as is.");
} else {
  const password = randomBytes(18).toString("base64url");
  const env = readFileSync(".env.example", "utf8").replaceAll("generated-by-bootstrap", password);
  writeFileSync(".env", env, { mode: 0o600 });
  console.log("Created .env with a generated database password.");
}

step("Installing dependencies");
run("pnpm install");

step("Starting the local database");
run("docker compose up -d --wait db");

step("Applying migrations and filling an empty database with fictional data");
run("pnpm db:migrate");
run("pnpm db:seed");

step("Installing Playwright browsers (phone = WebKit, desktop = Chromium)");
run("pnpm --filter @pocketbook/web exec playwright install chromium webkit");

console.log("\n✓ Ready. Run `pnpm dev` and open http://localhost:3210");
