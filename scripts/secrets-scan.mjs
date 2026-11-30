// Scans for secrets with gitleaks: the git history, staged and unstaged changes, and new files
// that are not ignored yet. Runs the pinned gitleaks Docker image, so nothing has to be installed.
import { spawnSync } from "node:child_process";

const IMAGE = "ghcr.io/gitleaks/gitleaks:v8.30.1";
const flags = "-v --redact --no-banner --log-level warn --exit-code 1 -c /repo/.gitleaks.toml";

const script = [
  "set -e",
  "git config --global --add safe.directory /repo",
  `gitleaks git ${flags} /repo`,
  `gitleaks git --pre-commit ${flags} /repo`,
  `gitleaks git --pre-commit --staged ${flags} /repo`,
  // Untracked files that `git add -A` would commit. (Busybox xargs lacks -I, so loop.)
  `git -C /repo ls-files --others --exclude-standard | while IFS= read -r f; do gitleaks dir ${flags} "/repo/$f" || exit 1; done`,
].join(" && ");

const { status, error } = spawnSync(
  "docker",
  ["run", "--rm", "-v", `${process.cwd()}:/repo:ro`, "--entrypoint", "sh", IMAGE, "-c", script],
  { stdio: "inherit" },
);

if (error) {
  console.error("Could not run Docker for the secret scan:", error.message);
  process.exit(1);
}
if (status === 0) console.log("✓ no secrets found");
process.exit(status ?? 1);
