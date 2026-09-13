# Archive

Material kept for the record but **not current reference**. Superseded designs,
historical planning, working notes, setup guides, and diagram sources.

Nothing here is deleted — a deferred design may be reopened, a decision's
context is worth keeping, and a setup guide is still useful even when it is not
the thing you read daily. But treat
[`../features/`](../features/README.md) and [`../reference/`](../reference/api-routes.md)
as the description of how NEUPC works today.

---

## Contents

| Archived                                                         | Status                    | What it is                                                                                                                                                                             |
| ---------------------------------------------------------------- | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [System Design](architecture/system-design/README.md)            | **Accepted, in progress** | The whole-app redesign programme — data tier, caching, async, observability, scaling path, and the 3 ADRs.                                                                             |
| [Multi-Database Proposal](architecture/multi-database/README.md) | **Deferred**              | An 8-project multi-DB + failover design. [ADR 0001](architecture/system-design/09-adr/0001-data-tier.md) chose a single primary + read replica + Redis cache instead.                  |
| [INFRA-HANDOFF](architecture/system-design/INFRA-HANDOFF.md)     | **Working notes**         | A personal ⬜/✅ checklist of dashboard/account steps. A task list, not documentation.                                                                                                 |
| [Getting Started](getting-started/index.md)                      | **Still accurate**        | Setup guide, [environment variables](getting-started/environment-variables.md), [local Supabase](getting-started/local-supabase.md).                                                   |
| [Operations](operations/google-drive-token-refresh.md)           | **Still accurate**        | [Drive token refresh](operations/google-drive-token-refresh.md), [PostHog setup](operations/posthog-setup-report.md).                                                                  |
| [Plans](plans/member-profile-full-width-layout.md)               | **Unimplemented**         | A proposal to remove the profile page's 1600px width cap. The cap is still in the code, so this is open work.                                                                          |
| [Diagrams](diagrams/)                                            | **Reference assets**      | Source `.drawio` files — problem-solving ER and data flow. (The homepage diagrams moved to [`features/01-public/01-homepage/diagrams/`](../features/01-public/01-homepage/diagrams/).) |

---

## The ADRs are still binding

Archiving moved these files; it did not reverse the decisions in them.

| ADR                                                                                 | Decision                                                        |
| ----------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| [0001 — Data Tier](architecture/system-design/09-adr/0001-data-tier.md)             | Single primary + read replica + Redis; defer the multi-DB split |
| [0002 — Async Tier](architecture/system-design/09-adr/0002-async-tier.md)           | Postgres-backed job queue with at-least-once delivery           |
| [0003 — Strict Layering](architecture/system-design/09-adr/0003-strict-layering.md) | All database access goes through the DAL                        |

ADR 0003 in particular is the rationale behind the layering that
[`../architecture/`](../architecture/README.md) documents as current practice.

## The multi-database proposal is not dead

ADR 0001 deferred it; it did not reject it. The
[scaling path](architecture/system-design/07-scaling-path.md) still names it as
the response at roughly **100× current write throughput**, gated by a measured
trigger rather than a guess. If that trigger fires, read the proposal first —
the tradeoff analysis and migration plan are still sound; only the timing was
wrong.

## Setup guides live here too

[Getting Started](getting-started/index.md) and the
[operations runbooks](operations/google-drive-token-refresh.md) are archived for
tidiness, not because they are wrong. They are still the instructions to follow
when setting up a machine or rotating a Google token.

---

## Related

| Document                                           | Covers                      |
| -------------------------------------------------- | --------------------------- |
| [Documentation Index](../README.md)                | Current documentation       |
| [Feature Catalog](../features/README.md)           | What the app does today     |
| [Architecture Overview](../architecture/README.md) | Layering rules in force now |
