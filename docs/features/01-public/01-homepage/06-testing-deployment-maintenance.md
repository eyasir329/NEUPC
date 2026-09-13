# Phase 6 — Testing, Deployment & Maintenance

Verification status, production concerns, and what to watch after a change.

| Field       | Value                                        |
| ----------- | -------------------------------------------- |
| Scope       | Route `/` — verification and operations      |
| Verified at | `50a2a37` (`refactor/safe-cleanup`)          |
| Traces to   | Phase 1 §17, §18, §25, §26, §28 · Phase 5 §8 |
| Status      | Current                                      |

---

## Contents

| §                                                | §                                    |
| ------------------------------------------------ | ------------------------------------ |
| [1. Verification status](#1-verification-status) | [6. Deployment](#6-deployment)       |
| [2. Manual verification](#2-manual-verification) | [7. Monitoring](#7-monitoring)       |
| [3. Acceptance coverage](#3-acceptance-coverage) | [8. Maintenance](#8-maintenance)     |
| [4. Security](#4-security)                       | [9. Risk register](#9-risk-register) |
| [5. SEO and crawlers](#5-seo-and-crawlers)       |                                      |

---

## 1. Verification status

![Test coverage state](assets/png/test-coverage.png)

**There is no automated coverage.** `npm test` exits 1 by design, and no test
framework is installed — no Jest, Vitest, Playwright, Cypress or Testing Library
appears in `package.json`.

```json
"test": "echo 'ERROR: no test suite configured yet (Phase 2).' && exit 1"
```

What `npm run verify` actually checks:

| Step                   | Catches                                          |
| ---------------------- | ------------------------------------------------ |
| `npm run lint`         | ESLint violations                                |
| `npm run format:check` | Prettier drift                                   |
| `npm run build`        | Type errors, broken imports, build-time failures |

A passing `verify` means the route **compiles**. It says nothing about whether
`getHomePageData` returns the right shape, whether the fallback works, or
whether any section renders correctly.

> `npm run lint` is slow on this repository. Scope it to changed paths while
> iterating.

This is Phase 1 NFR-10 and R-3: every property documented across these six
phases can regress silently.

## 2. Manual verification

Until a suite exists, these are the checks worth running after a change. Each
maps to an acceptance criterion in
[Phase 1 §25](01-idea-and-requirements.md#25-acceptance-criteria).

### Happy path

`npm run dev`, open `/`, confirm:

1. Seven sections in order — banner (if any), Hero, About, Events,
   Achievements, Blogs, Join.
2. Hero stat row shows three **live** values, not em dashes (AC-3).
3. Featured and recent content appears in Events and Blogs.
4. No horizontal scroll at 375px (AC-8).

### Failure path

The highest-value check, because the degraded result is cached 300s.
Temporarily make one of the thirteen reads throw in `getHomePageData`, then
confirm:

1. The page still returns 200 (AC-6).
2. Hero and About keep their copy — the fallback re-awaits those two.
3. Events, Achievements and Blogs each show their empty state (AC-7).
4. No `undefined` reaches a section. This catches a field added to the success
   object but missing from the fallback (AC-14).

Revert the deliberate throw before committing.

### Live counts

1. Note the hero stat values.
2. Compare against the database:
   ```sql
   select
     (select count(*) from member_profiles where approved = true) as members,
     (select count(*) from achievements) as achievements,
     (select count(*) from participation_records) as participations;
   ```
3. They must match (AC-3). A zero where the database has rows means the RLS
   issue in [Phase 5 §7](05-frontend-backend-database.md#7-database-access) has
   regressed.

### Announcement banner

1. With no notice marked public, confirm **no banner renders** (AC-5).
2. Set a notice's `target_audience` to `public`, revalidate `homepage`, and
   confirm it appears above the hero.
3. Confirm only one renders even with several eligible.

### Caching

Load `/`, change content in the admin UI, reload — it should _not_ change.
Revalidate `homepage` (or wait 300s) and reload — it should (AC-12). If
revalidating `settings` alone changes it, the
[double-cache behaviour](02-dfd-use-cases-architecture.md#7-caching-model) has
changed and the docs need updating.

### Reduced motion

Enable the OS setting, reload, confirm hero parallax is disabled and the 3D
canvas does not mount (AC-9). The canvas is also gated at 768px, so check a
narrow viewport separately.

### Keyboard

Tab through the page and confirm every CTA shows a visible focus ring (AC-10).
Note that the 3D canvas cannot be reached this way — a known gap, not a
regression ([Phase 3 §12](03-wireframes-and-ux.md#12-known-ux-gaps)).

## 3. Acceptance coverage

Every Phase 1 acceptance criterion, and how it is currently verified.

| AC    | Verified by                          | Automated |
| ----- | ------------------------------------ | --------- |
| AC-1  | Happy path, step 1                   | No        |
| AC-2  | Happy path — CTA in first viewport   | No        |
| AC-3  | Live counts check                    | No        |
| AC-4  | Failure path — em dashes appear      | No        |
| AC-5  | Announcement banner check            | No        |
| AC-6  | Failure path, step 1                 | No        |
| AC-7  | Failure path, step 3                 | No        |
| AC-8  | Happy path, step 4                   | No        |
| AC-9  | Reduced motion check                 | No        |
| AC-10 | Keyboard check                       | No        |
| AC-11 | SEO check, steps 1–2                 | No        |
| AC-12 | Caching check                        | No        |
| AC-13 | Edit `about_mission`, confirm render | No        |
| AC-14 | Failure path, step 4                 | No        |

**Fourteen criteria, zero automated.** The suite below would change that.

### The suite that should exist

Ranked by value — regressions both likely and invisible.

| Level       | Assert                                                            | Closes      |
| ----------- | ----------------------------------------------------------------- | ----------- |
| Unit        | Success and fallback objects declare **identical key sets**       | AC-14       |
| Unit        | `statsFromCounts` returns `null` when every count is zero         | AC-4        |
| Unit        | `selectPublicNotice` rejects a notice without a public audience   | AC-5        |
| Unit        | `parseJsonSetting` handles object, JSON string, malformed, `null` | —           |
| Integration | A failing inner read degrades rather than throwing                | AC-6        |
| Integration | `Hero` with `counts: null` and `stats: []` renders em dashes      | AC-4        |
| Integration | `About` with neither mission key set renders `DEFAULTS.mission`   | AC-13       |
| E2E         | Section order; both JSON-LD tags present; no overflow at 375px    | AC-8, AC-11 |
| E2E         | CTAs keyboard-reachable with a visible focus ring                 | AC-10       |

The key-parity test is the one to write first: cheap, and it catches the defect
class described in
[Phase 5 §10](05-frontend-backend-database.md#10-extending-the-route).

No axe or Lighthouse run is wired up (Phase 1 A-8).

## 4. Security

| Concern          | Status on this route                           | NFR   |
| ---------------- | ---------------------------------------------- | ----- |
| Authentication   | None — `auth()` is never called, by design     | NFR-4 |
| Authorization    | None required — no privileged operation exists | NFR-4 |
| Input validation | Not applicable — no user input is accepted     | NFR-5 |
| Write protection | Not applicable — no write paths                | NFR-5 |
| Session data     | None read or written                           | NFR-6 |
| Data exposure    | **Open question** — see below                  | NFR-7 |

The route's security posture is simple because it does nothing: no session, no
input, no writes. The one real concern is outbound.

> **`getPublicParticipations` applies no visibility filter.** Every
> participation record is world-readable, joined to member names and avatars.
> Unlike events, blogs and roadmaps — each gated on a published status — there
> is no draft state. Creating a record publishes it.
> This is Phase 1 BR-8, R-1 and Phase 5 D-1.
> See [Achievements](../13-achievements/README.md#what-getpublicparticipations-exposes).

One mitigation is already in place: the notice banner defaults to _internal_,
so an admin note cannot reach the public page without an explicit audience
setting (Phase 2 AD-9).

## 5. SEO and crawlers

![SEO sources and outputs](assets/png/seo-outputs.png)

| Output                 | Source                                  | Note                                                   | SEO          |
| ---------------------- | --------------------------------------- | ------------------------------------------------------ | ------------ |
| `<title>`, meta        | `buildMetadata` in `config/seo.js`      | Module constant — **cannot** reflect settings          | SEO-1        |
| Keywords               | `BASE_KEYWORDS` (12) + 6 route-specific | Concatenated, not deduplicated                         | —            |
| Canonical, OG, Twitter | `buildMetadata`                         | OG/Twitter titles append `- NEUPC`; `<title>` does not | SEO-2        |
| 2 JSON-LD blocks       | `OrganizationJsonLd`, `WebsiteJsonLd`   | **Hardcoded** — drift from admin edits                 | SEO-3, SEO-4 |
| `/opengraph-image`     | `app/opengraph-image.js`                | `runtime: edge`, 1200×630 PNG                          | SEO-2        |
| `/sitemap.xml`         | `app/sitemap.js`                        | `/` at priority `1`; `lastModified` is a fixed date    | SEO-5        |
| `/robots.txt`          | `app/robots.js`                         | Allows `/`; blocks `GPTBot` and `CCBot`                | SEO-6, SEO-7 |

The AI-crawler blocks are a deliberate site-wide policy, not an oversight.
Removing them is a policy decision.

### Verifying SEO by hand

1. `curl -s localhost:3000 | grep -o '<title>[^<]*'` — title renders.
2. Confirm two `application/ld+json` blocks are present (AC-11).
3. Paste the rendered JSON-LD into the
   [Schema Markup Validator](https://validator.schema.org/).
4. Visit `/opengraph-image` — it should return a PNG.
5. Visit `/sitemap.xml` and `/robots.txt` — both are generated routes.
6. Confirm `canonical` points at the production host, not the fallback.

> **`NEXT_PUBLIC_SITE_URL` must be set in production.** Unset, every canonical
> URL, JSON-LD `url` and sitemap entry silently falls back to
> `neupc.vercel.app`. The fallback is duplicated across four files, so a change
> must be made in all of them. Phase 1 R-6.

## 6. Deployment

Deployment is app-wide and not route-scoped. Nothing about `/` requires special
handling: no migrations, no environment variables of its own, no background jobs.

The only route-specific concern is **content configuration**. Since FR-10, the
statistics no longer need configuring — they compute themselves — but the copy
still does:

| Setting              | If unset                                       | Severity |
| -------------------- | ---------------------------------------------- | -------- |
| `hero_*`             | Component defaults render                      | Low      |
| `about_*`            | Component defaults render                      | Low      |
| `homepage_mission`   | Falls back to `about_mission`, then `DEFAULTS` | Low      |
| `join_benefits`      | No benefit cards render                        | Medium   |
| `hero_roadmap_nodes` | Canvas renders its own defaults                | Low      |
| `about_stats`        | **No longer needed** — counts are computed     | None     |

### Pre-deployment checklist

| Check                                             | Why                                     |
| ------------------------------------------------- | --------------------------------------- |
| `NEXT_PUBLIC_SITE_URL` set to the production host | R-6 — wrong canonical host gets indexed |
| `npm run verify` passes                           | Route compiles                          |
| Hero stats show live values, not em dashes        | Confirms DB reachability and RLS        |
| At least one event has a publishable status       | Otherwise the upcoming list is empty    |

The last is content readiness, not a defect: all five events are currently
`completed`, so the hero's upcoming list is empty while Events still renders.

## 7. Monitoring

No route-specific monitoring exists. PostHog is initialised app-wide in
[`app/layout.js`](../../../../app/layout.js) and captures page views, but **no
homepage section emits a custom event** (Phase 1 AN-1 through AN-6).

| Signal                        | Why it matters                                                  | Instrumented |
| ----------------------------- | --------------------------------------------------------------- | ------------ |
| Fallback-path occurrence rate | A cached degraded render looks identical to a quiet day         | ⚡ AN-6      |
| `/` → `/join` conversion      | The page's primary goal (G-3) is currently unmeasurable         | ⚡ AN-2      |
| CTA attribution               | Which CTA drives joins                                          | ⚡ AN-3      |
| Cache hit ratio on `homepage` | A collapse means the outer cache is being invalidated too often | ⚡           |
| Scroll depth to Join          | Whether visitors reach the conversion band                      | ⚡ AN-4      |

The first two are the meaningful gaps. A failure is presently invisible, and so
is success.

## 8. Maintenance

### After changing this route

| Change                        | Also update                                              |
| ----------------------------- | -------------------------------------------------------- |
| Added a payload field         | **Both** return objects in `getHomePageData`; Phase 5 §3 |
| Changed a cache window or tag | Phase 2 §7 and the runtime-flow diagram                  |
| Added or reordered a section  | Phase 3 §4, §5; the wireframes and page-skeleton diagram |
| Changed a design token        | Phase 4 §1; the colour-palette diagram                   |
| Added a requirement           | Phase 1 §9 and §29; Phase 2 §11                          |
| Fixed a defect                | Move it from Phase 5 §8 to §9                            |
| Published a copy change       | Revalidate `homepage`, not `settings` alone              |

### Documentation upkeep

Diagrams are generated from Mermaid sources:

```bash
node docs/features/01-public/01-homepage/assets/render.mjs
```

Edit the `.mmd`, never the PNG. See
[assets/README.md](assets/README.md) for the draw.io round-trip.

> **Numbered sections break inbound anchors.** Every phase uses `§N` headings,
> so renaming or renumbering one invalidates links from the other five. Run the
> link check after any structural edit.

## 9. Risk register

Phase 1 §28 risks, with their current mitigation status.

| ID   | Risk                                              | Status   | Mitigation                                    |
| ---- | ------------------------------------------------- | -------- | --------------------------------------------- |
| R-1  | Participation records expose member data          | **Open** | FR-23 — add a visibility filter               |
| R-2  | A transient read error degrades the page for 300s | **Open** | FR-22 — catch outside the cache boundary      |
| R-3  | Payload field added to success but not fallback   | **Open** | FR-28 — key-parity test                       |
| R-4  | Content goes stale and the club looks inactive    | **Open** | Track content freshness                       |
| R-5  | Conversion drops with no way to detect it         | **Open** | AN-2, AN-3                                    |
| R-6  | `NEXT_PUBLIC_SITE_URL` unset → wrong host indexed | **Open** | Pre-deployment checklist, [§6](#6-deployment) |
| R-7  | JSON-LD drifts from admin-edited copy             | **Open** | FR-24                                         |
| R-8  | Unbounded achievement reads degrade as data grows | **Open** | FR-25                                         |
| R-9  | A new JS animation ships without a motion guard   | **Open** | Documented in Phase 4 §6                      |
| R-10 | Contrast fails WCAG AA on accent text             | **Open** | A-8 — run axe or Lighthouse                   |

**Every risk is open.** Two were partially reduced by recent work — computing
statistics removed a staleness vector from R-4, and the notice banner's
audience gate prevents a new instance of R-1 — but none is closed.

R-1 and R-5 remain the two worth acting on first: one is a live privacy
exposure, the other means the page's primary goal cannot be measured.

## Related

| Document                                                                    | Covers                     |
| --------------------------------------------------------------------------- | -------------------------- |
| [Phase 1 — Idea & requirements](01-idea-and-requirements.md)                | Acceptance criteria, risks |
| [Phase 2 — DFD, use cases & architecture](02-dfd-use-cases-architecture.md) | Caching and failure model  |
| [Phase 3 — Wireframes & UX](03-wireframes-and-ux.md)                        | UX gaps                    |
| [Phase 4 — UI design system](04-ui-design-system.md)                        | Design system gaps         |
| [Phase 5 — Frontend, backend & database](05-frontend-backend-database.md)   | Implementation and defects |
