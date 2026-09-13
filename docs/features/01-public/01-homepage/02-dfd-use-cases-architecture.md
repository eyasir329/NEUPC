# Phase 2 — DFD, Use Cases & Architecture

How the design satisfies the requirements in
[Phase 1](01-idea-and-requirements.md): what data moves, where it is stored,
how it is cached, and what happens when it fails.

| Field       | Value                               |
| ----------- | ----------------------------------- |
| Scope       | Route `/` only                      |
| Verified at | `c414f06` (`refactor/safe-cleanup`) |
| Traces to   | Phase 1 §6, §9, §10, §12, §14, §19  |
| Status      | Current                             |

Every figure below was read from the source, not carried forward from an
earlier revision. Where the architecture fails a Phase 1 requirement, the row
says so rather than describing intent.

---

## Contents

| §                                                            | §                                                            |
| ------------------------------------------------------------ | ------------------------------------------------------------ |
| [1. Use cases](#1-use-cases)                                 | [7. Caching model](#7-caching-model)                         |
| [2. Context diagram (DFD 0)](#2-context-diagram-dfd-level-0) | [8. Failure behaviour](#8-failure-behaviour)                 |
| [3. DFD level 1](#3-dfd-level-1)                             | [9. Data model](#9-data-model)                               |
| [4. Data stores](#4-data-stores)                             | [10. Architectural decisions](#10-architectural-decisions)   |
| [5. Request sequence](#5-request-sequence)                   | [11. Requirement coverage](#11-requirement-coverage)         |
| [6. Runtime architecture](#6-runtime-architecture)           | [12. Known architectural gaps](#12-known-architectural-gaps) |

---

## 1. Use cases

One actor, because the route is unauthenticated and renders identically for
every visitor (Phase 1 NFR-4, NFR-6).

| UC    | Use case                           | Actor   | Implementation                                         | Story      |
| ----- | ---------------------------------- | ------- | ------------------------------------------------------ | ---------- |
| UC-1  | View club identity and live counts | Visitor | `Hero` + `getHomepageCounts`                           | US-1, US-2 |
| UC-2  | Read what the club does            | Visitor | `About`                                                | US-1       |
| UC-3  | Browse events                      | Visitor | `Events`                                               | US-2       |
| UC-4  | Browse achievements                | Visitor | `Achievements`                                         | US-2       |
| UC-5  | Browse articles                    | Visitor | `Blogs`                                                | US-2       |
| UC-6  | Explore the learning roadmap       | Visitor | `Hero3DCanvas`                                         | US-6       |
| UC-7  | Read a public announcement         | Visitor | `NoticeBanner`                                         | US-10      |
| UC-8  | Begin joining                      | Visitor | `Hero` → `/join`                                       | US-3       |
| UC-9  | Reach an existing account          | Visitor | `Join` → `/account`                                    | US-4       |
| UC-10 | Contact the club                   | Visitor | `Join` → `/contact`                                    | US-5       |
| UC-11 | Index the page                     | Crawler | `buildMetadata`, `OrganizationJsonLd`, `WebsiteJsonLd` | US-11      |

**No use case on this route mutates state.** That is Phase 1 NFR-5, and it is
what makes a single shared cache safe for every visitor.

## 2. Context diagram (DFD level 0)

![DFD level 0](assets/png/dfd-level-0.png)

The significant property: **no arrow runs from the visitor into a data store.**
The route accepts no input, writes nothing, and reads no per-visitor state —
Phase 1 NFR-4 through NFR-6, visible as a structural fact rather than a claim.

## 3. DFD level 1

![DFD level 1](assets/png/dfd-level-1.png)

| Process | Responsibility                                     | Satisfies          |
| ------- | -------------------------------------------------- | ------------------ |
| P1      | `app/page.js` — SSR entry, prop distribution       | FR-1–FR-13         |
| P2      | `getHomePageData` — aggregation and outer cache    | NFR-1, FR-16       |
| P3      | Section rendering — six client components + banner | FR-1–FR-5, FR-21   |
| P4      | Client-side enhancement after hydration            | FR-11–FR-13, FR-20 |

## 4. Data stores

| Store | Table(s)                | Read for                           | Filter                       | Rows |
| ----- | ----------------------- | ---------------------------------- | ---------------------------- | ---- |
| D1    | `website_settings`      | All copy, labels, roadmap nodes    | By category                  | ~100 |
| D2    | `events`                | Upcoming (6), featured, recent (3) | Published statuses           | 5    |
| D3    | `blog_posts`            | Featured, recent (6)               | `status = 'published'`       | 6    |
| D4    | `achievements`          | Cards and stat band                | **None — full table**        | 12   |
| D5    | `participation_records` | Year + count only                  | **None — full table**        | 20   |
| D6    | `notices`               | One public announcement            | Not expired, audience public | 1    |
| D7    | `users`                 | Author and participant identity    | Joined                       | 96   |

Two stores carry architectural consequences:

> **D4 and D5 are read without a `LIMIT`** because the stat band counts medals
> and distinct years across the whole table. Immaterial at 12 and 20 rows; past
> a few hundred it should become a database aggregate (Phase 1 FR-25, R-8,
> AS-4).

> **D5 has no visibility filter.** Unlike D2 and D3, which gate on a published
> status, every participation record is public on creation. This is Phase 1
> BR-8 and R-1 — the one architectural decision made by accident rather than
> intent. See
> [Achievements](../13-achievements/README.md#what-getpublicparticipations-exposes).

Counting queries use `supabaseAdmin` for D5 because `participation_records` is
RLS-restricted for the anonymous role; the public client silently returns `0`.

## 5. Request sequence

![Request sequence](assets/png/request-sequence.png)

Both cache layers can short-circuit the request independently. A request that
hits the outer cache issues **no reads at all** — the common case, and the
reason NFR-1 holds under load.

## 6. Runtime architecture

![Runtime flow](assets/png/runtime-flow.png)

`getHomePageData` issues **thirteen reads** through one `Promise.all`, composing
a **fourteen-field** payload.

### Settings tier — 3600s, tag `settings`

| Read                   | Supplies                           | FR           |
| ---------------------- | ---------------------------------- | ------------ |
| `getHeroData`          | Hero title, department, university | FR-1         |
| `getAboutData`         | About copy, mission, vision        | FR-2         |
| `getJoinPageData`      | Join benefits                      | FR-6         |
| `getAllPublicSettings` | Site-wide labels, roadmap nodes    | FR-11, FR-14 |

### Content tier — 300s

| Read                          | Tag                              | FR    |
| ----------------------------- | -------------------------------- | ----- |
| `getPublicUpcomingEvents(6)`  | `events`                         | FR-3  |
| `getPublicFeaturedEvents`     | `events`                         | FR-3  |
| `getPublicRecentEvents(3)`    | `events`                         | FR-3  |
| `getPublicAchievements`       | `achievements`                   | FR-4  |
| `getPublicParticipationYears` | `participations`, `achievements` | FR-4  |
| `getPublicFeaturedBlogs`      | `blogs`                          | FR-5  |
| `getPublicRecentBlogs(6)`     | `blogs`                          | FR-5  |
| `getHomepageCounts`           | —                                | FR-10 |

### Announcement tier — 120s, tag `notices`

| Read               | Supplies                | FR    |
| ------------------ | ----------------------- | ----- |
| `getPublicNotices` | Candidate announcements | FR-21 |

The announcement tier is cached at 120s at source, but **the outer wrapper caps
it at 300s** on this route — see [§7](#7-caching-model). That is a known
mismatch against Phase 1 AS-2.

### Payload

Fourteen fields. `settings` reaches all six sections; `stats` and `counts` reach
two; the rest map one-to-one. Full prop contract:
[Phase 5](05-frontend-backend-database.md#3-prop-contract).

## 7. Caching model

![Two cache layers](assets/png/cache-layers.png)

Each read is cached individually; `getHomePageData` wraps the composed result in
a **second** cache at 300s under the tag `homepage`.

| Layer | Window | Tag        | Caches               |
| ----- | ------ | ---------- | -------------------- |
| Inner | 3600s  | `settings` | Four settings reads  |
| Inner | 300s   | per type   | Eight content reads  |
| Inner | 120s   | `notices`  | Announcement read    |
| Outer | 300s   | `homepage` | The composed payload |

**`revalidateTag('settings')` does not refresh the homepage.** The inner read
re-runs, but the outer entry keeps serving the previously composed payload until
its own window elapses. Revalidate `homepage` to publish immediately.

Two consequences follow from the outer layer dominating:

| Effect                           | Detail                                                      |
| -------------------------------- | ----------------------------------------------------------- |
| Long inner windows are capped    | 3600s settings reads refresh every 300s on this route       |
| Short inner windows are extended | 120s notices are served up to 300s stale — contradicts AS-2 |

The second is a real mismatch: an announcement is the most time-sensitive
content on the page and receives the least responsive cache. Phase 1 OD-3 asks
whether that is acceptable; the architecture currently assumes yes.

## 8. Failure behaviour

![Fallback path](assets/png/fallback-path.png)

```js
} catch {
  return {
    hero: await getHeroData(),
    about: await getAboutData(),
    events: [], featuredEvents: [], /* …eleven fields emptied… */
  };
}
```

The `catch` re-awaits `getHeroData()` and `getAboutData()`, so the page keeps
its identity copy and drops everything else. That maps exactly onto the Phase 1
[MVP tiering](01-idea-and-requirements.md#23-mvp): the Core tier survives, the
Confidence tier does not.

| Property                        | Behaviour                                                  | Assessment |
| ------------------------------- | ---------------------------------------------------------- | ---------- |
| Page still returns 200          | Yes — FR-16 holds                                          | ✅         |
| Hero and About retain copy      | Yes — the two re-awaits                                    | ✅         |
| Sections render empty states    | Yes — never `undefined`                                    | ✅         |
| Key parity between both objects | Yes — fourteen fields in each, checked programmatically    | ✅         |
| Degraded result is cached       | **Yes, 300s under `homepage`**                             | ⚠️         |
| The re-awaits are guarded       | **No** — safe only because both functions catch internally | ⚠️         |

The two ⚠️ rows are Phase 1 R-2 and the FR-16 caveat. The events listing already
solves the first by catching _outside_ its cache boundary — see
[Events](../10-events/README.md#getpubliceventspage-puts-its-trycatch-outside-the-cache--deliberately).
Adopting that pattern here is Phase 1 FR-22.

### Degraded counts

`getHomepageCounts` returns `null` rather than zeros on failure, so `Hero` can
distinguish "the reads failed" from "the club genuinely has nothing". The
component then falls back to configured settings, and only then to em-dash
placeholders — Phase 1 BR-6, which exists so the page never invents a figure.

## 9. Data model

![Data model](assets/png/data-model.png)

The route owns no table. Every row it renders is authored by another feature,
which is why Phase 1 §13 assigns content ownership elsewhere.

Full schema: [database-schema.md](../../../reference/database-schema.md).

## 10. Architectural decisions

| ID    | Decision                                         | Rationale                                                      | Satisfies       |
| ----- | ------------------------------------------------ | -------------------------------------------------------------- | --------------- |
| AD-1  | Single aggregated fetch                          | One round of parallel reads rather than six sequential         | NFR-1           |
| AD-2  | Second cache over the composed payload           | Avoids re-composing on every request                           | NFR-1           |
| AD-3  | Settings-backed copy                             | Editable without a migration or deploy                         | NFR-8, G-6      |
| AD-4  | Server component, client sections                | Data resolves server-side; sections animate after hydration    | NFR-1, FR-20    |
| AD-5  | `dynamic(..., { ssr: false })` for the 3D canvas | Keeps the largest dependency out of the initial payload        | NFR-2           |
| AD-6  | No API route                                     | The server component reads the data layer directly             | NFR-1           |
| AD-7  | Counts computed in the database, not fetched     | Removes an ownership burden nobody carried                     | FR-10, BR-5     |
| AD-8  | Counts return `null`, never zeros, on failure    | Lets the caller distinguish failure from emptiness             | BR-6            |
| AD-9  | Announcements opt in by audience                 | Internal notices cannot leak to the public page                | BR-3            |
| AD-10 | At most one announcement rendered                | Keeps the banner from becoming a feed                          | BR-4            |
| AD-11 | A dedicated light read for participation years   | The stat band needs `year` and a count, not photos             | FR-25 (partial) |
| AD-12 | `supabaseAdmin` for RLS-restricted counts        | The anon client silently returns 0 for `participation_records` | FR-10           |

AD-6 is worth stating explicitly: this route calls **no** API endpoint, which is
why it has no entry in
[api-routes.md](../../../reference/api-routes.md).

AD-12 was discovered by observation, not design — the first implementation used
the public client and rendered `0 Participations` against 20 real rows.

## 11. Requirement coverage

Every Phase 1 functional requirement, mapped to the architectural element that
delivers it. Requirements with no architectural component are marked —.

| FR    | Delivered by                                  | Layer        | Status |
| ----- | --------------------------------------------- | ------------ | ------ |
| FR-1  | `getHeroData` → `Hero`                        | Settings     | ✅     |
| FR-2  | `getAboutData` → `About`                      | Settings     | ✅     |
| FR-3  | Three event reads → `Events`                  | Content      | ✅     |
| FR-4  | `getPublicAchievements` + participation years | Content      | ✅     |
| FR-5  | Two blog reads → `Blogs`                      | Content      | ✅     |
| FR-6  | Static link in `Hero`                         | —            | ✅     |
| FR-7  | Static link in `Join`                         | —            | ✅     |
| FR-8  | Static link in `Join`                         | —            | ✅     |
| FR-9  | Static link in `About`                        | —            | ✅     |
| FR-10 | `getHomepageCounts` → `Hero`                  | Content      | ✅     |
| FR-11 | `hero_roadmap_nodes` → `Hero3DCanvas`         | Settings     | ✅     |
| FR-12 | Client state in `Achievements`                | P4           | ✅     |
| FR-13 | `ScrollProgress`, `ScrollToTop`               | P4           | ✅     |
| FR-14 | `website_settings` across all tiers           | Settings     | ✅     |
| FR-15 | `buildMetadata`, two JSON-LD components       | Build-time   | ⚠️     |
| FR-16 | `catch` branch of `getHomePageData`           | P2           | ⚠️     |
| FR-17 | Tailwind breakpoints in each section          | P3           | ✅     |
| FR-18 | `min-h-11` in each section                    | P3           | ✅     |
| FR-19 | `overflow-x-clip` on `<main>`                 | P1           | ✅     |
| FR-20 | CSS media query + `Hero` `matchMedia`         | P3, P4       | ✅     |
| FR-21 | `getPublicNotices` → `NoticeBanner`           | Announcement | ✅     |

Non-functional coverage:

| NFR    | Delivered by                                        | Status |
| ------ | --------------------------------------------------- | ------ |
| NFR-1  | AD-1, AD-2, AD-6                                    | ✅     |
| NFR-2  | AD-5                                                | ✅     |
| NFR-3  | `catch` branch — but see [§8](#8-failure-behaviour) | ⚠️     |
| NFR-4  | No `auth()` call anywhere on the path               | ✅     |
| NFR-5  | No section imports an action                        | ✅     |
| NFR-6  | No `cookies()`/`headers()`; one shared cache        | ✅     |
| NFR-7  | Query-level filters — except D5                     | ⚠️     |
| NFR-8  | AD-3                                                | ✅     |
| NFR-9  | `app/error.js` boundary                             | ✅     |
| NFR-10 | Nothing — no test suite exists                      | ⚡     |

## 12. Known architectural gaps

Where the architecture does not yet satisfy Phase 1. Each links to the backlog
item that would close it.

| Gap                                                 | Requirement | Backlog | Risk |
| --------------------------------------------------- | ----------- | ------- | ---- |
| Degraded renders are cached 300s                    | NFR-3       | FR-22   | R-2  |
| D5 has no visibility filter                         | NFR-7, BR-8 | FR-23   | R-1  |
| Metadata and JSON-LD cannot reflect settings        | FR-15       | FR-24   | R-7  |
| D4 and D5 read without a `LIMIT`                    | AS-4        | FR-25   | R-8  |
| The page waits on the slowest of thirteen reads     | NFR-1       | FR-27   | —    |
| Announcements are capped at 300s by the outer cache | AS-2, OD-3  | —       | —    |
| No automated verification of any of the above       | NFR-10      | FR-28   | R-3  |

The last row is what makes the others durable problems rather than transient
ones: every architectural property documented here can regress silently.

## Related

| Document                                                                            | Covers                              |
| ----------------------------------------------------------------------------------- | ----------------------------------- |
| [Phase 1 — Idea & requirements](01-idea-and-requirements.md)                        | What this architecture must satisfy |
| [Phase 3 — Wireframes & UX](03-wireframes-and-ux.md)                                | How it reaches the screen           |
| [Phase 5 — Frontend, backend & database](05-frontend-backend-database.md)           | Implementation and defects          |
| [Phase 6 — Testing, deployment & maintenance](06-testing-deployment-maintenance.md) | Verification status                 |
| [System architecture](../../../architecture/README.md)                              | App-wide layering                   |
| [Database schema](../../../reference/database-schema.md)                            | Full ERD                            |
