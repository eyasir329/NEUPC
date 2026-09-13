# 01 · Public

Reachable with **no account**. Everything here is world-readable and
server-rendered; most of it is served through
[`public-actions.js`](../../../app/_lib/actions/public-actions.js) with ISR
caching.

One folder per public route.

## Site pages

| #   | Feature                              | Route(s)                  | Covers                                            |
| --- | ------------------------------------ | ------------------------- | ------------------------------------------------- |
| 01  | [Homepage](01-homepage/)             | `/`                       | Hero, featured content, club stats                |
| 02  | [Contact & Enquiries](02-contact/)   | `/contact`                | Public contact form and the staff inbox behind it |
| 03  | [Committee](03-committee/)           | `/committee`              | Positions and officeholders                       |
| 04  | [About](04-about/)                   | `/about`                  | Mission, vision, org structure, team preview      |
| 05  | [Gallery](05-gallery/)               | `/gallery`                | Merged photo feed from two tables                 |
| 06  | [Join](06-join/)                     | `/join`                   | Membership pitch and CTA                          |
| 07  | [Authentication](07-authentication/) | `/login`, `/verify-email` | Google sign-in and email verification             |
| 08  | [Developers](08-developers/)         | `/developers`             | Credits, tech stack, project timeline             |
| 09  | [Legal](09-legal/)                   | `/privacy`, `/terms`      | Policy text — the only hardcoded public copy      |

## Content read paths

These routes are public, but the feature that owns each one — authoring,
publishing, moderation — is documented elsewhere. The docs below cover the
**public read path only** and link to the owning feature for the write side.

| #   | Feature                              | Route(s)                             | Owning feature                                           |
| --- | ------------------------------------ | ------------------------------------ | -------------------------------------------------------- |
| 10  | [Events](10-events/)                 | `/events`, `/events/[eventId]`       | [Events](../00-shared/04-events/)                        |
| 11  | [Blogs](11-blogs/)                   | `/blogs`, `/blogs/[blogId]`          | [Content Management](../05-staff/02-content-management/) |
| 12  | [Roadmaps](12-roadmaps/)             | `/roadmaps`, `/roadmaps/[roadmapId]` | [Content Management](../05-staff/02-content-management/) |
| 13  | [Achievements](13-achievements/)     | `/achievements`                      | [Achievements](../00-shared/05-achievements/)            |
| 14  | [Public Profile](14-public-profile/) | `/user/[username]`                   | [Member Profile](../03-member/05-member-profile/)        |

---

## Everything here is world-readable

> The public read path is separate from the authenticated one, so a new field
> does not become public by accident — but it also will not be hidden by
> accident. Decide explicitly.

Two gates do the work, and they are not equivalent:

| Surface                   | Gate                                                                                          |
| ------------------------- | --------------------------------------------------------------------------------------------- |
| Events, blogs, roadmaps   | A published/status filter in the query                                                        |
| Member profiles           | `approved = true` in `getMemberByUsername`                                                    |
| **Participation records** | **None** — see [Achievements](13-achievements/README.md#what-getpublicparticipations-exposes) |

`getPublicParticipationRecords` returns every row, joined to real member names
and avatars, with no visibility filter. Creating a participation record
publishes it.

## Unauthenticated write paths

Four writes are reachable with no session. They are not equally protected:

| Write                   | Route             | Protection                                          |
| ----------------------- | ----------------- | --------------------------------------------------- |
| Contact form submission | `/contact`        | Rate limited **and** sanitized                      |
| Email verification      | `/verify-email`   | Token match only — no rate limit, no expiry         |
| Blog view increment     | `/blogs/[blogId]` | **None**                                            |
| Blog like               | `/blogs/[blogId]` | **None** — `localStorage` guard is client-side only |

Only the contact form calls `rateLimit`. The blog counters have no session
check, no deduplication, and no throttle, which is why they are engagement
indicators rather than metrics — see
[Blogs](11-blogs/README.md#the-two-unauthenticated-writes) and
[Authentication](07-authentication/README.md).

## Caching at a glance

| Data                                       | Window | Tag(s)                                       |
| ------------------------------------------ | ------ | -------------------------------------------- |
| Settings-backed copy                       | 3600s  | `settings`                                   |
| Events, blogs, gallery, achievements lists | 300s   | `events`, `blogs`, `gallery`, `achievements` |
| Roadmap list, event facets                 | 600s   | `roadmaps`, `events`                         |
| Detail pages (event, blog, roadmap)        | 120s   | per type                                     |
| Committee                                  | 60s    | `committee`                                  |
| Public profile                             | 300s   | **none** — route-level `revalidate`          |

The public profile is the exception worth remembering: it caches at the route
level, so `revalidateTag` cannot publish a profile edit early.

---

[← Feature Catalog](../README.md)
