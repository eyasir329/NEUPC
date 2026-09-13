# Phase 5 — Frontend, Backend & Database

How the route is built: the module layout, the prop contract, the data layer,
and the defects that remain.

| Field       | Value                                              |
| ----------- | -------------------------------------------------- |
| Scope       | Route `/` — implementation                         |
| Verified at | `50a2a37` (`refactor/safe-cleanup`)                |
| Traces to   | Phase 1 §9, §12 · Phase 2 §6, §8, §10 · Phase 4 §5 |
| Status      | Current                                            |

---

## Contents

| §                                              | §                                                  |
| ---------------------------------------------- | -------------------------------------------------- |
| [1. Module layout](#1-module-layout)           | [6. Derived fields](#6-derived-fields)             |
| [2. Rendering model](#2-rendering-model)       | [7. Database access](#7-database-access)           |
| [3. Prop contract](#3-prop-contract)           | [8. Known defects](#8-known-defects)               |
| [4. Default mechanisms](#4-default-mechanisms) | [9. Resolved defects](#9-resolved-defects)         |
| [5. Data layer](#5-data-layer)                 | [10. Extending the route](#10-extending-the-route) |

---

## 1. Module layout

| Concern         | Path                                                                                      | Lines |
| --------------- | ----------------------------------------------------------------------------------------- | ----- |
| Route           | [`app/page.js`](../../../../app/page.js)                                                  | 100   |
| Aggregation     | [`public-actions.js`](../../../../app/_lib/actions/public-actions.js) → `getHomePageData` | —     |
| Data layer      | [`services/data/misc.js`](../../../../app/_lib/services/data/misc.js) and siblings        | —     |
| Metadata        | [`config/seo.js`](../../../../app/_lib/config/seo.js)                                     | —     |
| Structured data | [`ui/JsonLd.js`](../../../../app/_components/ui/JsonLd.js)                                | —     |

### Section components

| Component      | Lines | Client | Notes                             |
| -------------- | ----- | ------ | --------------------------------- |
| `Hero`         | 390   | Yes    | Largest; owns parallax and canvas |
| `Achievements` | 403   | Yes    | Largest overall; slider state     |
| `About`        | 264   | Yes    |                                   |
| `Events`       | 251   | Yes    |                                   |
| `Blogs`        | 236   | Yes    |                                   |
| `Join`         | 183   | Yes    |                                   |
| `NoticeBanner` | 77    | Yes    | Smallest; conditional render      |

The route itself is 100 lines. Every section is a client component — the server
component fetches and distributes props, nothing more.

## 2. Rendering model

`app/page.js` is an async **server component**. All seven sections carry
`'use client'` and animate with `framer-motion`.

"Server-rendered" describes the _data_, not the components: the payload resolves
on the server and is embedded in the initial HTML, after which the sections
hydrate. This is Phase 2 AD-4.

| Stage   | Where  | What                                      |
| ------- | ------ | ----------------------------------------- |
| Fetch   | Server | `getHomePageData` — 13 reads, one payload |
| Render  | Server | HTML + two JSON-LD blocks                 |
| Hydrate | Client | Scroll reveals, slider, canvas, scroll UI |

`Hero` additionally loads `Hero3DCanvas` through `dynamic(..., { ssr: false })`,
keeping `three` out of the server render and the initial payload (Phase 2 AD-5,
Phase 4 §7).

## 3. Prop contract

![Payload to section props](assets/png/prop-flow.png)

`getHomePageData` returns **fourteen fields**. `settings` reaches all six content
sections; `stats` and `counts` reach two; the rest map one-to-one.

| Section        | Signature                                                                |
| -------------- | ------------------------------------------------------------------------ |
| `NoticeBanner` | `{ notices = [] }`                                                       |
| `Hero`         | `{ data = {}, settings = {}, stats = [], counts = null }`                |
| `About`        | `{ data = {}, settings = {} }`                                           |
| `Events`       | `{ events = [], featuredEvents = [], recentEvents = [], settings = {} }` |
| `Achievements` | `{ achievements = [], participations = [], stats = [], settings = {} }`  |
| `Blogs`        | `{ blogs = [], featuredBlogs = [], recentBlogs = [], settings = {} }`    |
| `Join`         | `{ benefits, settings = {} }`                                            |

### Field-to-section map

| Payload field                  | Consumed by                           |
| ------------------------------ | ------------------------------------- |
| `hero`                         | `Hero.data`                           |
| `about`                        | `About.data`                          |
| `events` + two                 | `Events`                              |
| `achievements`                 | `Achievements`                        |
| `participations`               | `Achievements` — count and years only |
| `featuredBlogs`, `recentBlogs` | `Blogs`                               |
| `stats`                        | `Hero`, `Achievements`                |
| `counts`                       | `Hero`                                |
| `notices`                      | `NoticeBanner`                        |
| `joinBenefits`                 | `Join.benefits`                       |
| `settings`                     | all six content sections              |

## 4. Default mechanisms

Every prop is safe against a missing value, by one of four mechanisms. Knowing
which applies matters when adding a field, because they fail differently.

| Mechanism                   | Used by                                           | Fails as                       |
| --------------------------- | ------------------------------------------------- | ------------------------------ |
| Default parameter           | Most props                                        | Empty render                   |
| In-body `Array.isArray`     | `Join.benefits` — the only prop without a default | Empty render                   |
| Per-field `DEFAULTS` object | `Hero.data`, `About.data`                         | Default copy                   |
| Explicit `null` check       | `Hero.counts`                                     | Falls to `stats`, then em dash |

The fourth is deliberate: `getHomepageCounts` returns `null` rather than zeros on
failure, so `Hero` can distinguish "the reads failed" from "the club genuinely
has nothing" (Phase 2 AD-8, Phase 1 BR-6).

## 5. Data layer

There is **no backend for this route** in the usual sense — no API endpoint, no
server action, no request handler. The server component calls the data layer
directly (Phase 2 AD-6).

```
app/page.js  →  getHomePageData()  →  public-actions.js  →  services/data/  →  Supabase
```

This is why the route has no entry in
[api-routes.md](../../../reference/api-routes.md).

### Functions added for this route

| Function                      | Module              | Purpose                                        |
| ----------------------------- | ------------------- | ---------------------------------------------- |
| `getHomepageCounts`           | `misc.js`           | Four counts via `head: true`, no rows fetched  |
| `getParticipationYears`       | `misc.js`           | `year` column only — no photos or joined users |
| `getPublicParticipationYears` | `public-actions.js` | Cached wrapper, 300s                           |

Both exist because the homepage needs aggregates, not rows. `/gallery` and
`/achievements` still use the full `getPublicParticipationRecords` select.

## 6. Derived fields

Two payload fields are not direct read results.

| Field          | Composed from                | Note                                     |
| -------------- | ---------------------------- | ---------------------------------------- |
| `stats`        | `about.stats \|\| []`        | Editorial values; superseded by `counts` |
| `joinBenefits` | `getJoinPageData().benefits` | The `features` half serves `/join`       |

`stats` is now a fallback rather than the primary source — `Hero` prefers
`counts` (Phase 1 FR-10, BR-5).

## 7. Database access

| Client          | Used for                                 | Why                                          |
| --------------- | ---------------------------------------- | -------------------------------------------- |
| `supabase`      | Settings, events, blogs, achievements    | RLS permits anonymous reads                  |
| `supabaseAdmin` | `participation_records` counts and years | RLS blocks anon; the public client returns 0 |

The second row is Phase 2 AD-12, and it was found by observation: the first
implementation used the public client and rendered `0 Participations` against 20
real rows.

Tables and volumes: [Phase 2 §4](02-dfd-use-cases-architecture.md#4-data-stores).
Full schema: [database-schema.md](../../../reference/database-schema.md).

## 8. Known defects

Verified against `50a2a37`. Documented, not fixed.

| ID  | Defect                                                    | Impact                                                         | Backlog |
| --- | --------------------------------------------------------- | -------------------------------------------------------------- | ------- |
| D-1 | `getPublicParticipations` has no visibility filter        | Every participation record is world-readable with member names | FR-23   |
| D-2 | Degraded renders are cached 300s under `homepage`         | One transient error blanks three sections for five minutes     | FR-22   |
| D-3 | `Blogs` declares `blogs = []` — never passed, never read  | Dead prop implying a third list that does not exist            | —       |
| D-4 | Metadata and JSON-LD cannot reflect settings              | Club name in search results needs a deploy to change           | FR-24   |
| D-5 | `achievements` and `participation_records` read unbounded | Immaterial at 12 and 20 rows; matters past a few hundred       | FR-25   |
| D-6 | `Join` imports the whole icon library                     | `import * as Icons` defeats tree-shaking                       | FR-26   |
| D-7 | No automated test coverage                                | Every property documented here can regress silently            | FR-28   |

D-3 is the cheapest to close: a one-line removal with no caller to update.

## 9. Resolved defects

Recorded so the history is legible and nobody re-reports them.

| Was                                                                    | Resolution                                                      |
| ---------------------------------------------------------------------- | --------------------------------------------------------------- |
| `About` read `settings.homepage_mission` only, ignoring `data.mission` | Now reads `homepage_mission \|\| data.mission` — both keys work |
| `Hero` fell back to `DEFAULT_STATS` (`150+ Members`)                   | Now prefers live counts; the fallback is em dashes              |
| Homepage participation read pulled photos and joined users             | `getParticipationYears` selects `year` only                     |
| `getPublicNotices` existed with no consumer                            | `NoticeBanner` consumes it, opt-in by audience                  |

## 10. Extending the route

1. **New section** → add the read to `Promise.all` **and** a matching key to
   _both_ return objects in `getHomePageData`, with a fallback default matching
   the type the section expects. A field in one and not the other is `undefined`
   exactly when things are already failing.
2. **New section component** → `'use client'` only if it animates or holds state.
3. **Visual conventions** → [Phase 4 §10](04-ui-design-system.md#10-adding-a-section).
4. **Publishing a copy change** → revalidate `homepage`, not `settings` alone
   ([Phase 2 §7](02-dfd-use-cases-architecture.md#7-caching-model)).
5. **New aggregate** → count in the database with `head: true` rather than
   fetching rows; return `null` on failure, never zeros.

## Related

| Document                                                                            | Covers                       |
| ----------------------------------------------------------------------------------- | ---------------------------- |
| [Phase 1 — Idea & requirements](01-idea-and-requirements.md)                        | Requirements and backlog     |
| [Phase 2 — DFD, use cases & architecture](02-dfd-use-cases-architecture.md)         | Architecture and data stores |
| [Phase 3 — Wireframes & UX](03-wireframes-and-ux.md)                                | Layout and states            |
| [Phase 4 — UI design system](04-ui-design-system.md)                                | Tokens and components        |
| [Phase 6 — Testing, deployment & maintenance](06-testing-deployment-maintenance.md) | Verification status          |
| [data-service.md](../../../architecture/data-service.md)                            | Data-layer rules             |
