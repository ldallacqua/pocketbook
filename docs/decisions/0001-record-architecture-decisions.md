# 0001. Record architecture decisions

- Status: accepted
- Date: 2026-11-30

## Context

Several AI tools and people will contribute without shared memory. Decisions must survive the
conversation that made them.

## Decision

Record each architectural decision as a short ADR in `docs/decisions/NNNN-kebab-title.md` with
Status, Date, Context, Decision, Consequences and, when useful, Alternatives. Superseding a decision
means a new ADR that links the old one; the old one's status becomes "superseded by NNNN".

## Consequences

The "why" behind a choice is one file away. Every architectural change in a pull request comes with
an ADR (AGENTS.md, "Before you commit").
