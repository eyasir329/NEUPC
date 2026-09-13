# Phase 1 — Idea & Requirements

What the root route `/` is for, who it serves, what it does today, and what it
should do next.

> **These requirements are derived, not recovered.** No product brief, user
> stories, or acceptance criteria were recorded when this route was built — the
> git history contains implementation commits only. Everything below is
> reconstructed from what the shipped code demonstrably does, and labelled
> **Observed** (verifiable in the code) or **Inferred** (a reasonable reading of
> intent). Treat inferred rows as proposals to confirm, not as history.

**Status key**

| Mark | Meaning                                                      |
| ---- | ------------------------------------------------------------ |
| ✅   | Implemented and verified against the code at `33bba78`       |
| ⚠️   | Implemented, but with a defect or caveat recorded in Phase 5 |
| ⚡   | Not implemented — proposed, with rationale                   |

---

## Problem statement

**Observed.** A university programming club needs a public front door: one page
that explains what the club is, shows that it is active, and gives a visitor a
route into membership.

The closest thing to a stated purpose in the codebase is `SITE_DESCRIPTION` in
[`config/seo.js`](../../../../app/_lib/config/seo.js):

> "Building a strong programming community at Netrokona University through
> competitive programming, workshops, mentorship, and ICPC preparation."

The homepage is the surface that has to convey that to someone who arrives
knowing nothing.

## Users

The route is unauthenticated and renders identically for everyone, so it has
exactly one user role.

| User               | Need                                                | Evidence                               |
| ------------------ | --------------------------------------------------- | -------------------------------------- |
| Prospective member | Understand what the club is; find how to join       | Observed — `/join` CTA in `Hero`       |
| Existing member    | Reach the authenticated area                        | Observed — `/account` link in `Join`   |
| General visitor    | See recent activity, events, achievements, articles | Observed — four content sections       |
| Search engine      | Index the club's identity and entry points          | Observed — metadata + 2 JSON-LD blocks |

There is no role-based variation on this route. Role-scoped surfaces begin at
`/account` — see
[Roles & Access Control](../../06-admin/01-roles-and-access/README.md).

## Functional requirements — implemented

Each row is traceable to shipped code and was re-verified against the component
source, not inferred from section names.

| ID    | Requirement                                          | Implementation                                           | Status |
| ----- | ---------------------------------------------------- | -------------------------------------------------------- | ------ |
| FR-1  | Present club identity — name, department, university | `Hero`, from `hero` settings                             | ✅     |
| FR-2  | Summarise what the club is and does                  | `About`, from `about` settings                           | ✅     |
| FR-3  | Show upcoming, featured and recent events            | `Events`, link → `/events`                               | ✅     |
| FR-4  | Show achievements and contest participation          | `Achievements`, link → `/achievements`                   | ✅     |
| FR-5  | Show featured and recent articles                    | `Blogs`, link → `/blogs`                                 | ✅     |
| FR-6  | Offer a membership call to action                    | **`Hero`** → `/join`                                     | ✅     |
| FR-7  | Let an existing member reach their account           | **`Join`** → `/account`                                  | ✅     |
| FR-8  | Provide a contact route                              | `Join` → `/contact`                                      | ✅     |
| FR-9  | Link to the club's detail page                       | `About` → `/about`                                       | ✅     |
| FR-10 | Show headline club statistics                        | `Hero` stat row, live counts via `getHomepageCounts`     | ✅     |
| FR-11 | Present an interactive learning roadmap              | `Hero3DCanvas`, nodes from `hero_roadmap_nodes` settings | ✅     |
| FR-12 | Let visitors browse achievements without leaving     | `Achievements` prev/next slider controls                 | ✅     |
| FR-13 | Indicate reading progress and offer return-to-top    | `ScrollProgress`, `ScrollToTop`                          | ✅     |
| FR-14 | Be editable without a deploy                         | All copy from `website_settings`                         | ✅     |
| FR-15 | Emit canonical metadata and structured data          | `buildMetadata`, `OrganizationJsonLd`, `WebsiteJsonLd`   | ⚠️     |
| FR-16 | Render usefully when content is unavailable          | Fallback path in `getHomePageData`                       | ⚠️     |

