# Phase 3 — Wireframes & UX

How the architecture in [Phase 2](02-dfd-use-cases-architecture.md) reaches the
screen, and how the layout delivers the user stories in
[Phase 1](01-idea-and-requirements.md).

| Field       | Value                                                  |
| ----------- | ------------------------------------------------------ |
| Scope       | Route `/` — layout, navigation, interaction states     |
| Verified at | `2713ddc` (`refactor/safe-cleanup`)                    |
| Traces to   | Phase 1 §5, §6, §7, §8, §15, §16, §19 · Phase 2 §1, §8 |
| Status      | Current                                                |

Visual specifications — tokens, spacing scale, motion rules — are in
[Phase 4](04-ui-design-system.md). This phase covers structure and behaviour.

---

## Contents

| §                                                          | §                                                            |
| ---------------------------------------------------------- | ------------------------------------------------------------ |
| [1. Information architecture](#1-information-architecture) | [7. Interaction states](#7-interaction-states)               |
| [2. User flow](#2-user-flow)                               | [8. Empty and degraded states](#8-empty-and-degraded-states) |
| [3. Wireframes](#3-wireframes)                             | [9. Accessibility](#9-accessibility)                         |
| [4. Component tree](#4-component-tree)                     | [10. Content hierarchy](#10-content-hierarchy)               |
| [5. Section anatomy](#5-section-anatomy)                   | [11. Story coverage](#11-story-coverage)                     |
| [6. Responsive behaviour](#6-responsive-behaviour)         | [12. Known UX gaps](#12-known-ux-gaps)                       |

---

## 1. Information architecture

`/` is the root of the public tier. It links outward to six public routes plus
the authenticated area, and is linked back from every one of them via the header.

```
/                         ← this route
├── /about                club detail          (About section)
├── /events               event listing        (Events, NoticeBanner)
├── /blogs                article listing      (Blogs section)
├── /achievements         contest record       (Achievements section)
├── /contact              enquiry form         (Join section)
├── /join                 membership pitch     (Hero CTA)
└── /account              authenticated area   (Join section, via /login)
```

Every outbound link is a plain navigation. The route has no forms, no writes and
no authenticated state (Phase 1 NFR-4, NFR-5), so there are no flows that leave
and return.

Full public route map: [Category index](../README.md).

## 2. User flow

![User flow](assets/png/user-flow.png)

The route has exactly one decision point of its own — whether the aggregated
fetch succeeded (Phase 2 §8). Everything after that is the visitor choosing a
destination.

| Stage    | What happens                                               | Story       |
| -------- | ---------------------------------------------------------- | ----------- |
| Arrive   | `GET /` → cached payload or fresh aggregate                | —           |
| Orient   | Banner (if any) → Hero: identity, live counts, CTAs        | US-1, US-10 |
| Evaluate | Scroll: About → Events → Achievements → Blogs              | US-2        |
| Decide   | `/join`, `/account`, `/contact`, a content route, or leave | US-3–US-5   |
| Convert  | `/join` → `/login` (Google OAuth) → authenticated area     | US-3        |

**The conversion path is two clicks from the first viewport**: the `/join` CTA
sits in the hero, and `/join` leads to sign-in. Nothing about the layout
requires a visitor to scroll before they can act (US-3).

## 3. Wireframes

What the route looks like, and what changes on a phone. The 768px breakpoint is
the significant one — the 3D canvas does not exist below it.

| Desktop (≥ 768px)                                      | Mobile (< 768px)                                     |
| ------------------------------------------------------ | ---------------------------------------------------- |
| ![Desktop wireframe](assets/png/wireframe-desktop.png) | ![Mobile wireframe](assets/png/wireframe-mobile.png) |

### The hero is not a two-column layout

`Hero3DCanvas` is a **full-bleed background layer** (`absolute inset-0`), not a
right-hand column. The text column sits _over_ it at `max-w-xl`, kept readable
by a left-to-right gradient veil. Below 768px the canvas never mounts; two CSS
layers (`hero-arc`, `hero-constellation`) stand in.

This is easy to get wrong — the left-aligned copy looks like a half-width column
with empty space beside it. That space is the visual.

### The banner is conditional

`NoticeBanner` renders above the hero **only** when a notice is explicitly
marked for a public audience (Phase 1 BR-3, Phase 2 AD-9). With no public
notice — the current state — the page begins at the hero and the layout is
unchanged. Neither wireframe shows it, because neither is its default state.

## 4. Component tree

![Page skeleton](assets/png/page-skeleton.png)

```
<main class="relative min-h-screen overflow-x-clip">
  ScrollProgress          ← fixed reading indicator           FR-13
  OrganizationJsonLd      ← no visual output                  FR-15
  WebsiteJsonLd           ← no visual output                  FR-15

  NoticeBanner            ← conditional; <aside> landmark     FR-21
  Hero            100svh, canvas + CTAs + live stat row       FR-1, FR-6, FR-10, FR-11
  About           py-24 → py-32                               FR-2, FR-9
  Events          py-20 → py-24 → py-32                       FR-3
  Achievements    py-20 → py-24 → py-32                       FR-4, FR-12
  Blogs           py-20 → py-24 → py-32                       FR-5
  Join            CTA band                                    FR-7, FR-8

  ScrollToTop             ← appears past a scroll threshold   FR-13
</main>
```

Section order is fixed in JSX. There is no ordering configuration, so changing
the sequence is a code change.

`overflow-x-clip` on `<main>` is load-bearing (FR-19): several sections use
oversized blurred glows positioned outside the viewport, and without the clip
they create horizontal scroll on narrow screens.

## 5. Section anatomy

What each section contains and how it behaves, in render order.

| Section        | Structure                                       | Interactive            | Empty state      |
| -------------- | ----------------------------------------------- | ---------------------- | ---------------- |
| `NoticeBanner` | `<aside>`, icon + title + link, one row         | Link → `/events`       | Not rendered     |
| `Hero`         | Eyebrow, `h1`, copy, two CTAs, three-stat row   | CTAs, 3D canvas nodes  | Em-dash stats    |
| `About`        | Heading, copy, mission/vision, image, link      | Link → `/about`        | Default copy     |
| `Events`       | Heading, featured card, recent grid, link       | Link → `/events`       | Centred message  |
| `Achievements` | Heading, featured card + slider, four-stat band | Prev/next/dots         | Centred message  |
| `Blogs`        | Heading, featured + recent grid, link           | Link → `/blogs`        | Holographic card |
| `Join`         | Heading, benefit grid, two links                | `/account`, `/contact` | No cards         |

The stat rows differ in source and should not be confused: the **hero** row
shows three live database counts (FR-10), while the **Achievements** band shows
four values derived from the loaded rows — achievements, medalists,
participations and years active.

## 6. Responsive behaviour

![Responsive ladder](assets/png/responsive-ladder.png)

| Breakpoint     | What changes                                      | Requirement  |
| -------------- | ------------------------------------------------- | ------------ |
| 320–399px      | Hero CTAs stack full width                        | FR-17, US-7  |
| 400px          | CTAs sit side by side; banner still stacked       | FR-17        |
| 640px (`sm`)   | Padding steps up; banner becomes one row          | FR-17        |
| 768px (`md`)   | 3D canvas may mount; card grids reach two columns | FR-11, NFR-2 |
| 1024px (`lg`)  | Sections reach `py-32`; grids reach three columns | FR-17        |
| 1536px (`2xl`) | Hero content caps at `max-w-screen-2xl`           | FR-17        |

The `min-[400px]` breakpoint is a Tailwind arbitrary value, not a standard one.
It exists because two CTAs side by side overflow below roughly 400px and
standard `sm` (640px) does not catch it.

**No horizontal scroll at any width** (FR-19) — verified by rendering at 375px.

Below 768px the 3D canvas never mounts. That is simultaneously a performance
decision (NFR-2: the largest dependency stays off phones) and a motion one
(FR-20: the gate also requires `prefers-reduced-motion: no-preference`).

## 7. Interaction states

Every interactive element on the route, and the states it defines.

| Element            | Default                        | Hover                  | Focus           | Active              | Disabled |
| ------------------ | ------------------------------ | ---------------------- | --------------- | ------------------- | -------- |
| Primary CTA (Hero) | Lime fill, black text          | Glow intensifies       | `ring-2` lime   | —                   | n/a      |
| Secondary CTA      | Transparent, `border-white/20` | Accent border + text   | `ring-2` accent | —                   | n/a      |
| Section link       | Muted text, thin border        | Accent border + text   | `ring-2` accent | —                   | n/a      |
| Slider prev/next   | Bordered icon button           | Accent border          | `ring-2`        | —                   | n/a      |
| Slider dot         | Dim                            | Brighter               | `ring-2`        | Filled when current | n/a      |
| 3D roadmap node    | Rendered in canvas             | Card appears           | —               | Card pinned         | n/a      |
| Banner link        | Muted text                     | Lime text              | `ring-2`        | —                   | n/a      |
| ScrollToTop        | Hidden                         | Visible past threshold | `ring-2`        | —                   | n/a      |

Three observations that matter when adding a control:

- **No disabled state exists anywhere.** Nothing on this route can be
  unavailable — there are no forms, no submissions and no permission-gated
  actions (Phase 1 NFR-5). A new disabled state would be the first.
- **No loading state exists either.** The page is server-rendered from a cached
  payload, so there is no client-side fetch to spin for. A section that fetches
  after hydration would be the first to need one.
- **The 3D node card has no keyboard equivalent.** Nodes respond to pointer
  events only — see [§12](#12-known-ux-gaps).

## 8. Empty and degraded states

Two distinct situations that look similar and are not.

### Content genuinely absent

A section whose array is empty renders a centred message and keeps its heading
and outbound link. This is normal and expected — for example, no event currently
has status `upcoming`, so the hero's upcoming list is empty while the Events
section still shows one featured and five recent items (Phase 1 §11).

### The degraded render

When `getHomePageData` falls through to its `catch` (Phase 2 §8), **every**
content array is emptied at once. The page becomes:

```
NoticeBanner    not rendered      (notices: [])
Hero            full copy         (re-awaited)  ← Core tier survives
About           full copy         (re-awaited)  ← Core tier survives
Events          empty state
Achievements    empty state
Blogs           empty state
Join            benefits missing
```

That maps exactly onto the Phase 1
[MVP tiering](01-idea-and-requirements.md#23-mvp) — identity and explanation
survive, activity signals do not. **Three stacked empty states is the intended
degraded appearance, not a broken layout** (US-12).

### Hero statistics have no empty state

The stat row always renders three cells. The value shown depends on what is
available:

| Available                   | Rendered          | Rule |
| --------------------------- | ----------------- | ---- |
| Live counts                 | Real numbers      | BR-5 |
| No counts, configured stats | Configured values | —    |
| Neither                     | Em dashes (`—`)   | BR-6 |

The em dash exists so the page never presents an invented figure as fact. It
replaced hardcoded defaults that claimed "150+ Members" against a real 87.

## 9. Accessibility

| ID  | Requirement                              | Implementation                                 | Status |
| --- | ---------------------------------------- | ---------------------------------------------- | ------ |
| A-1 | One `h1`, then a correct heading order   | `Hero` `motion.h1`; sections use `h2`/`h3`     | ✅     |
| A-2 | Visible keyboard focus on every control  | `focus-visible:ring-2`, section-matched colour | ✅     |
| A-3 | 44px minimum touch targets               | `min-h-11` / `min-h-[44px]` on every CTA       | ✅     |
| A-4 | Meaningful alternative text on images    | `alt` on every `Image` and `SafeImg`           | ✅     |
| A-5 | Labelled interactive controls            | `aria-label` on slider prev/next/dots          | ✅     |
| A-6 | Honour `prefers-reduced-motion`          | CSS media query **and** `Hero` `matchMedia`    | ✅     |
| A-7 | Semantic landmarks                       | `<main>`, `<section>`, `<aside>` on the banner | ✅     |
| A-8 | Colour contrast verified against WCAG AA | Not measured                                   | ⚡     |
| A-9 | Skip link to main content                | **Absent** — see [§12](#12-known-ux-gaps)      | ⚡     |

### Reduced motion needs two mechanisms

A-6 is satisfied twice on purpose. The global CSS rule in
[`global.css`](../../../../app/_styles/global.css) neutralises CSS animation,
but the hero parallax runs through `useScroll` / `useTransform` in JavaScript,
where a media query cannot reach it. `Hero` therefore adds a `matchMedia`
listener that zeroes the transforms directly.

**Any new JS-driven animation needs its own guard.** The CSS rule will not cover
it (Phase 1 R-9).

### Focus order

Tab order follows DOM order, which follows visual order: banner link → hero
CTAs → section links → slider controls → Join links → scroll-to-top. No
`tabindex` above 0 is used anywhere, so nothing jumps the queue.

## 10. Content hierarchy

What a visitor sees in priority order, and what it is meant to achieve.

| Priority | Element                        | Goal | Visible without scrolling |
| -------- | ------------------------------ | ---- | ------------------------- |
| 1        | Club name and identity         | G-1  | Yes                       |
| 2        | Primary CTA → `/join`          | G-3  | Yes                       |
| 3        | Live statistics                | G-1  | Yes                       |
| 4        | Announcement, when present     | —    | Yes                       |
| 5        | What the club does (About)     | G-1  | No                        |
| 6        | Recent activity (Events/Blogs) | G-2  | No                        |
| 7        | Track record (Achievements)    | G-2  | No                        |
| 8        | Membership detail (Join)       | G-3  | No                        |

The first viewport carries identity, proof and the conversion path — items 1–4.
Everything below the fold builds confidence rather than enabling action, which
is why the degraded render can drop all of it and still function.

## 11. Story coverage

Every Phase 1 user story, mapped to the UX element that delivers it.

| Story | Delivered by                                          | Status          |
| ----- | ----------------------------------------------------- | --------------- |
| US-1  | Hero identity block; About section                    | ✅              |
| US-2  | Live stat row; Events, Achievements, Blogs sections   | ✅              |
| US-3  | Primary CTA in the first viewport                     | ✅              |
| US-4  | `/account` link in the Join band                      | ✅              |
| US-5  | `/contact` link in the Join band                      | ✅              |
| US-6  | 3D roadmap canvas with clickable nodes                | ⚠️ pointer-only |
| US-7  | Responsive ladder; 44px targets; no horizontal scroll | ✅              |
| US-8  | CSS media query + `Hero` JS guard                     | ✅              |
| US-9  | Settings-backed copy — no UX surface on this route    | ✅              |
| US-10 | `NoticeBanner` above the hero                         | ✅              |
| US-11 | Heading hierarchy; JSON-LD — no visual surface        | ✅              |
| US-12 | Degraded render keeps Hero and About                  | ✅              |

## 12. Known UX gaps

| Gap                                               | Requirement | Impact                                                    |
| ------------------------------------------------- | ----------- | --------------------------------------------------------- |
| No skip link to main content                      | A-9         | Keyboard users tab through the full header on every visit |
| `<main>` has no `id`, so nothing to skip _to_     | A-9         | A skip link cannot be added without also adding a target  |
| 3D roadmap nodes respond to pointer events only   | US-6, A-2   | Keyboard and screen-reader users cannot reach the roadmap |
| Colour contrast unverified against WCAG AA        | A-8         | Accent text on dark surfaces may fail; no axe run exists  |
| No loading state for any future client-side fetch | —           | A new fetching section would have no pattern to follow    |

The first three are genuine accessibility defects, not stylistic preferences.
A-9 was not recorded in Phase 1 and is added here; the 3D canvas gap means the
one piece of interactive content on the route is unreachable without a mouse.

None is fixed. Each is documented so it is a decision rather than an oversight.

## Related

| Document                                                                            | Covers                         |
| ----------------------------------------------------------------------------------- | ------------------------------ |
| [Phase 1 — Idea & requirements](01-idea-and-requirements.md)                        | Stories and requirements       |
| [Phase 2 — DFD, use cases & architecture](02-dfd-use-cases-architecture.md)         | What feeds these screens       |
| [Phase 4 — UI design system](04-ui-design-system.md)                                | Tokens, spacing, motion        |
| [Phase 5 — Frontend, backend & database](05-frontend-backend-database.md)           | Prop contract and defects      |
| [Phase 6 — Testing, deployment & maintenance](06-testing-deployment-maintenance.md) | Manual verification procedures |
