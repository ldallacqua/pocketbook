// Serves the production build on loopback with Next's standalone server, the same server the Docker
// image runs, with the static assets copied next to it (standalone output does not include them).
import { spawn } from "node:child_process";
import { cpSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const appDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const standaloneAppDir = path.join(appDir, ".next/standalone/apps/web");
const server = path.join(standaloneAppDir, "server.js");

if (!existsSync(server)) {
  console.error("No standalone build found. Run `pnpm build` first.");
  process.exit(1);
}

cpSync(path.join(appDir, ".next/static"), path.join(standaloneAppDir, ".next/static"), {
  recursive: true,
});
if (existsSync(path.join(appDir, "public"))) {
  cpSync(path.join(appDir, "public"), path.join(standaloneAppDir, "public"), { recursive: true });
}

const child = spawn(process.execPath, [server], {
  stdio: "inherit",
  env: { ...process.env, PORT: process.env.PORT ?? "3210", HOSTNAME: "127.0.0.1" },
});
// A server killed by a signal it did not handle (for example SIGKILL) is a failure, not exit 0.
child.on("exit", (code) => process.exit(code ?? 1));
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => child.kill(signal));
}
