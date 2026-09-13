# Homepage

The public root route `/`. One server component resolves the whole page from a
single cached call and hands the result to six client-rendered sections. No
writes, no session, no per-visitor variation.

**Route:** `/` ([`app/page.js`](../../../../app/page.js))
**Actions:** [`public-actions.js`](../../../../app/_lib/actions/public-actions.js) → `getHomePageData`
**Sections:** [`app/_components/sections/`](../../../../app/_components/sections/) — `Hero`, `About`, `Events`, `Achievements`, `Blogs`, `Join`
**Tables:** `website_settings`, `events`, `blog_posts`, `achievements`, `participation_records`, `users`

> Scope: the root route. Content shown here is authored elsewhere — see
> [Content Management](../../05-staff/02-content-management/README.md),
> [Events](../../00-shared/04-events/README.md),
> [Achievements](../../00-shared/05-achievements/README.md), and
> [Administration](../../06-admin/02-administration/README.md#site-settings).

---

## Documentation

Six phases, each a separate document.

| Phase                                                                         | Covers                                                      |
| ----------------------------------------------------------------------------- | ----------------------------------------------------------- |
| [1 — Idea & requirements](01-idea-and-requirements.md)                        | Problem, users, functional and non-functional requirements  |
| [2 — DFD, use cases & architecture](02-dfd-use-cases-architecture.md)         | Use cases, DFD 0/1, sequence, caching, failure behaviour    |
| [3 — Wireframes & UX](03-wireframes-and-ux.md)                                | Information architecture, user flow, wireframes, responsive |
| [4 — UI design system](04-ui-design-system.md)                                | Tokens, typography, components, states, motion              |
| [5 — Frontend, backend & database](05-frontend-backend-database.md)           | Rendering model, prop contract, data layer, known defects   |
| [6 — Testing, deployment & maintenance](06-testing-deployment-maintenance.md) | Coverage, security, SEO, deployment, upkeep                 |

[`assets/`](assets/) holds 17 Mermaid sources and their rendered PNGs — see
[assets/README.md](assets/README.md) for the render and draw.io workflow.

> **Phase 1 is derived, not recovered.** No requirements were recorded when this
> route was built. That document reconstructs them from shipped behaviour and
> labels every claim as observed or inferred.

## Start here

| If you are…                        | Read                                                                                                                 |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| New to the route                   | [Phase 2](02-dfd-use-cases-architecture.md)                                                                          |
| Changing what the page displays    | [Phase 5](05-frontend-backend-database.md), then [Phase 6](06-testing-deployment-maintenance.md#manual-verification) |
| Changing how it looks              | [Phase 4](04-ui-design-system.md#10-adding-a-section)                                                                |
| Debugging stale or missing content | [Phase 2 — caching](02-dfd-use-cases-architecture.md#7-caching-model)                                                |

## Known defects

Verified against `33bba78`. Documented, not fixed. Full detail in
[Phase 5](05-frontend-backend-database.md#known-defects).

| Defect                                                                   | Impact                                                         |
| ------------------------------------------------------------------------ | -------------------------------------------------------------- |
| `About` reads `settings.homepage_mission`, not the `data.mission` passed | Editing `about_mission` silently no-ops on this route          |
| `Blogs` declares a `blogs` prop that is never passed or read             | Dead prop implying a list that does not exist                  |
| `Hero` falls back to hardcoded `DEFAULT_STATS`                           | Placeholder figures render as real data                        |
| Degraded renders are cached 300s                                         | One transient error blanks three sections for five minutes     |
| `getPublicParticipations` has no visibility filter                       | Every participation record is world-readable with member names |
| No automated tests                                                       | All of the above can regress silently                          |

## Related

| Document                                                                   | Covers                                             |
| -------------------------------------------------------------------------- | -------------------------------------------------- |
| [Category index](../README.md)                                             | All public routes                                  |
| [About](../04-about/README.md)                                             | Reuses the same `about` payload                    |
| [Join](../06-join/README.md)                                               | Consumes `join_features` from the same action      |
| [Events](../10-events/README.md)                                           | Public events, and the catch-outside-cache pattern |
| [Achievements](../13-achievements/README.md)                               | Participation record exposure                      |
| [System architecture](../../../architecture/README.md)                     | App-wide layering                                  |
| [Database schema](../../../reference/database-schema.md)                   | Full ERD                                           |
| [Administration](../../06-admin/02-administration/README.md#site-settings) | Where hero, about, and stats copy is edited        |
