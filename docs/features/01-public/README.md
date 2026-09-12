# 01 · Public

Reachable with **no account**. Everything here is world-readable, server-rendered,
and served through
[`public-actions.js`](../../../app/_lib/actions/public-actions.js) with ISR
caching.

| #   | Feature                            | Covers                                              |
| --- | ---------------------------------- | --------------------------------------------------- |
| 01  | [Homepage](01-homepage/)           | Root route `/` — hero, featured content, club stats |
| 02  | [Contact & Enquiries](02-contact/) | Public contact form and the staff inbox behind it   |
| 03  | [Committee](03-committee/)         | Positions and officeholders                         |

Other public surfaces are documented with the feature that owns them:
`/blogs` and `/roadmaps` under [Content Management](../05-staff/02-content-management/),
`/events` under [Events](../00-shared/04-events/), `/achievements` under
[Achievements](../00-shared/05-achievements/), and `/user/[username]` under
[Member Profile](../03-member/05-member-profile/).

> **Treat everything on these pages as world-readable.** The public read path is
> separate from the authenticated one, so a new field does not become public by
> accident — but it also will not be hidden by accident. Decide explicitly.

Two write paths are reachable unauthenticated: the contact form and view/like
counters. Both are rate-limited and sanitized — see
[Contact](02-contact/) and
[Roles & Access Control](../06-admin/01-roles-and-access/).

---

[← Feature Catalog](../README.md)
