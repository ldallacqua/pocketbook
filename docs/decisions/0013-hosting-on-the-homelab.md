# 0013. Hosting on the owner's homelab, Tailscale only

- Status: accepted
- Date: 2026-11-30

## Context

Only the code goes to the internet. The owner's Mac mini already runs a homelab (OrbStack, one
compose project per service, Tailscale sidecars, a boot script and a dashboard) documented in a
private repository.

## Decision

- Production runs as the homelab service `pocketbook`: compose project `pocketbook` (development uses
  `pocketbook-dev`), `restart: unless-stopped`, started at boot by the homelab's `svc up`.
- HTTPS on the tailnet through a Tailscale sidecar running `tailscale serve` (`/` → web,
  `/mcp` → MCP). The sidecar and its serve config live in the private homelab repo, so tailnet names
  never enter this public repo. **`tailscale funnel` is never used.**
- No port is published on the host in production; development binds to `127.0.0.1` only.

## Consequences

Deployment docs here stay generic (any reverse proxy works); homelab specifics follow the homelab's
own `AGENTS.md` checklist. Unattended reboot relies on the Mac's existing setup (auto-login,
auto-restart after power loss).