### Caveats on the ⚠️ rows

| ID    | Caveat                                                                                                                             |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------- |
| FR-15 | Metadata is a static module constant; JSON-LD is hardcoded and drifts from admin edits                                             |
| FR-16 | The degraded result is itself cached 300s, so one transient error blanks three sections for five minutes                           |

Full detail: [Phase 5 — Known defects](05-frontend-backend-database.md#known-defects).

### Corrections made in this revision

Two rows were wrong in the previous version of this document and are corrected
above:

- **FR-6** credited `Join` with the `/join` CTA. It is in
  [`Hero.js`](../../../../app/_components/sections/Hero.js) — `Join` links to
  `/account` and `/contact`, not `/join`.
- **FR-7** likewise. `/account` is
  [`Join.js:154`](../../../../app/_components/sections/Join.js).

FR-8 and FR-9 (contact and about links) were absent entirely, as were FR-11
through FR-13 — the 3D roadmap, the achievement slider, and the scroll UI.

## Explicit non-requirements

| ID    | Not required                    | Evidence                                         | Status |
| ----- | ------------------------------- | ------------------------------------------------ | ------ |
| NFR-A | No authentication on this route | `auth()` is never called in `page.js`            | ✅     |
| NFR-B | No write operations             | No section imports from `_lib/actions/`          | ✅     |
| NFR-C | No per-visitor personalisation  | No `cookies()` or `headers()`; shared 300s cache | ✅     |

All three were re-verified by grep, not assumed.

## Non-functional requirements

| Category        | Requirement                                                      | Status                                                                                       |
| --------------- | ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Performance     | Single aggregated fetch; cached response                         | ✅ one `Promise.all`, 300s cache                                                             |
| Availability    | Degrade rather than fail when a read errors                      | ⚠️ fallback works, but is cached                                                             |
| Accessibility   | Keyboard focus rings; 44px touch targets; reduced-motion support | ✅ see [Phase 4](04-ui-design-system.md)                                                     |
| SEO             | Canonical URL, OpenGraph, structured data                        | ⚠️ present but static — see [Phase 6](06-testing-deployment-maintenance.md#seo-and-crawlers) |
| Security        | No data exposure beyond what is intended public                  | ⚠️ see below                                                                                 |
| Maintainability | Content editable without a deploy                                | ✅ settings-backed                                                                           |
| Error handling  | Route-level error boundary                                       | ✅ [`app/error.js`](../../../../app/error.js)                                                |
| Testability     | Automated verification of the above                              | ⚡ no test suite exists                                                                      |

> **Security caveat.** `getPublicParticipations` applies no visibility filter,
> so every participation record reaches this page joined to member names and
> avatars. Whether that is intended has never been recorded. See
> [Phase 2](02-dfd-use-cases-architecture.md#data-stores).

## Improvement backlog

Each proposal is grounded in something already present in the codebase, so none
requires new infrastructure. Rows marked ✅ have since been implemented and
verified against a production build.

| ID    | Proposal                                                                   | Rationale                                                                                                                                                                                                                                                                                                                                             | Status |
| ----- | -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| FR-17 | Compute club statistics instead of hand-typing them                        | [`getPlatformStatistics()`](../../../../app/_lib/services/data/misc.js) already returns real member and contest counts. FR-10 currently displays editorial figures as fact.                                                                                                                                                                           | ✅     |
| FR-18 | Surface active notices on the homepage                                     | [`getPublicNotices`](../../../../app/_lib/actions/public-actions.js) exists, is cached at 120s, and **no route calls it**. A club front page that cannot announce anything is a real gap.                                                                                                                                                             | ✅     |
| FR-19 | Fix the `homepage_mission` / `about_mission` split                         | Two settings keys supply the same visible text; only one takes effect. See FR-2 caveat.                                                                                                                                                                                                                                                               | ✅     |
| FR-20 | Stream sections independently with `Suspense`                              | `page.js` uses no `Suspense`, so the whole page waits on the slowest of eleven reads.                                                                                                                                                                                                                                                                 | ⚡     |
| FR-21 | Catch read failures outside the cache boundary                             | [Events](../10-events/README.md#getpubliceventspage-puts-its-trycatch-outside-the-cache--deliberately) already does this. Would stop one transient error blanking the page for 300s.                                                                                                                                                                  | ⚡     |
| FR-22 | Make metadata and JSON-LD reflect site settings                            | Both are static constants today, so the club name in search results cannot be changed without a deploy.                                                                                                                                                                                                                                               | ⚡     |
| FR-23 | Add a visibility flag to participation records                             | Closes the exposure noted above; the admin UI alone is not enough — the filter must be added to the query.                                                                                                                                                                                                                                            | ⚡     |
| FR-24 | Add automated coverage, starting with fallback key parity                  | The single cheapest test that catches the most likely regression. See [Phase 6](06-testing-deployment-maintenance.md#the-suite-that-should-exist).                                                                                                                                                                                                    | ⚡     |
| FR-25 | Aggregate achievement counts in the database instead of fetching every row | `getAllAchievements` and `getPublicParticipationRecords` are **unbounded** — no `.limit()`. The homepage renders one featured card but fetches every achievement (joined to `member_achievements` → `users` → `member_profiles`) and every participation record (including `photos`, `team_members`, `featured_photo`) purely to compute four counts. | ✅     |
| FR-26 | Import lucide icons by name in `Join`                                      | [`Join.js:10`](../../../../app/_components/sections/Join.js) uses `import * as Icons from 'lucide-react'` for a dynamic `Icons[benefit.icon]` lookup, which defeats tree-shaking. `Achievements` already imports named icons. A static map of the icons actually used would keep the dynamic lookup and drop the rest.                                | ⚡     |

### Deliberately excluded

Proposals considered and rejected, so they are not re-raised:

| Idea                          | Why not                                                                                 |
| ----------------------------- | --------------------------------------------------------------------------------------- |
| Personalised homepage content | Breaks NFR-C and the shared cache that makes the route cheap                            |
| Client-side data fetching     | The aggregated server fetch is the route's main performance property                    |
| A third accent colour         | The lime/violet alternation is what keeps six dark sections distinct                    |
| Newsletter signup on `/`      | Introduces an unauthenticated write path; `/contact` already exists and is rate-limited |

## MVP scope, in hindsight

**Inferred.** Had this been scoped as an MVP, the minimum useful version is
FR-1, FR-2 and FR-6 — identity, explanation, and a way to join. Events,
achievements and blogs are activity signals that make the club look alive but
are not required for the page to do its job.

This matters for the
[fallback path](02-dfd-use-cases-architecture.md#failure-behaviour): when content
reads fail, the page retains exactly FR-1, FR-2 and FR-6 and drops the rest.
That behaviour is consistent with this scoping, whether or not it was reasoned
about at the time.

## Open questions

Decisions the code makes implicitly that someone should make deliberately:

1. **Are hero statistics meant to be real?** FR-17 assumes yes. If they are
   intentionally editorial, FR-10 should say so and the hardcoded fallback
   should be removed rather than computed.
2. **Should participation records be world-readable?** No filter exists today
   (FR-23).
3. **Should the club name in metadata follow site settings?** It cannot today
   (FR-22).
4. **Is the homepage expected to carry announcements?** `getPublicNotices` was
   written for something; nothing consumes it (FR-18).

## Related

| Document                                                                            | Covers                         |
| ----------------------------------------------------------------------------------- | ------------------------------ |
| [Phase 2 — DFD, use cases & architecture](02-dfd-use-cases-architecture.md)         | How the system satisfies these |
| [Phase 5 — Frontend, backend & database](05-frontend-backend-database.md)           | Defects behind the ⚠️ rows     |
| [Phase 6 — Testing, deployment & maintenance](06-testing-deployment-maintenance.md) | Verification status            |
| [Homepage](README.md)                                                               | Route reference                |
| [Roles & Access Control](../../06-admin/01-roles-and-access/README.md)              | Where role variation begins    |
