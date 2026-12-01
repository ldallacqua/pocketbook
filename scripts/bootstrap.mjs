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
// Adds every key of .env.example that .env lacks, so a new release's settings arrive without
// touching existing values. Each placeholder secret gets its own random value; DATABASE_URL
// reuses the database password it points at.
const PLACEHOLDER = "generated-by-bootstrap";
const LINE = /^([A-Z0-9_]+)=(.*)$/;
const parse = (text) =>
  new Map(
    text
      .split("\n")
      .map((line) => line.match(LINE))
      .filter(Boolean)
      .map(([, key, value]) => [key, value]),
  );
const example = parse(readFileSync(".env.example", "utf8"));
const currentText = existsSync(".env") ? readFileSync(".env", "utf8") : "";
const current = parse(currentText);
const dbPassword = current.get("POSTGRES_PASSWORD") ?? randomBytes(18).toString("base64url");

const added = [];
for (const [key, value] of example) {
  if (current.has(key)) continue;
  let filled;
  if (key === "POSTGRES_PASSWORD") filled = dbPassword;
  else if (value === PLACEHOLDER) filled = randomBytes(32).toString("base64url");
  else filled = value.split(PLACEHOLDER).join(dbPassword);
  added.push(`${key}=${filled}`);
}

if (added.length === 0) {
  console.log(".env is complete; leaving it as is.");
} else {
  const separator = currentText === "" || currentText.endsWith("\n") ? "" : "\n";
  writeFileSync(".env", `${currentText}${separator}${added.join("\n")}\n`, { mode: 0o600 });
  console.log(`Added to .env: ${added.map((line) => line.split("=")[0]).join(", ")}`);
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
