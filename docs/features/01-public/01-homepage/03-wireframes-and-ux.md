# Phase 3 — Wireframes & UX

Screen layout, navigation, and the user journeys through the route.

---

## Information architecture

The homepage sits at the root of the public tier and links outward to six other
public routes plus the authenticated area.

```
/                          ← this route
├── /about                 club detail
├── /events                event listing
├── /blogs                 article listing
├── /achievements          contest record
├── /contact               enquiry form
├── /join                  membership pitch
└── /account               authenticated area (via /login)
```

Full public route map: [Category index](../README.md).

## User flow

![User flow](assets/png/user-flow.png)

Every path away from the homepage is a plain navigation. The route has no forms,
no writes, and no authenticated state — which is why the flow has no validation
or error branches of its own. The only branch is whether the page renders fully
or [degraded](02-dfd-use-cases-architecture.md#8-failure-behaviour).

## Wireframes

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

## Component tree

![Page skeleton](assets/png/page-skeleton.png)

```
<main class="relative min-h-screen overflow-x-clip">
  ScrollProgress          ← fixed reading-progress bar
  OrganizationJsonLd      ← no visual output
  WebsiteJsonLd           ← no visual output

  Hero            100svh, full-bleed canvas + CTAs + stat row
  About           py-24 → py-32
  Events          py-20 → py-24 → py-32
  Achievements    py-20 → py-24 → py-32
  Blogs           py-20 → py-24 → py-32
  Join            CTA band

  ScrollToTop             ← appears past a scroll threshold
</main>
```

Section order is fixed in JSX. There is no ordering configuration.

`overflow-x-clip` on `<main>` is load-bearing: several sections use oversized
blurred glows positioned outside the viewport, and without the clip they create
horizontal scroll on narrow screens.

## Responsive behaviour

![Responsive ladder](assets/png/responsive-ladder.png)

| Breakpoint       | What changes                                      |
| ---------------- | ------------------------------------------------- |
| `< 400px`        | Hero CTAs stack full-width                        |
| `400px`          | CTAs sit side by side — arbitrary value, not `sm` |
| `640px` (`sm`)   | Padding step-up begins                            |
| `768px` (`md`)   | 3D canvas may mount                               |
| `1024px` (`lg`)  | Body sections reach `py-32`                       |
| `1536px` (`2xl`) | Hero content caps at `max-w-screen-2xl`           |

The `min-[400px]` breakpoint exists because two CTAs side by side overflow below
roughly 400px, which standard `sm` does not catch.

## Empty and degraded states

Events, Achievements and Blogs each render a centred empty state when their
array is empty. This matters more than it appears: the
[fallback path](02-dfd-use-cases-architecture.md#8-failure-behaviour) empties all
three at once, so the degraded page is three stacked empty states — the intended
appearance, not a broken layout.

> **Hero statistics have no empty state.** When `about_stats` is unset the hero
> substitutes hardcoded figures (`150+ Members`, `40+ Contests`, `12 Awards`)
> with nothing marking them as placeholders. See
> [Phase 5](05-frontend-backend-database.md#known-defects).

## Related

| Document                                                                    | Covers                     |
| --------------------------------------------------------------------------- | -------------------------- |
| [Phase 2 — DFD, use cases & architecture](02-dfd-use-cases-architecture.md) | What feeds these screens   |
| [Phase 4 — UI design system](04-ui-design-system.md)                        | Tokens, components, states |
