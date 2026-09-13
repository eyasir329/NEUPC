# Phase 1 — Idea & Requirements

Requirements specification for the public root route `/`.

| Field       | Value                                                 |
| ----------- | ----------------------------------------------------- |
| Scope       | Route `/` only                                        |
| Verified at | `ad45e80` (`refactor/safe-cleanup`)                   |
| Method      | Reconstructed from shipped code and the live database |
| Status      | Current                                               |

> **These requirements are derived, not recovered.** No product brief, user
> stories, or acceptance criteria were recorded when this route was built — the
> git history contains implementation commits only. Every claim below is either
> **Observed** (verifiable in the code or database today) or **Inferred** (a
> reasonable reading of intent). Inferred rows are proposals to confirm, not
> history. Where a requirement was written after the fact to describe existing
> behaviour, it is still traceable — see [§29](#29-requirement-traceability).

**Status key**

| Mark | Meaning                                    |
| ---- | ------------------------------------------ |
| ✅   | Implemented and verified                   |
| ⚠️   | Implemented with a known defect or caveat  |
| ⚡   | Not implemented — proposed, with rationale |
| ⛔   | Explicitly out of scope                    |

---

## Contents

| §                                                                  | §                                                            |
| ------------------------------------------------------------------ | ------------------------------------------------------------ |
| [1. Product idea](#1-product-idea)                                 | [16. Responsive requirements](#16-responsive-requirements)   |
| [2. Problem statement](#2-problem-statement)                       | [17. SEO requirements](#17-seo-requirements)                 |
| [3. Product goals](#3-product-goals)                               | [18. Analytics requirements](#18-analytics-requirements)     |
| [4. Target users](#4-target-users)                                 | [19. Edge cases and failures](#19-edge-cases-and-failures)   |
| [5. User journey](#5-user-journey)                                 | [20. Assumptions](#20-assumptions)                           |
| [6. User stories](#6-user-stories)                                 | [21. Dependencies](#21-dependencies)                         |
| [7. Information architecture](#7-information-architecture)         | [22. Scope](#22-scope)                                       |
| [8. Homepage sections](#8-homepage-sections)                       | [23. MVP](#23-mvp)                                           |
| [9. Functional requirements](#9-functional-requirements)           | [24. Priority](#24-priority)                                 |
| [10. Business rules](#10-business-rules)                           | [25. Acceptance criteria](#25-acceptance-criteria)           |
| [11. Content requirements](#11-content-requirements)               | [26. Success metrics](#26-success-metrics)                   |
| [12. Data requirements](#12-data-requirements)                     | [27. Open decisions](#27-open-decisions)                     |
| [13. Content ownership](#13-content-ownership)                     | [28. Risks](#28-risks)                                       |
| [14. Non-functional requirements](#14-non-functional-requirements) | [29. Requirement traceability](#29-requirement-traceability) |
| [15. Accessibility](#15-accessibility)                             |                                                              |

---

## 1. Product idea

**Observed.** A single public page that acts as the front door to the Netrokona
University Programming Club: it states what the club is, demonstrates that it is
active, and offers one obvious path into membership.

The page is deliberately the _only_ unauthenticated surface that aggregates
content from every other feature. Events, blogs, achievements and settings are
each authored elsewhere; `/` is where they converge for someone who has never
seen the site before.

## 2. Problem statement

A visitor arriving at the club's domain knows nothing. Within one screen they
need to learn what the club does, and within one scroll decide whether to join.

The closest thing to a recorded purpose is `SITE_DESCRIPTION` in
[`config/seo.js`](../../../../app/_lib/config/seo.js):

> "Building a strong programming community at Netrokona University through
> competitive programming, workshops, mentorship, and ICPC preparation."

Three failure modes this page exists to prevent:

| Failure                                | Consequence                             |
| -------------------------------------- | --------------------------------------- |
| Visitor cannot tell what the club does | Leaves without engaging                 |
| Club looks inactive or abandoned       | Prospective members do not apply        |
| No obvious next step                   | Interest does not convert to membership |

## 3. Product goals

**Inferred** from what the page prioritises structurally.

| ID  | Goal                                              | How the page pursues it                        |
| --- | ------------------------------------------------- | ---------------------------------------------- |
| G-1 | Establish credibility in the first viewport       | Hero with identity, live counts, 3D roadmap    |
| G-2 | Demonstrate ongoing activity                      | Events, achievements and blogs sections        |
| G-3 | Convert interest into a membership application    | `/join` CTA above the fold                     |
| G-4 | Serve existing members without a separate landing | `/account` link in the Join band               |
| G-5 | Be discoverable by search engines                 | Canonical metadata, two JSON-LD blocks         |
| G-6 | Stay current without engineering involvement      | All copy settings-backed, counts computed live |

G-6 is the one that shapes the architecture most: it is why nearly every string
on the page reads from `website_settings` rather than living in JSX.

## 4. Target users

The route is unauthenticated and renders identically for every visitor, so it
has one runtime role. These are audiences, not permission levels.

| Audience           | Arrives from                | Wants                                 | Evidence                                    |
| ------------------ | --------------------------- | ------------------------------------- | ------------------------------------------- |
| Prospective member | Search, word of mouth       | Understand the club; find how to join | `/join` CTA in `Hero`                       |
| Existing member    | Bookmark, direct navigation | Reach the authenticated area quickly  | `/account` link in `Join`                   |
| General visitor    | Search, social link         | See what the club has been doing      | Four content sections                       |
| Faculty or sponsor | Direct link                 | Judge legitimacy and track record     | Achievements, participation counts          |
| Search crawler     | Sitemap, links              | Index identity and entry points       | Metadata + `Organization`/`WebSite` JSON-LD |

Role-scoped surfaces begin at `/account` — see
[Roles & Access Control](../../06-admin/01-roles-and-access/README.md).

## 5. User journey

![User flow](assets/png/user-flow.png)

The route has exactly one decision point of its own — whether the aggregated
fetch succeeded — and every path away from it is a plain navigation. There are
no forms, no writes and no authenticated state, which is why the journey has no
validation or error branches.

| Stage    | What happens                                               |
| -------- | ---------------------------------------------------------- |
| Arrive   | `GET /` → cached payload or fresh aggregate                |
| Orient   | Hero: identity, live counts, CTAs                          |
| Evaluate | Scroll through About → Events → Achievements → Blogs       |
| Decide   | `/join`, `/account`, `/contact`, a content route, or leave |
| Convert  | `/join` → `/login` (Google OAuth) → authenticated area     |

## 6. User stories

Written to describe existing behaviour; each maps to a functional requirement
in [§9](#9-functional-requirements) and an acceptance criterion in
[§25](#25-acceptance-criteria).

| ID    | Story                                                                                                                  | FR               | Status |
| ----- | ---------------------------------------------------------------------------------------------------------------------- | ---------------- | ------ |
| US-1  | As a prospective member, I want to know what the club is within one screen, so I can decide whether to read on.        | FR-1, FR-2       | ✅     |
| US-2  | As a prospective member, I want proof the club is active, so I am not applying to a dormant group.                     | FR-3–FR-5, FR-10 | ✅     |
| US-3  | As a prospective member, I want an obvious way to join, so I do not have to hunt for it.                               | FR-6             | ✅     |
| US-4  | As an existing member, I want to reach my account from the homepage, so I do not need a separate bookmark.             | FR-7             | ✅     |
| US-5  | As a visitor with a question, I want a way to contact the club without creating an account.                            | FR-8             | ✅     |
| US-6  | As a curious visitor, I want to explore the learning path the club teaches, so I can judge its depth.                  | FR-11            | ✅     |
| US-7  | As a visitor on a phone, I want the page usable one-handed, so I do not abandon it.                                    | FR-17–FR-19      | ✅     |
| US-8  | As a visitor who prefers reduced motion, I want animation suppressed, so the page does not cause discomfort.           | FR-20            | ✅     |
| US-9  | As a club administrator, I want to edit homepage copy without a deploy, so announcements are not gated on engineering. | FR-14            | ✅     |
| US-10 | As a club administrator, I want to publish an announcement to the homepage, so visitors see time-sensitive news.       | FR-21            | ✅     |
| US-11 | As a search engine, I want structured data about the organisation, so I can present it correctly.                      | FR-15            | ⚠️     |
| US-12 | As a visitor arriving during an outage, I want the page to still explain the club, rather than show an error.          | FR-16            | ⚠️     |

## 7. Information architecture

`/` is the root of the public tier and links outward to six public routes plus
the authenticated area.

```
/                         ← this route
├── /about                club detail          (About section)
├── /events               event listing        (Events section)
├── /blogs                article listing      (Blogs section)
├── /achievements         contest record       (Achievements section)
├── /contact              enquiry form         (Join section)
├── /join                 membership pitch     (Hero CTA)
└── /account              authenticated area   (Join section, via /login)
```

Full public route map: [Category index](../README.md).

## 8. Homepage sections

Rendered in a fixed JSX order; there is no ordering configuration.

| #   | Section        | Purpose                                  | Primary data                         | Links to               |
| --- | -------------- | ---------------------------------------- | ------------------------------------ | ---------------------- |
| 0   | `NoticeBanner` | Time-sensitive announcement              | `notices` (public audience only)     | `/events`              |
| 1   | `Hero`         | Identity, live counts, primary CTA       | `hero` settings, `counts`            | `/join`, `/events`     |
| 2   | `About`        | What the club is and does                | `about` settings, `homepage_mission` | `/about`               |
| 3   | `Events`       | Upcoming, featured and recent events     | `events` table                       | `/events`              |
| 4   | `Achievements` | Contest record and stat band             | `achievements`, participation years  | `/achievements`        |
| 5   | `Blogs`        | Featured and recent articles             | `blog_posts` table                   | `/blogs`               |
| 6   | `Join`         | Membership benefits, account and contact | `join_benefits` setting              | `/account`, `/contact` |

Plus two non-content utilities: `ScrollProgress` (fixed reading indicator) and
`ScrollToTop` (appears past a scroll threshold).

Layout and spacing: [Phase 3](03-wireframes-and-ux.md).

## 9. Functional requirements

Every row was re-verified against component source, not inferred from section
names. See [§29](#29-requirement-traceability) for the full trace.

### Content and identity

| ID    | Requirement                                          | Implementation                                | Status |
| ----- | ---------------------------------------------------- | --------------------------------------------- | ------ |
| FR-1  | Present club identity — name, department, university | `Hero`, from `hero` settings                  | ✅     |
| FR-2  | Summarise what the club is and does                  | `About`, from `about` settings                | ✅     |
| FR-3  | Show upcoming, featured and recent events            | `Events`                                      | ✅     |
| FR-4  | Show achievements and contest participation          | `Achievements`                                | ✅     |
| FR-5  | Show featured and recent articles                    | `Blogs`                                       | ✅     |
| FR-10 | Show headline club statistics                        | `Hero` stat row, live via `getHomepageCounts` | ✅     |
| FR-21 | Surface a public announcement when one exists        | `NoticeBanner`, opt-in by `target_audience`   | ✅     |

### Navigation and conversion

| ID   | Requirement                                | Implementation      | Status |
| ---- | ------------------------------------------ | ------------------- | ------ |
| FR-6 | Offer a membership call to action          | `Hero` → `/join`    | ✅     |
| FR-7 | Let an existing member reach their account | `Join` → `/account` | ✅     |
| FR-8 | Provide a contact route                    | `Join` → `/contact` | ✅     |
| FR-9 | Link to the club's detail page             | `About` → `/about`  | ✅     |

### Interaction

| ID    | Requirement                                       | Implementation                                  | Status |
| ----- | ------------------------------------------------- | ----------------------------------------------- | ------ |
| FR-11 | Present an interactive learning roadmap           | `Hero3DCanvas`, nodes from `hero_roadmap_nodes` | ✅     |
| FR-12 | Let visitors browse achievements without leaving  | `Achievements` prev/next slider                 | ✅     |
| FR-13 | Indicate reading progress and offer return-to-top | `ScrollProgress`, `ScrollToTop`                 | ✅     |
| FR-20 | Suppress animation for reduced-motion users       | CSS media query + `Hero` `matchMedia` guard     | ✅     |

### Platform

| ID    | Requirement                                 | Implementation                                               | Status |
| ----- | ------------------------------------------- | ------------------------------------------------------------ | ------ |
| FR-14 | Be editable without a deploy                | All copy from `website_settings`                             | ✅     |
| FR-15 | Emit canonical metadata and structured data | `buildMetadata`, `OrganizationJsonLd`, `WebsiteJsonLd`       | ⚠️     |
| FR-16 | Render usefully when content is unavailable | Fallback path in `getHomePageData`                           | ⚠️     |
| FR-17 | Render correctly from 320px to 2560px       | Tailwind breakpoints; see [§16](#16-responsive-requirements) | ✅     |
| FR-18 | Meet 44px minimum touch targets             | `min-h-11` on every CTA                                      | ✅     |
| FR-19 | Avoid horizontal overflow at any width      | `overflow-x-clip` on `<main>`                                | ✅     |

### Caveats on ⚠️ rows

| ID    | Caveat                                                                                                   |
| ----- | -------------------------------------------------------------------------------------------------------- |
| FR-15 | Metadata is a static module constant and JSON-LD is hardcoded, so neither reflects admin settings edits  |
| FR-16 | The degraded result is itself cached 300s, so one transient error blanks three sections for five minutes |

Detail: [Phase 5 — Known defects](05-frontend-backend-database.md#8-known-defects).

## 10. Business rules

Rules the route enforces implicitly. Each is a decision someone could reverse,
so each is stated rather than left to be rediscovered in code.

| ID   | Rule                                                                     | Enforced by                                       | Status |
| ---- | ------------------------------------------------------------------------ | ------------------------------------------------- | ------ |
| BR-1 | Only published content appears                                           | Status filters in each read                       | ✅     |
| BR-2 | Only events with status `upcoming`/`ongoing`/`completed` count as public | `getPublishedEvents`, `getUpcomingEvents`         | ✅     |
| BR-3 | An announcement is internal unless explicitly marked public              | `NoticeBanner` audience allow-list                | ✅     |
| BR-4 | At most one announcement is shown at a time                              | `selectPublicNotice` returns the first eligible   | ✅     |
| BR-5 | Displayed statistics are live counts, never hand-entered figures         | `getHomepageCounts`, settings only as fallback    | ✅     |
| BR-6 | The page never invents a number it does not have                         | Em-dash placeholder when counts and settings fail | ✅     |
| BR-7 | Featured content outranks recent content in every section                | Ordering within `Events`, `Blogs`, `Achievements` | ✅     |
| BR-8 | Participation records are public on creation, with no draft state        | No visibility filter on the query                 | ⚠️     |

BR-8 is the one worth revisiting deliberately — see
[§27](#27-open-decisions) and [§28](#28-risks).

## 11. Content requirements

What must exist for the page to look complete, and what happens when it does
not. Verified against the live database.

| Content            | Source                               | Minimum for a complete page | Live value      | If missing                 |
| ------------------ | ------------------------------------ | --------------------------- | --------------- | -------------------------- |
| Club identity      | `hero_*` settings                    | Title, department           | Configured      | Component defaults render  |
| Mission and vision | `about_mission` / `homepage_mission` | Both set                    | Configured      | `DEFAULTS.mission` renders |
| Headline counts    | Computed                             | Any non-zero count          | 87 / 12 / 20    | Settings, then em dashes   |
| Events             | `events` table                       | 1 featured or recent        | 5 completed     | Empty state                |
| Achievements       | `achievements` table                 | 1 featured                  | 12 (2 featured) | Empty state                |
| Articles           | `blog_posts` table                   | 2 published                 | 6 published     | Empty state                |
| Join benefits      | `join_benefits` setting              | 3 entries                   | Configured      | No benefit cards           |
| Announcement       | `notices` table                      | Optional                    | 1, not public   | Banner does not render     |
| Roadmap nodes      | `hero_roadmap_nodes` setting         | Optional                    | Configured      | Canvas defaults            |

> **Content readiness gap.** No event currently has status `upcoming`, so the
> hero's "upcoming events" list is empty even though five events exist. The
> Events section still renders — one featured plus recent — but the page
> understates how active the club is. This is a content state, not a defect.

## 12. Data requirements

| Table                   | Read for                           | Filter                       | Volume    |
| ----------------------- | ---------------------------------- | ---------------------------- | --------- |
| `website_settings`      | All copy, labels, roadmap nodes    | By category                  | ~100 keys |
| `events`                | Upcoming (6), featured, recent (3) | Published statuses           | 5         |
| `blog_posts`            | Featured and recent (6)            | `status = 'published'`       | 6         |
| `achievements`          | Cards and stat band                | None — full table            | 12        |
| `participation_records` | Year + count only                  | None — full table            | 20        |
| `notices`               | One public announcement            | Not expired, audience public | 1         |
| `users`                 | Author and participant identity    | Joined                       | 96        |

Eleven reads resolve in one `Promise.all`, each independently cached. Full
model: [Phase 2 — Data model](02-dfd-use-cases-architecture.md#9-data-model).

**Constraint:** `achievements` and `participation_records` are read without a
`LIMIT`, because the stat band counts medals and distinct years across the whole
table. At current volume (12 and 20 rows) this is immaterial; past a few hundred
it should move to a database aggregate.

## 13. Content ownership

Who is responsible for keeping each surface current. Every settings write goes
through `saveSettingsAction`, which calls `requireAdmin()` — there is no
lower-privileged editor role for homepage copy.

| Content             | Owner     | Edited at                       | Cadence               |
| ------------------- | --------- | ------------------------------- | --------------------- |
| Hero and About copy | Admin     | `/account/admin/settings`       | Rarely                |
| Join benefits       | Admin     | `/account/admin/settings`       | Per intake cycle      |
| Roadmap nodes       | Admin     | `/account/admin/settings`       | Per curriculum change |
| Events              | Executive | `/account/executive/events`     | Per event             |
| Blog posts          | Executive | `/account/executive/blogs`      | Weekly                |
| Achievements        | Advisor   | `/account/advisor/achievements` | Per contest           |
| Announcements       | Executive | Notices admin                   | As needed             |
| Statistics          | _Nobody_  | Computed from the database      | Continuous            |

The last row is the point of FR-10: statistics used to be an ownership burden
that nobody carried, which is why the hero claimed "60+ members" against a real 87. Computing them removes the maintenance obligation entirely.

## 14. Non-functional requirements

| ID     | Category        | Requirement                                    | Status                                        |
| ------ | --------------- | ---------------------------------------------- | --------------------------------------------- |
| NFR-1  | Performance     | One aggregated fetch; cached response          | ✅ single `Promise.all`, 300s cache           |
| NFR-2  | Performance     | 3D bundle excluded from the initial payload    | ✅ `dynamic(..., { ssr: false })`             |
| NFR-3  | Availability    | Degrade rather than fail when a read errors    | ⚠️ works, but the degraded state is cached    |
| NFR-4  | Security        | No authentication required or accepted         | ✅ `auth()` never called                      |
| NFR-5  | Security        | No write path reachable from this route        | ✅ no section imports an action               |
| NFR-6  | Privacy         | No per-visitor tracking or personalisation     | ✅ no `cookies()`/`headers()`; shared cache   |
| NFR-7  | Privacy         | No data exposed beyond what is intended public | ⚠️ participation records — see BR-8           |
| NFR-8  | Maintainability | Content editable without a deploy              | ✅ settings-backed                            |
| NFR-9  | Reliability     | Route-level error boundary                     | ✅ [`app/error.js`](../../../../app/error.js) |
| NFR-10 | Testability     | Automated verification of the above            | ⚡ no test suite exists                       |

NFR-4 through NFR-6 are the route's defining constraints: they are what makes a
single shared 300-second cache safe for every visitor.

## 15. Accessibility

| ID  | Requirement                              | Implementation                                 | Status |
| --- | ---------------------------------------- | ---------------------------------------------- | ------ |
| A-1 | One `h1`, then a correct heading order   | `Hero` `motion.h1`; sections use `h2`/`h3`     | ✅     |
| A-2 | Visible keyboard focus on every control  | `focus-visible:ring-2`, section-matched colour | ✅     |
| A-3 | 44px minimum touch targets               | `min-h-11` / `min-h-[44px]`                    | ✅     |
| A-4 | Meaningful alternative text on images    | `alt` on every `Image` and `SafeImg`           | ✅     |
| A-5 | Labelled interactive controls            | `aria-label` on slider prev/next/dots          | ✅     |
| A-6 | Honour `prefers-reduced-motion`          | CSS media query **and** `Hero` JS guard        | ✅     |
| A-7 | Semantic landmarks                       | `<main>`, `<section>`, `<aside>` on the banner | ✅     |
| A-8 | Colour contrast verified against WCAG AA | Not measured                                   | ⚡     |
| A-9 | Skip link to main content                | Absent; `<main>` has no `id` target            | ⚡     |

A-6 needs both mechanisms: the hero parallax runs through `useScroll` /
`useTransform` in JavaScript, where a CSS media query cannot reach it. **Any new
JS-driven animation needs its own guard.**

A-8 and A-9 are the genuine gaps. No axe or Lighthouse run is wired up, so
contrast on accent text over dark surfaces is unverified; and there is no skip
link, so keyboard users tab through the full header on every visit. See
[Phase 3 §12](03-wireframes-and-ux.md#12-known-ux-gaps).

## 16. Responsive requirements

![Responsive ladder](assets/png/responsive-ladder.png)

| Breakpoint     | Requirement                                       | Status |
| -------------- | ------------------------------------------------- | ------ |
| 320–399px      | CTAs stack full width; no horizontal overflow     | ✅     |
| 400px          | CTAs sit side by side                             | ✅     |
| 640px (`sm`)   | Padding steps up to `py-24` / `px-6`              | ✅     |
| 768px (`md`)   | 3D canvas may mount; card grids go to two columns | ✅     |
| 1024px (`lg`)  | Sections reach `py-32`; grids go to three columns | ✅     |
| 1536px (`2xl`) | Hero content caps at `max-w-screen-2xl`           | ✅     |

The 400px breakpoint is a Tailwind arbitrary value, not a standard one. It
exists because two CTAs side by side overflow below roughly 400px and standard
`sm` (640px) does not catch it.

Below 768px the 3D canvas never mounts; two CSS layers stand in for it. That is
both a performance and a reduced-motion decision.

## 17. SEO requirements

![SEO outputs](assets/png/seo-outputs.png)

| ID    | Requirement                         | Implementation                  | Status |
| ----- | ----------------------------------- | ------------------------------- | ------ |
| SEO-1 | Canonical URL on every render       | `buildMetadata`                 | ⚠️     |
| SEO-2 | OpenGraph and Twitter card metadata | `buildMetadata`, 1200×630 image | ✅     |
| SEO-3 | `Organization` structured data      | `OrganizationJsonLd`            | ⚠️     |
| SEO-4 | `WebSite` structured data           | `WebsiteJsonLd`                 | ⚠️     |
| SEO-5 | Sitemap entry at highest priority   | `app/sitemap.js`, priority `1`  | ⚠️     |
| SEO-6 | Crawlable by general search engines | `robots.js` allows `/`          | ✅     |
| SEO-7 | AI training crawlers blocked        | `GPTBot`, `CCBot` disallowed    | ✅     |

Caveats: metadata is a module constant so it cannot reflect settings (SEO-1);
both JSON-LD blocks are hardcoded and drift from admin edits (SEO-3, SEO-4);
sitemap `lastModified` is a fixed date for every static page (SEO-5).

> **`NEXT_PUBLIC_SITE_URL` must be set in production.** Unset, every canonical
> URL, JSON-LD `url` and sitemap entry silently falls back to
> `neupc.vercel.app`. The fallback is duplicated across four files.

## 18. Analytics requirements

| ID   | Requirement                                      | Status                               |
| ---- | ------------------------------------------------ | ------------------------------------ |
| AN-1 | Page views captured                              | ✅ PostHog, app-wide via root layout |
| AN-2 | Conversion funnel `/` → `/join` → `/login`       | ⚡ no funnel defined                 |
| AN-3 | CTA click attribution (which CTA drove the join) | ⚡ no events emitted from this route |
| AN-4 | Section scroll depth                             | ⚡ not instrumented                  |
| AN-5 | 3D roadmap node engagement                       | ⚡ not instrumented                  |
| AN-6 | Fallback-path occurrence rate                    | ⚡ not instrumented                  |

Analytics is initialised once in [`app/layout.js`](../../../../app/layout.js) via
`PostHogIdentify`; **no homepage section emits a custom event**. AN-2 and AN-3
are the meaningful gap: the page's primary goal is conversion (G-3), and there
is currently no way to measure whether it achieves it.

AN-6 matters operationally — a cached degraded render looks identical to a quiet
day, so failures are presently invisible.

## 19. Edge cases and failures

| Scenario                                | Current behaviour                                             | Acceptable?        |
| --------------------------------------- | ------------------------------------------------------------- | ------------------ |
| One of eleven reads throws              | Fallback: Hero + About keep copy, three sections empty        | ⚠️ but cached 300s |
| All reads fail                          | Same fallback; page still renders                             | ✅                 |
| `getHomepageCounts` returns `null`      | Hero falls back to configured stats, then em dashes           | ✅                 |
| A count is legitimately zero            | Row still renders — only an all-zero result is rejected       | ✅                 |
| No published events                     | Events renders its empty state                                | ✅                 |
| No public announcement                  | Banner does not render at all                                 | ✅                 |
| Announcement lacks `target_audience`    | Treated as internal; not shown                                | ✅                 |
| Malformed JSON in a settings value      | `parseJsonSetting` returns the typed default                  | ✅                 |
| `about_stats` unset                     | Live counts are used instead                                  | ✅                 |
| Everything unset and counts unavailable | Em-dash placeholders — no invented figures                    | ✅                 |
| Reduced motion enabled                  | Parallax zeroed; 3D canvas never mounts                       | ✅                 |
| Viewport below 400px                    | CTAs stack; no horizontal scroll                              | ✅                 |
| JavaScript disabled                     | Server-rendered content readable; animations and slider inert | ✅                 |
| Route-level exception                   | `app/error.js` boundary                                       | ✅                 |

The single unacceptable row is the first: a transient error is cached for 300
seconds, so one failed read degrades the page for every visitor for five minutes.
Events already solves this by catching outside the cache boundary.

## 20. Assumptions

Stated so they can be challenged rather than silently inherited.

| ID   | Assumption                                               | If false                                     |
| ---- | -------------------------------------------------------- | -------------------------------------------- |
| AS-1 | All homepage content is safe to show anonymously         | Requires per-field visibility control        |
| AS-2 | 300s staleness is acceptable for every section           | Announcements would need a shorter window    |
| AS-3 | One announcement at a time is sufficient                 | Banner needs a carousel or list              |
| AS-4 | Content volume stays small (tens, not thousands of rows) | Unbounded achievement reads become a problem |
| AS-5 | Visitors read top to bottom                              | Section order would need reconsidering       |
| AS-6 | English-only is acceptable                               | Requires i18n across settings and components |
| AS-7 | Dark theme only is a deliberate brand choice             | Requires a full light-mode token set         |
| AS-8 | Participation records are intended to be public          | BR-8 becomes a privacy incident              |

AS-8 is assumed only because the code does it, not because anyone recorded the
decision. It is the weakest assumption here.

## 21. Dependencies

| Dependency             | Used for                             | Failure mode                         |
| ---------------------- | ------------------------------------ | ------------------------------------ |
| Supabase PostgreSQL    | All eleven reads                     | Fallback path; page still renders    |
| `next/cache`           | Both cache layers                    | Every request recomputes             |
| `framer-motion`        | Scroll reveals in all six sections   | Sections would not animate in        |
| `three`                | `Hero3DCanvas` only                  | Lazy-loaded; hero renders without it |
| `lucide-react`         | Icons in `Join`, `Achievements`      | Icons missing                        |
| `next/image`           | About and achievement imagery        | Unoptimised images                   |
| Google Fonts           | Inter, Space Grotesk, JetBrains Mono | Fallback system stack                |
| PostHog                | Page-view analytics                  | No analytics; page unaffected        |
| `NEXT_PUBLIC_SITE_URL` | Canonical URLs, JSON-LD, sitemap     | Silently wrong host indexed          |

Only Supabase is on the critical render path, and even that degrades rather than
fails. `three` is the largest dependency and is deliberately excluded from the
initial payload.

## 22. Scope

### In scope

| Area                                       | Notes                                         |
| ------------------------------------------ | --------------------------------------------- |
| The root route `/` and its six sections    | Plus the notice banner and scroll utilities   |
| Aggregation, caching and failure behaviour | `getHomePageData` and its eleven reads        |
| Presentation of content authored elsewhere | Read-only; no authoring on this route         |
| Public metadata and structured data        | Metadata, JSON-LD, sitemap and robots entries |
| Anonymous rendering only                   | One shared cache for every visitor            |

### Out of scope

| Area                                  | Owned by                                                             | Status |
| ------------------------------------- | -------------------------------------------------------------------- | ------ |
| Authoring events, blogs, achievements | [Content Management](../../05-staff/02-content-management/README.md) | ⛔     |
| Membership application flow           | [Membership](../../02-guest/01-membership/README.md)                 | ⛔     |
| Authentication and sessions           | [Authentication](../07-authentication/README.md)                     | ⛔     |
| Everything under `/account`           | Role-scoped dashboards                                               | ⛔     |
| Detail pages for any content type     | Their own routes                                                     | ⛔     |
| Per-visitor personalisation           | Excluded by NFR-6 — would break the shared cache                     | ⛔     |
| Any write operation                   | Excluded by NFR-5                                                    | ⛔     |
| CI, deployment, monitoring            | App-wide, not route-scoped                                           | ⛔     |

**Rejected proposals**, recorded so they are not re-raised:

| Idea                          | Why not                                                                   |
| ----------------------------- | ------------------------------------------------------------------------- |
| Personalised homepage content | Breaks NFR-6 and the shared cache that makes the route cheap              |
| Client-side data fetching     | The aggregated server fetch is the route's main performance property      |
| A third accent colour         | Lime/violet alternation is what keeps six dark sections distinct          |
| Newsletter signup on `/`      | Adds an unauthenticated write path; `/contact` exists and is rate-limited |

## 23. MVP

**Inferred.** The minimum version that does the job is identity, explanation and
a way to join — FR-1, FR-2 and FR-6. Everything else is an activity signal that
increases confidence without being load-bearing.

| Tier       | Requirements               | Rationale                                |
| ---------- | -------------------------- | ---------------------------------------- |
| Core       | FR-1, FR-2, FR-6           | The page fails its purpose without these |
| Confidence | FR-3, FR-4, FR-5, FR-10    | Demonstrates the club is active          |
| Engagement | FR-11, FR-12, FR-13, FR-21 | Depth and interactivity                  |
| Platform   | FR-14 – FR-20              | Editability, SEO, resilience, a11y       |

This tiering is not hypothetical: the
[fallback path](02-dfd-use-cases-architecture.md#8-failure-behaviour) retains
exactly the Core tier and drops the Confidence tier when reads fail. The
behaviour matches the scoping, whether or not it was reasoned about at the time.

## 24. Priority

MoSCoW, applied to the current backlog rather than to already-shipped work.

| Priority    | Items                                                                                   |
| ----------- | --------------------------------------------------------------------------------------- |
| Must have   | FR-1 – FR-10, FR-14, FR-17 – FR-20 — all ✅ shipped                                     |
| Should have | FR-11 – FR-13, FR-15, FR-16, FR-21 — shipped, two with caveats                          |
| Could have  | FR-22 (catch outside cache), FR-24 (dynamic metadata), AN-2/AN-3 (conversion analytics) |
| Won't have  | Personalisation, client-side fetching, newsletter signup ([§22](#22-scope))             |

### Remaining backlog

| ID    | Item                                             | Priority | Rationale                                                           |
| ----- | ------------------------------------------------ | -------- | ------------------------------------------------------------------- |
| FR-22 | Catch read failures outside the cache boundary   | Should   | Stops one transient error blanking the page for 300s                |
| FR-23 | Add a visibility flag to participation records   | Should   | Closes BR-8; the filter must be added to the query, not just the UI |
| FR-24 | Make metadata and JSON-LD reflect site settings  | Could    | Club name in search results currently needs a deploy to change      |
| FR-25 | Aggregate achievement counts in the database     | Could    | Immaterial at 12 rows; matters past a few hundred                   |
| FR-26 | Import lucide icons by name in `Join`            | Could    | `import * as Icons` defeats tree-shaking                            |
| FR-27 | Stream sections independently with `Suspense`    | Could    | Page currently waits on the slowest of eleven reads                 |
| FR-28 | Add automated coverage, starting with key parity | Should   | Every requirement here can regress silently                         |
| AN-2  | Define the `/` → `/join` → `/login` funnel       | Should   | G-3 is the page's primary goal and is unmeasured                    |
| A-8   | Verify colour contrast against WCAG AA           | Should   | Only unverified accessibility requirement                           |
| A-9   | Add a skip link and a `<main>` id                | Should   | Keyboard users tab the full header on every visit                   |

## 25. Acceptance criteria

Written so each is independently checkable. None is automated today — see
[§26](#26-success-metrics) and [Phase 6](06-testing-deployment-maintenance.md).

| ID    | Given / When / Then                                                                                                   | Verifies    |
| ----- | --------------------------------------------------------------------------------------------------------------------- | ----------- |
| AC-1  | Given any visitor, when `/` loads, then the club name, department and university are visible without scrolling.       | FR-1        |
| AC-2  | Given a visitor, when `/` loads, then a membership CTA is reachable in the first viewport.                            | FR-6, US-3  |
| AC-3  | Given live database counts, when the hero renders, then the stat row shows those counts, not settings values.         | FR-10, BR-5 |
| AC-4  | Given all counts are zero or unavailable, when the hero renders, then no invented figure is shown.                    | BR-6        |
| AC-5  | Given a notice without a public `target_audience`, when `/` loads, then no banner renders.                            | BR-3, FR-21 |
| AC-6  | Given one of the eleven reads throws, when `/` loads, then the page returns 200 with Hero and About intact.           | FR-16       |
| AC-7  | Given a read failure, when a section has no data, then it renders an empty state rather than `undefined`.             | FR-16       |
| AC-8  | Given a 375px viewport, when `/` loads, then there is no horizontal scroll.                                           | FR-19, AC-7 |
| AC-9  | Given `prefers-reduced-motion: reduce`, when `/` loads, then hero parallax is disabled and the canvas does not mount. | FR-20, A-6  |
| AC-10 | Given a keyboard-only visitor, when tabbing through, then every CTA shows a visible focus ring.                       | A-2         |
| AC-11 | Given a crawler, when `/` is fetched, then exactly one `h1` and two JSON-LD blocks are present.                       | A-1, FR-15  |
| AC-12 | Given an admin edits hero copy, when the `homepage` tag is revalidated, then `/` reflects it.                         | FR-14       |
| AC-13 | Given an admin edits `about_mission`, when `/` reloads, then the About section reflects the change.                   | FR-2        |
| AC-14 | Given a field added to the success payload, when the fallback runs, then the same key exists there.                   | FR-16       |

AC-14 is the cheapest high-value test to automate and the one most likely to
catch a future regression.

## 26. Success metrics

How to tell whether the page is doing its job. **None is currently instrumented**
— these define what AN-2 through AN-6 would measure.

| Metric                     | Definition                                       | Target         | Measurable today |
| -------------------------- | ------------------------------------------------ | -------------- | ---------------- |
| Join conversion rate       | `/` visitors reaching `/join`                    | Baseline first | ⚡ AN-2          |
| Application completion     | `/join` visitors completing sign-in              | Baseline first | ⚡ AN-2          |
| CTA attribution            | Share of joins originating from the hero CTA     | —              | ⚡ AN-3          |
| Scroll depth to Join       | Visitors reaching the final section              | > 40%          | ⚡ AN-4          |
| Bounce without interaction | Sessions with no scroll and no click             | < 50%          | ⚡ AN-4          |
| Fallback occurrence rate   | Renders served from the degraded path            | < 0.1%         | ⚡ AN-6          |
| LCP (field)                | Largest contentful paint at p75                  | < 2.5s         | ⚡               |
| Content freshness          | Days since the newest event, blog or achievement | < 30           | Manual query     |

The last is worth tracking even manually: the page's credibility depends on
looking active, and a three-month-old newest item undermines G-2 regardless of
how well the code performs.

## 27. Open decisions

Decisions the code currently makes implicitly. Each needs a human answer.

| ID   | Question                                                     | Current behaviour                  | Blocks      |
| ---- | ------------------------------------------------------------ | ---------------------------------- | ----------- |
| OD-1 | Should participation records be world-readable?              | Yes — no filter exists             | FR-23, BR-8 |
| OD-2 | Should the club name in metadata follow site settings?       | No — static module constant        | FR-24       |
| OD-3 | Is 300s staleness acceptable for announcements?              | Yes, inherited from the page cache | AS-2        |
| OD-4 | Should more than one announcement be shown at a time?        | No — first eligible only           | AS-3, BR-4  |
| OD-5 | Are hero statistics meant to include pending members?        | No — `approved = true` only        | FR-10       |
| OD-6 | Should events with no upcoming instance surface differently? | No — the list is simply empty      | §11         |
| OD-7 | Is dark-only a permanent brand decision?                     | Yes, by omission                   | AS-7        |

OD-1 is the one with a real downside if answered wrongly, and it is currently
answered by accident rather than intent.

## 28. Risks

| ID   | Risk                                                            | Likelihood | Impact | Mitigation                                               |
| ---- | --------------------------------------------------------------- | ---------- | ------ | -------------------------------------------------------- |
| R-1  | Participation records expose member data unintentionally        | Medium     | High   | FR-23 — add a visibility filter to the query             |
| R-2  | A transient read error degrades the page for 300s               | Medium     | Medium | FR-22 — catch outside the cache boundary                 |
| R-3  | A payload field added to success but not fallback → `undefined` | Medium     | Medium | FR-28 — key-parity test                                  |
| R-4  | Content goes stale and the club looks inactive                  | High       | Medium | Track content freshness ([§26](#26-success-metrics))     |
| R-5  | Conversion drops with no way to detect it                       | Medium     | High   | AN-2, AN-3 — funnel and CTA attribution                  |
| R-6  | `NEXT_PUBLIC_SITE_URL` unset → wrong canonical host indexed     | Low        | High   | Deployment checklist; consolidate the four copies        |
| R-7  | JSON-LD drifts from admin-edited copy                           | High       | Low    | FR-24 — drive structured data from settings              |
| R-8  | Unbounded achievement reads degrade as data grows               | Low        | Medium | FR-25 — database aggregate                               |
| R-9  | A new JS animation ships without a reduced-motion guard         | Medium     | Medium | Documented in [Phase 4](04-ui-design-system.md#6-motion) |
| R-10 | Contrast fails WCAG AA on accent text                           | Unknown    | Medium | A-8 — run axe or Lighthouse                              |

R-1 and R-5 are the two worth acting on first: one is a privacy exposure that is
live now, the other means the page's primary goal is unmeasurable.

## 29. Requirement traceability

Requirement → implementation → verification. Every implementation path was
confirmed by reading the source at `ad45e80`, not inferred from naming.

| ID    | Implementation                                                                 | Verified by                          | AC                |
| ----- | ------------------------------------------------------------------------------ | ------------------------------------ | ----------------- |
| FR-1  | [`Hero.js`](../../../../app/_components/sections/Hero.js)                      | Renders `hero_*` settings            | AC-1              |
| FR-2  | [`About.js`](../../../../app/_components/sections/About.js)                    | Reads `about_mission` via props      | AC-13             |
| FR-3  | [`Events.js`](../../../../app/_components/sections/Events.js)                  | Three event reads in the payload     | —                 |
| FR-4  | [`Achievements.js`](../../../../app/_components/sections/Achievements.js)      | Achievements + participation years   | —                 |
| FR-5  | [`Blogs.js`](../../../../app/_components/sections/Blogs.js)                    | Featured + recent blog reads         | —                 |
| FR-6  | `Hero.js` → `href="/join"`                                                     | grep, verified in `Hero`, not `Join` | AC-2              |
| FR-7  | `Join.js:154` → `href="/account"`                                              | grep                                 | —                 |
| FR-8  | `Join.js` → `href="/contact"`                                                  | grep                                 | —                 |
| FR-9  | `About.js` → `href="/about"`                                                   | grep                                 | —                 |
| FR-10 | `getHomepageCounts` in [`misc.js`](../../../../app/_lib/services/data/misc.js) | Rendered 87 / 12 / 20 from the DB    | AC-3, AC-4        |
| FR-11 | [`Hero3DCanvas.js`](../../../../app/_components/sections/Hero3DCanvas.js)      | `hero_roadmap_nodes` override        | —                 |
| FR-12 | `Achievements.js` prev/next controls                                           | `ChevronLeft`/`ChevronRight`         | —                 |
| FR-13 | `ScrollProgress`, `ScrollToTop` in [`page.js`](../../../../app/page.js)        | Imported and rendered                | —                 |
| FR-14 | `website_settings` via `getAllPublicSettings`                                  | All copy settings-backed             | AC-12             |
| FR-15 | `buildMetadata`, `OrganizationJsonLd`, `WebsiteJsonLd`                         | Two JSON-LD blocks in the HTML       | AC-11             |
| FR-16 | `catch` branch of `getHomePageData`                                            | Key parity checked programmatically  | AC-6, AC-7, AC-14 |
| FR-17 | Tailwind breakpoints across all sections                                       | Rendered at 375px, no overflow       | AC-8              |
| FR-18 | `min-h-11` on CTAs                                                             | grep across sections                 | —                 |
| FR-19 | `overflow-x-clip` on `<main>`                                                  | `page.js`                            | AC-8              |
| FR-20 | `global.css` media query + `Hero` `matchMedia`                                 | Both paths present                   | AC-9              |
| FR-21 | [`NoticeBanner.js`](../../../../app/_components/sections/NoticeBanner.js)      | Suppressed for non-public notice     | AC-5              |
| NFR-4 | No `auth()` call in `page.js`                                                  | grep                                 | —                 |
| NFR-5 | No section imports `_lib/actions/`                                             | grep                                 | —                 |
| NFR-6 | No `cookies()` or `headers()` in `page.js`                                     | grep                                 | —                 |
| NFR-9 | [`app/error.js`](../../../../app/error.js)                                     | File exists                          | —                 |
| A-1   | `motion.h1` in `Hero`; `h2`/`h3` in sections                                   | Exactly one `h1`                     | AC-11             |
| A-2   | `focus-visible:ring-2`                                                         | grep across sections                 | AC-10             |
| A-5   | `aria-label` on slider controls                                                | grep                                 | —                 |

## Related

| Document                                                                            | Covers                         |
| ----------------------------------------------------------------------------------- | ------------------------------ |
| [Phase 2 — DFD, use cases & architecture](02-dfd-use-cases-architecture.md)         | How the system satisfies these |
| [Phase 3 — Wireframes & UX](03-wireframes-and-ux.md)                                | Layout and navigation          |
| [Phase 4 — UI design system](04-ui-design-system.md)                                | Tokens, components, motion     |
| [Phase 5 — Frontend, backend & database](05-frontend-backend-database.md)           | Implementation and defects     |
| [Phase 6 — Testing, deployment & maintenance](06-testing-deployment-maintenance.md) | Verification status            |
| [Roles & Access Control](../../06-admin/01-roles-and-access/README.md)              | Where role variation begins    |
