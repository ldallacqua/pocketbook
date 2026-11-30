# 0014. Encrypted backups with restic

- Status: accepted
- Date: 2026-11-30

## Decision

- Daily `pg_dump` (custom format) piped into **restic** (encrypted, deduplicated) with two
  repositories: a local folder on the Mac and a folder in the owner's **iCloud Drive** (the off-site
  copy; Apple only ever sees encrypted bytes).
- Retention: 7 daily, 5 weekly, 12 monthly (`restic forget --prune`), plus a weekly `restic check`.
- A **monthly automated restore test** restores the latest snapshot into a throwaway Postgres and
  runs sanity queries; results and backup status are shown in Settings.
- The restic password lives in `.env` and in the owner's password manager. Without it the backups
  cannot be opened.
- The homelab's generic backup does not cover this database and is not encrypted; Pocketbook does not
  rely on it.

## Consequences

Restore is documented and rehearsed (stage 4, `docs/operations.md`). Nothing unencrypted leaves the
Mac.
