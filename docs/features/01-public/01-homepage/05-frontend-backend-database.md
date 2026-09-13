# Phase 5 — Frontend, Backend & Database

How the route is actually built: the prop contract, the data layer, and the
defects found while documenting it.

---

## Source files

| Concern         | Path                                                                                      |
| --------------- | ----------------------------------------------------------------------------------------- |
| Route           | [`app/page.js`](../../../../app/page.js) — 95 lines                                       |
| Aggregation     | [`public-actions.js`](../../../../app/_lib/actions/public-actions.js) → `getHomePageData` |
| Sections        | [`app/_components/sections/`](../../../../app/_components/sections/) — 6 files            |
| Metadata        | [`config/seo.js`](../../../../app/_lib/config/seo.js)                                     |
| Structured data | [`ui/JsonLd.js`](../../../../app/_components/ui/JsonLd.js)                                |

## Frontend

### Rendering model

`app/page.js` is an async **server component**. All six sections carry
`'use client'` and animate with `framer-motion`. The server component only
fetches and distributes props — it renders no markup beyond the `<main>` wrapper
and the JSON-LD tags.

"Server-rendered" therefore describes the _data_, not the components: the
payload resolves on the server and is embedded in the initial HTML, after which
the sections hydrate.

### Prop contract

![Payload to section props](assets/png/prop-flow.png)

`getHomePageData` returns twelve fields. `settings` goes to all six sections;
`stats` goes to two; the rest map one-to-one.

| Section        | Signature                                                                |
| -------------- | ------------------------------------------------------------------------ |
| `Hero`         | `{ data = {}, settings = {}, stats = [] }`                               |
| `About`        | `{ data = {}, settings = {} }`                                           |
| `Events`       | `{ events = [], featuredEvents = [], recentEvents = [], settings = {} }` |
| `Achievements` | `{ achievements = [], participations = [], stats = [], settings = {} }`  |
| `Blogs`        | `{ blogs = [], featuredBlogs = [], recentBlogs = [], settings = {} }`    |
| `Join`         | `{ benefits, settings = {} }`                                            |

Every prop is safe against a missing value by one of three mechanisms: a default
parameter (most), an in-body `Array.isArray` guard (`Join.benefits`, the only
prop without a default), or a per-field `DEFAULTS` object (`Hero`, `About`).

## Backend

There is **no backend for this route** in the usual sense. No API endpoint, no
server action, no request handler — the server component calls the data layer
directly.

```
app/page.js  →  getHomePageData()  →  public-actions.js  →  services/data/  →  Supabase
```

This is why the route has no entry in
[api-routes.md](../../../reference/api-routes.md). Layering rules:
[data-service.md](../../../architecture/data-service.md).

### Derived fields

Two payload fields are not direct read results:

- **`stats`** — composed as `stats: about.stats || []`, sourced from
  `parseJsonSetting(settings.about_stats, [])`. Hand-maintained editorial values.
- **`joinBenefits`** — one half of `getJoinPageData()`'s `{ benefits, features }`;
  the `features` half serves `/join`.

## Database

The route owns no table. Six tables are read, all authored by other features:

| Table                   | Read for                                                      |
| ----------------------- | ------------------------------------------------------------- |
| `website_settings`      | Hero copy, About copy, join benefits, stats, site-wide labels |
| `events`                | Upcoming (6), featured, recent (3)                            |
| `blog_posts`            | Featured and recent (6)                                       |
| `achievements`          | Achievement cards                                             |
| `participation_records` | Contest participation, joined to `users`                      |
| `users`                 | Author and participant names and avatars                      |

Full schema: [database-schema.md](../../../reference/database-schema.md).

## Known defects

Verified against `33bba78`. Documented, not fixed.

| Defect                                                                                                                     | Impact                                                                                                                                             |
| -------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `About` reads `settings.homepage_mission` / `homepage_vision`, **not** the `data.mission` it is passed                     | Editing `about_mission` changes `/about` and silently no-ops here. Unset values render hardcoded `DEFAULTS.mission` with no placeholder indicator. |
| `Blogs` declares `blogs = []` ([`Blogs.js:155`](../../../../app/_components/sections/Blogs.js)) — never passed, never read | Dead prop implying a third list that does not exist. One-line removal, no callers.                                                                 |
| `Hero` falls back to `DEFAULT_STATS` (`150+ Members`, `40+ Contests`, `12 Awards`)                                         | With `about_stats` unset, visitors see plausible figures presented as real data.                                                                   |
| Degraded renders are cached 300s under `homepage`                                                                          | One transient error blanks three sections for five minutes.                                                                                        |
| `getPublicParticipations` has no visibility filter                                                                         | Every participation record is world-readable, joined to member names.                                                                              |

`homepage_mission` is a real writable key — see
[`settings-actions.js:223`](../../../../app/_lib/actions/settings-actions.js).

## Extending the route

1. **New section** → add the read to `Promise.all` **and** a matching key to
   _both_ return objects in `getHomePageData`, with a fallback default matching
   the type the section expects.
2. **New section component** → `'use client'` only if it animates or holds state.
3. **Publishing a copy change** → revalidate `homepage`, not `settings` alone.
4. **Making stats real** → add a dedicated cached read; do not overload
   `about.stats`, which is editorial content.

## Related

| Document                                                                            | Covers           |
| ----------------------------------------------------------------------------------- | ---------------- |
| [Phase 4 — UI design system](04-ui-design-system.md)                                | The visual layer |
| [Phase 6 — Testing, deployment & maintenance](06-testing-deployment-maintenance.md) | Verification     |
| [Homepage](README.md)                                                               | Route reference  |
| [data-service.md](../../../architecture/data-service.md)                            | Data-layer rules |
