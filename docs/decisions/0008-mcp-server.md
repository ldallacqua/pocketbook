# 0008. MCP server as its own process

- Status: accepted
- Date: 2026-11-30

## Decision

- `apps/mcp`: official TypeScript MCP SDK, Streamable HTTP transport (stateless), served by Hono on
  the Docker network and exposed on the tailnet at `/mcp`.
- Auth: one bearer token per client, created and revoked in Settings, stored only as a hash, with
  `read` or `read_write` scope.
- Tools call core services (ADR 0007): reads, `preview_transactions` → `commit_preview`, updates with
  `dry_run`, soft delete, FX conversion, `save_insight`, `save_report`, `undo_operation`. Prompts
  `import_statement` and `monthly_review` guide the AI.
- Clients: Claude Code and Codex CLI connect directly; Claude Desktop through the local `mcp-remote`
  bridge.

## Constraints

Cloud-brokered connectors (Claude web, mobile and Desktop "Connectors") connect from Anthropic's
cloud and cannot reach a tailnet-only server. Statement photos are imported from a computer on the
tailnet. Future periodic analyses run on the Mac (for example a headless Claude Code job) and save
results with `save_report`.

## Alternatives

An MCP route inside Next.js: one process fewer, but coupled restarts, logs and auth.
