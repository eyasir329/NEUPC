# Member Profile Page — Full-Width Layout Plan

## Context

`/account/member/profile` renders `TufProfileShell.js`. The goal is for the page to
occupy **over 90% of the available viewport width** at every device size, instead of
being pinned to a fixed pixel cap that leaves large empty margins on big monitors.

### What currently constrains width

Three nested containers, outermost first:

1. `AccountLayoutClient` — app sidebar (collapsible) as a flex sibling to
   `<main class="flex min-w-0 flex-1 flex-col">`. `main` already takes *all*
   remaining width, so it is not a constraint. "Viewport" for our purposes means
   the width of this `main` region.
2. `PageShell` (`app/account/_components/ui/dashboard.js:20`) — **the real cap**:
   `max-w-[1600px] mx-auto` plus padding `px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12`.
3. `.profile-dashboard.has-sidebar` — the profile's own two-column grid
   (`app/_styles/global.css:3627`), already fluid and container-query aware.

The 1600px cap is what breaks the >90% goal on large screens:

| Screen width | Content width today | % of viewport |
| --- | --- | --- |
| 1366px (laptop) | ~1302px (padding-limited) | ~95% ✅ |
| 1920px (FHD) | 1600px | ~83% ❌ |
| 2560px (QHD/ultrawide) | 1600px | ~63% ❌ |
| 3440px (ultrawide) | 1600px | ~47% ❌ |

Below ~1700px the page is already >90% (only padding subtracts). The problem is
strictly at and above FHD.

### Scope decision

`PageShell` is shared by ~67 account pages (member, advisor, executive, admin,
mentor, guest dashboards, tables, list views). Widening it globally would resize
all of them — dense data tables in particular often *want* a max width for
readability. **This change is therefore scoped to the member profile page only**;
`PageShell` is left untouched.

## Plan

### 1. Opt the profile page out of the 1600px cap

`PageShell` accepts a `className` that is appended after its own utilities, so the
cap can be overridden from the call site in `TufProfileShell.js` without editing the
shared component:

```jsx
<PageShell className="max-w-none text-gray-300 sm:px-5 lg:px-6 xl:px-6 2xl:px-8">
```

- `max-w-none` removes the 1600px ceiling (Tailwind's later-in-source utility wins;
  if specificity/order ever proves unreliable here, use `!max-w-none`).
- Reduced horizontal padding is what actually buys the >90%. Padding is the only
  remaining subtraction once the cap is gone, so it must scale as a small constant
  rather than growing to `2xl:px-12`.

Resulting content width (padding is `2 × px`):

| Screen | Padding each side | Content | % of viewport |
| --- | --- | --- | --- |
| 390px (mobile) | 16px (`px-4`) | 358px | ~92% ✅ |
| 768px (tablet) | 20px (`sm:px-5`) | 728px | ~95% ✅ |
| 1366px | 24px (`lg:px-6`) | 1318px | ~96% ✅ |
| 1920px | 24px (`xl:px-6`) | 1872px | ~97% ✅ |
| 2560px | 32px (`2xl:px-8`) | 2496px | ~97% ✅ |

All breakpoints clear 90%.

### 2. Keep ultra-wide content readable

Removing the cap means the main column can become extremely wide, so content must
reflow into more columns rather than stretching into unreadably long single-column
rows. The mechanisms for this already exist and require no new code:

- `.profile-main` / `.profile-sidebar` declare `container: … / inline-size`
  (`global.css:3650-3658`), so widgets respond to their real column width.
- Widgets already use `.fluid-grid` / `-sm` / `-lg`
  (`grid-template-columns: repeat(auto-fit, minmax(…, 1fr))` with a
  `clamp(…, cqi, …)` track minimum) — they add columns automatically as the
  container grows. Confirmed present in ProjectsWidget, AchievementsWidget,
  ContestCredentialsWidget, SubjectMasteryWidget, WorkExperienceWidget,
  OfflineParticipationWidget, ExtracurricularAndHobbiesWidget,
  CredentialsAndCommunityWidget.
- `.profile-dashboard.has-sidebar` already rebalances the split on very wide
  screens: `minmax(18rem, 0.85fr) minmax(0, 2fr)` at ≥60rem, widening to
  `minmax(20rem, 0.8fr) minmax(0, 2.4fr)` at ≥100rem (`global.css:3634-3644`).

**One addition needed:** the existing rebalance stops at 100rem (1600px), which was
the old cap. Add a third step in `global.css` so the sidebar keeps a sane
proportion past that instead of the main column absorbing all new space:

```css
@media (min-width: 130rem) {
  .profile-dashboard.has-sidebar {
    grid-template-columns: minmax(22rem, 0.7fr) minmax(0, 3fr);
  }
}
```

### 3. No changes required

- `PageShell` — untouched (shared by 67 pages).
- `AccountLayoutClient` / `AccountSidebar` — untouched.
- Individual widget components — untouched; they already reflow.

## Files to modify

- `app/account/member/profile/_components/TufProfileShell.js` — the `PageShell`
  call-site className (step 1).
- `app/_styles/global.css` — one added `@media (min-width: 130rem)` block next to
  the existing `.profile-dashboard.has-sidebar` rules (step 2).

## Verification

Run the dev server and check `/account/member/profile` at 390px, 768px, 1366px,
1920px, and 2560px:

- Measure content width vs. viewport in DevTools — confirm >90% at every size.
- No horizontal page overflow at any width (the `<body>` must not scroll sideways).
- Widget grids gain columns as the screen widens rather than stretching single
  cards across the full width.
- Sidebar keeps a readable proportion (does not become a thin sliver) at 2560px+.
- Spot-check one other account page (e.g. `/account/member/settings`) to confirm it
  still renders at the original 1600px cap — proving `PageShell` was not affected.
