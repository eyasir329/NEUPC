# Phase 2 — DFD, Use Cases & Architecture

How the route works, what data moves through it, and where it is stored.

Everything here is verified against the code at `33bba78`.

---

## Use cases

One actor, because the route is unauthenticated and renders identically for
every visitor.

| Use case                     | Actor   | Implementation                                         |
| ---------------------------- | ------- | ------------------------------------------------------ |
| View club identity and stats | Visitor | `Hero`                                                 |
| Read what the club does      | Visitor | `About`                                                |
| Browse events                | Visitor | `Events`                                               |
| Browse achievements          | Visitor | `Achievements`                                         |
| Browse articles              | Visitor | `Blogs`                                                |
| Begin joining                | Visitor | `Join` → `/join`                                       |
| Reach an existing account    | Visitor | `Join` → `/account`                                    |
| Index the page               | Crawler | `buildMetadata`, `OrganizationJsonLd`, `WebsiteJsonLd` |

No use case on this route mutates state.

## Context diagram (DFD level 0)

![DFD level 0](assets/png/dfd-level-0.png)

The significant property: **no arrow runs from the visitor into a data store.**
The route is read-only, which is what makes a single shared cache safe for all
visitors.

## DFD level 1

![DFD level 1](assets/png/dfd-level-1.png)

| Process | Responsibility                                  |
| ------- | ----------------------------------------------- |
| P1      | `app/page.js` — SSR entry, prop distribution    |
| P2      | `getHomePageData` — aggregation and outer cache |
| P3      | Section rendering — six client components       |
| P4      | Client-side enhancement after hydration         |

### Data stores

| Store | Table(s)                          | Read for                           |
| ----- | --------------------------------- | ---------------------------------- |
| D1    | `website_settings`                | Hero, about, join copy, labels     |
| D2    | `events`                          | Upcoming (6), featured, recent (3) |
| D3    | `blog_posts`                      | Featured, recent (6)               |
| D4    | `achievements`                    | Achievement cards                  |
| D5    | `participation_records` + `users` | Participation, joined to identity  |

> **D5 has no visibility filter.** Unlike events, blogs and roadmaps — each of
> which gates on a published status — `getPublicParticipationRecords` returns
> every row, joined to member names and avatars. Creating a participation record
> publishes it. See
> [Achievements](../13-achievements/README.md#what-getpublicparticipations-exposes).

## Request sequence

![Request sequence](assets/png/request-sequence.png)

Both cache layers can short-circuit the request independently. A request that
hits the outer cache issues no reads at all.

## Runtime architecture

![Runtime flow](assets/png/runtime-flow.png)

`getHomePageData` issues eleven reads through one `Promise.all`:

| Read                                                                                | Window | Tag                              |
| ----------------------------------------------------------------------------------- | ------ | -------------------------------- |
| `getHeroData`, `getAboutData`, `getJoinPageData`, `getAllPublicSettings`            | 3600s  | `settings`                       |
| `getPublicUpcomingEvents(6)`, `getPublicFeaturedEvents`, `getPublicRecentEvents(3)` | 300s   | `events`                         |
| `getPublicAchievements`                                                             | 300s   | `achievements`                   |
| `getPublicParticipations`                                                           | 300s   | `participations`, `achievements` |
| `getPublicFeaturedBlogs`, `getPublicRecentBlogs(6)`                                 | 300s   | `blogs`                          |

### Caching model

![Two cache layers](assets/png/cache-layers.png)

Each read is cached individually; `getHomePageData` wraps the composed result in
a **second** cache at 300s under the tag `homepage`.

**`revalidateTag('settings')` does not refresh the homepage.** The inner read
re-runs, but the outer entry keeps serving the previously composed payload until
its own window elapses. Revalidate `homepage` to publish immediately.

### Failure behaviour

![Fallback path](assets/png/fallback-path.png)

The `catch` in `getHomePageData` re-awaits `getHeroData()` and `getAboutData()`,
so the page keeps its identity copy and drops the rest — which maps exactly onto
the [MVP scope in Phase 1](01-idea-and-requirements.md#mvp-scope-in-hindsight).

Two properties to know:

- **The re-awaits are unguarded.** They are safe only because both functions
  catch internally. If either were changed to propagate, the route would fail.
- **The degraded result is cached for 300s**, so one transient error empties
  three sections for five minutes.

## Data model

![Data model](assets/png/data-model.png)

The route owns no table. Every row it renders is authored by another feature.
Full schema: [database-schema.md](../../../reference/database-schema.md).

## Architectural decisions

| Decision                               | Rationale                                              |
| -------------------------------------- | ------------------------------------------------------ |
| Single aggregated fetch                | One round of parallel reads rather than six sequential |
| Second cache over the composed payload | Avoids re-composing on every request                   |
| Settings-backed copy                   | Editable without a migration or deploy                 |
| Server component, client sections      | Data resolves server-side; sections animate            |
| `dynamic(..., { ssr: false })` for 3D  | Keeps the 3D bundle out of the initial payload         |
| No API route                           | Server component reads the data layer directly         |

The last is worth stating: this route calls **no** API endpoint. It is not in
[api-routes.md](../../../reference/api-routes.md) because it has no entry there.

## Related

| Document                                                     | Covers                              |
| ------------------------------------------------------------ | ----------------------------------- |
| [Phase 1 — Idea & Requirements](01-idea-and-requirements.md) | What this architecture must satisfy |
| [Phase 3 — Wireframes & UX](03-wireframes-and-ux.md)         | How it reaches the screen           |
| [System architecture](../../../architecture/README.md)       | App-wide layering                   |
| [Database schema](../../../reference/database-schema.md)     | Full ERD                            |
