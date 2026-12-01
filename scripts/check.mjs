// `pnpm check`: everything a change must pass before it is committed.
// Fails fast on the first broken step. `pnpm check --no-e2e` skips the browser tests.
import { spawnSync } from "node:child_process";

const skipE2e = process.argv.includes("--no-e2e");

const steps = [
  ["lint + format", "pnpm lint"],
  ["types", "pnpm typecheck"],
  ["unit tests", "pnpm test"],
  ["secret scan", "pnpm secrets:scan"],
  ...(skipE2e ? [] : [["e2e (phone + desktop)", "pnpm test:e2e"]]),
];

// Durations, not money, but toFixed is banned repo-wide (lint/no-float-money.grit).
const oneDecimal = new Intl.NumberFormat("en", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

const results = [];
for (const [name, command] of steps) {
  console.log(`\n━━ ${name} ━━ ${command}`);
  const started = performance.now();
  const { status } = spawnSync(command, { shell: true, stdio: "inherit" });
  const seconds = oneDecimal.format((performance.now() - started) / 1000);
  results.push([name, status === 0, seconds]);
  if (status !== 0) break;
}

console.log("\n━━ summary ━━");
for (const [name, ok, seconds] of results) {
  console.log(`${ok ? "✓" : "✗"} ${name} (${seconds}s)`);
}
const failed = results.some(([, ok]) => !ok);
if (skipE2e && !failed) console.log("! e2e skipped (--no-e2e)");
process.exit(failed ? 1 : 0);
