# Phase 4 — UI Design System

The visual language the route implements: tokens, typography, components, states
and motion.

Tokens are read from
[`tailwind.config.mjs`](../../../../tailwind.config.mjs) — these are the values
the homepage sections actually reference, not the full palette.

---

## Design tokens

![Design token palette](assets/png/color-palette.png)

### Accents

| Token          | Hex       | Used for                                       |
| -------------- | --------- | ---------------------------------------------- |
| `neon-lime`    | `#B6F36B` | Primary CTA fill, Events + Achievements + Join |
| `neon-violet`  | `#7C5CFF` | About + Blogs accents                          |
| `neon-cyan`    | `#5EEAD4` | Tertiary accent                                |
| `neon-emerald` | `#10B981` | Status / success                               |

**The alternation is the system.** Lime carries Events, Achievements and Join;
violet carries About and Blogs. That rhythm is the main thing keeping six dark
sections visually distinct. A new section picks one of the two rather than
introducing a third.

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
no light-mode counterpart.

> **A documented inconsistency.** Sections commonly use `white/5` and `white/10`
> for card fills and borders rather than the `surface` / `outline` tokens. Both
> appear in the code; the alpha-white approach is more common on this route. New
> work should pick one deliberately.

### Typography

| Family                   | Stack          | Used for             |
| ------------------------ | -------------- | -------------------- |
| `font-sans`, `font-body` | Inter          | Body copy            |
| `font-heading`           | Space Grotesk  | Headings, CTA labels |
| `font-mono`              | JetBrains Mono | Badges, stat values  |

### Spacing and containers

| Section        | Vertical padding                    |
| -------------- | ----------------------------------- |
| `Hero`         | `min-h-[100svh]`, header-offset top |
| `About`        | `py-24 sm:py-32`                    |
| `Events`       | `py-20 sm:py-24 lg:py-32`           |
| `Achievements` | `py-20 sm:py-24 lg:py-32`           |
| `Blogs`        | `py-20 sm:py-24 lg:py-32`           |

| Element       | Width                                           |
| ------------- | ----------------------------------------------- |
| Hero content  | `max-w-screen-2xl`, then `max-w-xl` copy column |
| Body sections | `px-4 sm:px-6 lg:px-8`                          |

`About` is the outlier — it starts at `py-24` and skips the `lg` step, reading
slightly tighter at desktop. Match `py-20 sm:py-24 lg:py-32` for new sections
unless that difference is intended.

`Hero` uses `min-h-[100svh]` — the _small_ viewport unit, not `100vh` — so
mobile browser chrome collapsing does not cause a layout jump. Its top padding
is `pt-[calc(var(--header-h,69px)+1.5rem)]`, reading the header height from a
CSS variable. A header height change updates that variable, not the hero.

## Components

### Buttons

Two variants, used consistently across every section:

| Variant   | Style                                                               |
| --------- | ------------------------------------------------------------------- |
| Primary   | `bg-neon-lime`, black text, lime glow that intensifies on hover     |
| Secondary | Transparent, `border-white/10`–`/20`, accent border + text on hover |

The CTA label recipe, repeated page-wide:

```
font-heading · text-[10px] (Hero: text-[11px]) · font-bold
tracking-widest · uppercase · rounded-full
```

This tiny uppercase label is the page's most repeated visual signature. Copy it
exactly for a new CTA.

### Component states

| State        | Implementation                                                                                    |
| ------------ | ------------------------------------------------------------------------------------------------- |
| Default      | Per variant above                                                                                 |
| Hover        | Accent border + text; intensified glow on primary                                                 |
| Focus        | `focus-visible:ring-2`, section-matched ring colour                                               |
| Touch target | `min-h-11` / `min-h-[44px]`                                                                       |
| Empty        | Centred empty state per content section                                                           |
| Degraded     | Three sections empty at once — see [Phase 3](03-wireframes-and-ux.md#8-empty-and-degraded-states) |

Both the focus ring and the min-height are load-bearing: the ring is the
keyboard affordance, the height is the mobile one. Keep both when adding a
button.

> **No loading state exists.** The page is server-rendered from a cached
> payload, so there is no client-side fetch to show a spinner for. A new section
> that fetches on the client would be the first to need one.

## Motion

![Reduced-motion handling](assets/png/motion-decisions.png)

Every section animates with `framer-motion` on scroll reveal. Reduced motion is
handled in **two** places, and both matter:

1. **Globally** — [`global.css`](../../../../app/_styles/global.css) has
   `@media (prefers-reduced-motion: reduce)` blocks neutralising CSS animation.
2. **In `Hero`** — a `matchMedia` listener sets `reduceMotion`, zeroing the
   parallax transforms (`yBg`, `yText` → `0`, `opacityBg` → `1`).

The Hero guard is necessary because its parallax runs through `useScroll` /
`useTransform` in JavaScript, where a CSS media query cannot reach it.

**Any new JS-driven animation needs its own explicit guard.** The global CSS
rule will not cover it.

`Hero` additionally gates the 3D canvas on
`(min-width: 768px) and (prefers-reduced-motion: no-preference)`, so it never
mounts on phones or for users who asked for less motion.

## The 3D canvas

```js
const Hero3DCanvas = dynamic(() => import('./Hero3DCanvas'), { ssr: false });
```

`ssr: false` keeps the 3D bundle out of the server render and the initial
payload. Combined with the media-query gate above, the canvas is the page's
largest optional cost and loads only when it will actually be seen.

## Hero stat row

Three stats render beneath the CTAs, above a `border-t border-white/10` divider.
Values come from `stats.slice(0, 3)` — settings-authored, not computed — falling
back to a constant when empty:

```js
const DEFAULT_STATS = [
  { value: '150+', label: 'Members' },
  { value: '40+', label: 'Contests' },
  { value: '12', label: 'Awards' },
];
```

> **These defaults render as real numbers.** With `about_stats` unset a visitor
> sees "150+ Members / 40+ Contests / 12 Awards" with nothing marking them as
> placeholders. See
> [Phase 6](06-testing-deployment-maintenance.md#deployment).

## Prototype

No Figma file or interactive prototype exists for this route — the design was
authored directly in code. The wireframes in
[Phase 3](03-wireframes-and-ux.md#3-wireframes) are derived from the shipped
components, not from a prior design artefact.

Stated plainly because the standard lifecycle expects a prototype here, and its
absence is a fact about how this route was built rather than a gap in the
documentation.

## Adding a section

1. Match `py-20 sm:py-24 lg:py-32` and `px-4 sm:px-6 lg:px-8`.
2. Pick lime **or** violet from the existing alternation; do not add an accent.
3. Use the standard CTA recipe, with `focus-visible:ring-2` and `min-h-11`.
4. Guard any JS-driven animation with an explicit reduced-motion check.
5. Give it an empty state — the fallback path will hit it.
6. Add `'use client'` only if it animates or holds state.

## Related

| Document                                                                  | Covers                    |
| ------------------------------------------------------------------------- | ------------------------- |
| [Phase 3 — Wireframes & UX](03-wireframes-and-ux.md)                      | Layout these tokens dress |
| [Phase 5 — Frontend, backend & database](05-frontend-backend-database.md) | How it is built           |
