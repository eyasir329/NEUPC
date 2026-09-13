# Phase 4 — UI Design System

The visual language the route implements: tokens, typography, component
specifications and motion rules.

| Field       | Value                                                 |
| ----------- | ----------------------------------------------------- |
| Scope       | Route `/` — token values and component specifications |
| Verified at | `e56a9ab` (`refactor/safe-cleanup`)                   |
| Traces to   | Phase 1 §15, §16 · Phase 3 §5, §7, §9                 |
| Status      | Current                                               |

**Division of responsibility.** This phase defines _what the values are_.
[Phase 3](03-wireframes-and-ux.md) defines _which element is in which state_ and
where each sits on the page. Where the two touch — focus rings, touch targets,
motion — Phase 3 records the behaviour and this phase records the value.

Tokens below are those homepage sections actually reference, read from
[`tailwind.config.mjs`](../../../../tailwind.config.mjs). The full palette is
larger; unused entries are noted in [§9](#9-unused-and-mismatched-tokens).

---

## Contents

| §                                                | §                                                                  |
| ------------------------------------------------ | ------------------------------------------------------------------ |
| [1. Colour](#1-colour)                           | [6. Motion](#6-motion)                                             |
| [2. Typography](#2-typography)                   | [7. The 3D canvas](#7-the-3d-canvas)                               |
| [3. Spacing and layout](#3-spacing-and-layout)   | [8. Hero stat row](#8-hero-stat-row)                               |
| [4. Elevation and depth](#4-elevation-and-depth) | [9. Unused and mismatched tokens](#9-unused-and-mismatched-tokens) |
| [5. Components](#5-components)                   | [10. Adding a section](#10-adding-a-section)                       |
|                                                  | [11. Design system gaps](#11-design-system-gaps)                   |

---

## 1. Colour

![Design token palette](assets/png/color-palette.png)

### Accents

| Token          | Hex       | Applied to                                     |
| -------------- | --------- | ---------------------------------------------- |
| `neon-lime`    | `#B6F36B` | Primary CTA fill, Events + Achievements + Join |
| `neon-violet`  | `#7C5CFF` | About + Blogs accents                          |
| `neon-cyan`    | `#5EEAD4` | Tertiary — notice banner icon                  |
| `neon-emerald` | `#10B981` | Status / success                               |

**The alternation is the system.** Lime carries Events, Achievements and Join;
violet carries About and Blogs. That rhythm is the only thing keeping six dark
sections visually distinct from one another. A new section picks one of the two
rather than introducing a third — which is why "a third accent colour" is a
rejected proposal in [Phase 1 §22](01-idea-and-requirements.md#22-scope).

### Surfaces

| Token        | Hex       | Role            |
| ------------ | --------- | --------------- |
| `deep-void`  | `#020307` | Deepest layer   |
| `site-bg`    | `#05060B` | Page background |
| `surface`    | `#0C0E16` | Card background |
| `surface-2`  | `#12151F` | Raised card     |
| `outline`    | `#2A2E3F` | Borders         |
| `outline-2`  | `#1A1D28` | Subtle dividers |
| `on-bg`      | `#EEF1FA` | Primary text    |
| `on-surface` | `#C8CDDE` | Secondary text  |

The page is **dark-only**. There is no light theme for `/`, so these tokens have
no light-mode counterpart — Phase 1 AS-7 assumes that is a permanent brand
decision, and Phase 1 OD-7 asks whether it is.

> **A documented inconsistency.** Sections commonly use `white/5` and `white/10`
> for card fills and borders rather than the `surface` / `outline` tokens. Both
> appear in the code; the alpha-white approach is more common on this route. New
> work should pick one deliberately rather than continuing to mix.

### Contrast

Phase 1 A-8 requires WCAG AA verification. **No axe or Lighthouse run is wired
up**, so contrast on accent text over dark surfaces is unmeasured. The pairings
most likely to fail, if anyone runs the check:

| Foreground             | Background          | Used for                 |
| ---------------------- | ------------------- | ------------------------ |
| `on-surface` `#C8CDDE` | `surface` `#0C0E16` | Secondary body copy      |
| `neon-lime` `#B6F36B`  | `site-bg` `#05060B` | Accent text, stat values |
| `zinc-400`             | `site-bg`           | Eyebrow and label text   |

## 2. Typography

| Family                   | Stack          | Used for             | Occurrences on `/`            |
| ------------------------ | -------------- | -------------------- | ----------------------------- |
| `font-heading`           | Space Grotesk  | Headings, CTA labels | 30                            |
| `font-mono`              | JetBrains Mono | Badges, stat values  | 30                            |
| `font-sans`, `font-body` | Inter          | Body copy            | 3 explicit, default otherwise |

### The CTA label recipe

One specification, repeated across every section:

```
font-heading · text-[10px] (Hero: text-[11px]) · font-bold
tracking-widest · uppercase · rounded-full
```

This tiny uppercase label is the page's most repeated visual signature. Copy it
exactly for a new CTA — deviation is immediately visible because it appears
seven times on one page.

### Heading hierarchy

| Level | Count on `/` | Owner                       |
| ----- | ------------ | --------------------------- |
| `h1`  | 1            | `Hero` (as `motion.h1`)     |
| `h2`  | 5            | One per content section     |
| `h3`  | 5            | Card and sub-section titles |
| `h4`  | 2            | Nested detail               |

Exactly one `h1`, then a correct descending order — Phase 1 A-1. Note it is
authored as `motion.h1`, so a naive `grep '<h1'` finds nothing.

## 3. Spacing and layout

| Section        | Vertical padding                    |
| -------------- | ----------------------------------- |
| `Hero`         | `min-h-[100svh]`, header-offset top |
| `About`        | `py-24 sm:py-32`                    |
| `Events`       | `py-20 sm:py-24 lg:py-32`           |
| `Achievements` | `py-20 sm:py-24 lg:py-32`           |
| `Blogs`        | `py-20 sm:py-24 lg:py-32`           |
| `NoticeBanner` | `pt-4`, no bottom padding           |

| Element       | Horizontal                                      |
| ------------- | ----------------------------------------------- |
| Hero content  | `max-w-screen-2xl`, then `max-w-xl` copy column |
| Banner        | `max-w-screen-2xl`                              |
| Body sections | `px-4 sm:px-6 lg:px-8`                          |

`About` is the outlier — it starts at `py-24` and skips the `lg` step, reading
slightly tighter at desktop than the three sections below it. Match
`py-20 sm:py-24 lg:py-32` for new sections unless that difference is intended.

`Hero` uses `min-h-[100svh]` — the _small_ viewport unit, not `100vh` — so mobile
browser chrome collapsing does not cause a layout jump. Its top padding is
`pt-[calc(var(--header-h,69px)+1.5rem)]`, reading the header height from a CSS
variable. **A header height change updates that variable, not the hero.**

### Border radius

| Token  | Value    | Applied to          |
| ------ | -------- | ------------------- |
| `xl`   | `1rem`   | Cards, panels       |
| `2xl`  | `1.5rem` | Banner, large cards |
| `full` | —        | Every CTA and pill  |

## 4. Elevation and depth

The route has no shadow-based elevation. Depth comes from three other devices:

| Device         | Implementation                   | Used by                  |
| -------------- | -------------------------------- | ------------------------ |
| Stacking order | `z-0`, `z-1`, `z-10`, `z-20`     | Hero layers, banner      |
| Backdrop blur  | `backdrop-blur-xl`               | Banner, cards, stat band |
| Coloured glow  | Arbitrary `shadow-[...]` in lime | Primary CTAs, accents    |

`z-20` on the notice banner is the highest value on the route, placing it above
the hero's background layers.

The glows are **arbitrary values, not tokens** — see
[§9](#9-unused-and-mismatched-tokens).

## 5. Components

### Buttons

| Variant   | Specification                                                       |
| --------- | ------------------------------------------------------------------- |
| Primary   | `bg-neon-lime`, black text, lime glow intensifying on hover         |
| Secondary | Transparent, `border-white/10`–`/20`, accent border + text on hover |

Both carry two non-negotiable properties:

| Property       | Value                       | Requirement |
| -------------- | --------------------------- | ----------- |
| Focus ring     | `focus-visible:ring-2`      | A-2         |
| Minimum height | `min-h-11` / `min-h-[44px]` | A-3, FR-18  |

The ring is the keyboard affordance and the height is the mobile one. Keep both
when adding a button — neither is decorative.

Which element sits in which state, and when, is
[Phase 3 §7](03-wireframes-and-ux.md#7-interaction-states).

### Cards

| Type             | Fill        | Border           | Radius | Used by                     |
| ---------------- | ----------- | ---------------- | ------ | --------------------------- |
| Content card     | `white/5`   | `white/10`       | `2xl`  | Events, Blogs               |
| Stat cell        | transparent | `white/5` divide | `2xl`  | Achievements stat band      |
| Banner           | `white/5`   | `white/10`       | `2xl`  | NoticeBanner                |
| Urgent banner    | `lime/10`   | `lime/40`        | `2xl`  | NoticeBanner, high priority |
| Holographic card | gradient    | —                | `2xl`  | Blogs empty state           |

### Icons

| Source         | Import style        | Used by                                    |
| -------------- | ------------------- | ------------------------------------------ |
| `lucide-react` | Named imports       | `Achievements`, `NoticeBanner`             |
| `lucide-react` | `import * as Icons` | `Join` — see [§11](#11-design-system-gaps) |

## 6. Motion

![Reduced-motion handling](assets/png/motion-decisions.png)

Every section animates with `framer-motion` on scroll reveal. The notice banner
animates on mount rather than on scroll, since it is already in view.

| Element           | Animation                                 | Trigger          |
| ----------------- | ----------------------------------------- | ---------------- |
| Section reveal    | Fade + rise, staggered children           | Scroll into view |
| Hero parallax     | `useScroll` → `useTransform` on y/opacity | Scroll           |
| Notice banner     | Fade + slide down                         | Mount            |
| Achievement slide | Cross-fade between cards                  | Prev/next        |
| ScrollToTop       | Fade in past threshold                    | Scroll           |

### Reduced motion is handled twice, on purpose

| Mechanism | Location                                                                                        | Covers                  |
| --------- | ----------------------------------------------------------------------------------------------- | ----------------------- |
| CSS       | `@media (prefers-reduced-motion: reduce)` in [`global.css`](../../../../app/_styles/global.css) | CSS animation           |
| JS        | `matchMedia` listener in `Hero` setting `reduceMotion`                                          | `useTransform` parallax |

The JS guard is necessary because the hero parallax runs through `useScroll` /
`useTransform`, where a CSS media query cannot reach it. When `reduceMotion` is
true the transforms are zeroed directly: `yBg` and `yText` → `0`,
`opacityBg` → `1`.

> **Any new JS-driven animation needs its own explicit guard.** The global CSS
> rule will not cover it. This is Phase 1 R-9 — a likely future regression,
> because the failure is invisible to anyone not testing with the OS setting on.

`Hero` additionally gates the 3D canvas on
`(min-width: 768px) and (prefers-reduced-motion: no-preference)`, so it never
mounts on phones or for users who asked for less motion.

## 7. The 3D canvas

```js
const Hero3DCanvas = dynamic(() => import('./Hero3DCanvas'), { ssr: false });
```

| Property      | Value                                       | Rationale                            |
| ------------- | ------------------------------------------- | ------------------------------------ |
| Library       | `three`                                     | —                                    |
| Load strategy | `dynamic`, `ssr: false`                     | NFR-2                                |
| Mount gate    | ≥ 768px **and** `no-preference`             | FR-20, NFR-2                         |
| Content       | Nodes from the `hero_roadmap_nodes` setting | FR-11, FR-14                         |
| Interaction   | Pointer only — no keyboard path             | ⚠️ see [§11](#11-design-system-gaps) |

`ssr: false` keeps the largest dependency on the route out of the server render
and the initial payload. Combined with the media-query gate, the canvas is
loaded only when it will actually be seen.

## 8. Hero stat row

Three cells beneath the CTAs, above a `border-t border-white/10` divider.

| Source available            | Rendered          | Rule |
| --------------------------- | ----------------- | ---- |
| Live counts                 | Real numbers      | BR-5 |
| No counts, configured stats | Configured values | —    |
| Neither                     | Em dashes (`—`)   | BR-6 |

```js
const DEFAULT_STATS = [
  { value: '—', label: 'Members' },
  { value: '—', label: 'Achievements' },
  { value: '—', label: 'Participations' },
];
```

The em dash is a design decision, not a placeholder oversight. It replaced
hardcoded figures that read "150+ Members" against a real 87 — the page now
declines to state a number rather than inventing one.

Values are rendered in `font-mono`, which is why the stat row reads as data
rather than as marketing copy.

## 9. Unused and mismatched tokens

Findings from auditing the token set against actual usage.

### The `boxShadow` scale is dead and off-palette

| Token     | Value                              | Used on `/` | Used app-wide |
| --------- | ---------------------------------- | ----------- | ------------- |
| `glow`    | `0 0 20px rgba(8, 131, 149, 0.35)` | No          | No            |
| `glow-lg` | `0 0 40px rgba(8, 131, 149, 0.25)` | No          | No            |
| `soft`    | `0 10px 25px rgba(0,0,0,0.08)`     | No          | No            |
| `glass`   | `0 8px 32px rgba(0,0,0,0.12)`      | No          | No            |

Two problems, not one:

1. **They are unused.** No file in `app/` references `shadow-glow`,
   `shadow-soft` or `shadow-glass`.
2. **`rgba(8, 131, 149)` is `#088395` — teal.** It belongs to no current accent.
   The design system is lime and violet; these tokens predate it.

Every glow on the homepage is instead an arbitrary value:

```
shadow-[0_0_40px_-10px_rgba(182,243,107,0.6)]   ← neon-lime at 60%
shadow-[0_0_60px_-5px_rgba(182,243,107,0.8)]    ← hover state
```

That works but is unscalable: the lime RGB triplet is hand-copied at every call
site, so changing the accent means a find-and-replace rather than a token edit.

### Two fonts load but are never used on this route

| Font           | CSS variable     | Used on `/` |
| -------------- | ---------------- | ----------- |
| Inter          | `--font-inter`   | Yes         |
| Space Grotesk  | `--font-heading` | Yes         |
| JetBrains Mono | `--font-mono`    | Yes         |
| Sora           | `--font-sora`    | **No**      |
| Lora           | `--font-lora`    | **No**      |

`layout.js` loads all five for every route. Sora and Lora appear in
`global.css` rules but in no Tailwind `fontFamily` entry and no homepage
section, so the homepage pays their download cost without rendering a
character in either.

Whether they are needed elsewhere is outside this route's scope — but if they
are not, they are two unnecessary font downloads on the site's most-visited page.

## 10. Adding a section

1. Match `py-20 sm:py-24 lg:py-32` and `px-4 sm:px-6 lg:px-8` ([§3](#3-spacing-and-layout)).
2. Pick lime **or** violet from the existing alternation; do not add a third accent.
3. Use the standard CTA recipe, with `focus-visible:ring-2` and `min-h-11`.
4. Guard any JS-driven animation with an explicit reduced-motion check ([§6](#6-motion)).
5. Give it an empty state — the degraded render will hit it
   ([Phase 3 §8](03-wireframes-and-ux.md#8-empty-and-degraded-states)).
6. Add `'use client'` only if it animates or holds state.
7. Use `h2` for the section heading; the single `h1` belongs to `Hero`.

## 11. Design system gaps

| Gap                                             | Requirement | Impact                                                                     |
| ----------------------------------------------- | ----------- | -------------------------------------------------------------------------- |
| Contrast unverified against WCAG AA             | A-8         | Accent text on dark surfaces may fail; no axe run exists                   |
| 3D canvas has no keyboard path                  | A-2, US-6   | The route's only interactive content is pointer-only                       |
| `boxShadow` tokens unused and off-palette       | —           | Glows are hand-copied RGB at every call site                               |
| Two fonts load without being used               | NFR-1       | Unnecessary download on the most-visited page                              |
| `Join` imports the whole icon library           | NFR-1       | `import * as Icons` defeats tree-shaking; `Achievements` does it correctly |
| `surface`/`outline` tokens mixed with `white/5` | —           | Two conventions for the same job                                           |
| No prototype or design file                     | —           | The design exists only as code                                             |

### On the absent prototype

No Figma file or interactive prototype exists for this route — the design was
authored directly in code. The wireframes in
[Phase 3 §3](03-wireframes-and-ux.md#3-wireframes) are derived from the shipped
components, not from a prior design artefact.

Stated plainly because the standard lifecycle expects a prototype here, and its
absence is a fact about how this route was built rather than a gap in the
documentation.

## Related

| Document                                                                            | Covers                                    |
| ----------------------------------------------------------------------------------- | ----------------------------------------- |
| [Phase 1 — Idea & requirements](01-idea-and-requirements.md)                        | Accessibility and responsive requirements |
| [Phase 2 — DFD, use cases & architecture](02-dfd-use-cases-architecture.md)         | What feeds these components               |
| [Phase 3 — Wireframes & UX](03-wireframes-and-ux.md)                                | Layout, states, story coverage            |
| [Phase 5 — Frontend, backend & database](05-frontend-backend-database.md)           | Prop contract and defects                 |
| [Phase 6 — Testing, deployment & maintenance](06-testing-deployment-maintenance.md) | Verification status                       |
