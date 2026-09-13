# Achievements (public read path)

The public record of contest results at `/achievements` — club achievements
plus the individual participation records behind them.

> **Scope:** the public read path. Recording achievements, linking members, and
> managing participation records are documented in
> [Achievements](../../00-shared/05-achievements/README.md).

**Route:** `/achievements` ([`app/achievements/page.js`](../../../../app/achievements/page.js))
**Actions:** [`public-actions.js`](../../../../app/_lib/actions/public-actions.js) → `getPublicAchievements`, `getPublicParticipations`, `getPublicJourney`, `getPublicAchievementsByCategory`, `getAllPublicSettings`
**Client:** [`app/achievements/AchievementsClient.js`](../../../../app/achievements/AchievementsClient.js)
**Tables:** `achievements`, `participation_records`, `member_achievements`, `users`

---

## Capabilities

| Capability                            | Role      | Implementation                    |
| ------------------------------------- | --------- | --------------------------------- |
| List achievements with linked members | anonymous | `getPublicAchievements`           |
| List participation records            | anonymous | `getPublicParticipations`         |
| Club journey timeline                 | anonymous | `getPublicJourney`                |
| Filter achievements by category       | anonymous | `getPublicAchievementsByCategory` |

Read-only.

## How it works

`/achievements` fetches achievements, participations, and settings in one
`Promise.all`, then hands them to `AchievementsClient` for client-side
filtering. The page wraps rendering in `Suspense`.

### `getPublicAchievements` embeds linked members — note the cache key

```js
// v3: payload embeds member_achievements (linked members + usernames)
['public-achievements-v3'],
```

The cache key carries an explicit `-v3` version suffix. This is the pattern to
follow whenever a cached payload's **shape** changes: bumping the key
invalidates every existing entry immediately, instead of serving the old shape
to clients until the 300-second window expires. Changing the selected fields
without bumping the suffix will serve stale-shaped data that the client may not
be able to render.

Because linked members carry usernames, achievement cards can deep-link to
[public profiles](../14-public-profile/README.md).

---

## What `getPublicParticipations` exposes

`getPublicParticipationRecords` in
[`data/misc.js`](../../../../app/_lib/services/data/misc.js) selects, for every
participation record:

`id, contest_name, contest_url, category, year, participation_date, result,
is_team, team_name, team_members, photos, featured_photo, user_id`, joined to
`users(id, full_name, avatar_url)` and `achievements(id, title, result)`,
ordered by year then creation date, both descending.

**There is no published, approved, or visibility filter on this query.** Unlike
events (`getPublishedEvents`), blogs (`getPublishedBlogPosts`), and roadmaps
(`getPublishedRoadmaps`), every row in `participation_records` is returned to
anonymous visitors — and it joins real member names and avatars.

Two practical consequences:

- **Creating a participation record publishes it.** There is no draft state to
  hold one back. Staff adding records should treat entry as publication.
- **`team_members` and `photos` go out verbatim.** Anything stored in those
  columns is world-readable, including names of people who may not have
  accounts on the platform.

This is worth stating explicitly because the surrounding code establishes the
opposite expectation — every sibling content type gates on a status column, and
this one does not. If a visibility flag is ever needed, it must be added to
this query; adding it to the admin UI alone changes nothing about what the
public sees.

Note also that this function `throw`s on error rather than returning `[]`. The
`getPublicParticipations` wrapper catches it and returns an empty array, so the
page degrades rather than failing — but a direct caller would see the throw.

## Data model

| Table                   | Holds                                                      |
| ----------------------- | ---------------------------------------------------------- |
| `achievements`          | Club achievement — title, year, category, result, featured |
| `participation_records` | Individual/team contest entries, photos, team members      |
| `member_achievements`   | Link table embedded in the achievements payload (v3)       |
| `users`                 | Member name and avatar joined into participation records   |

## Access control

Fully public. The achievements path is the only public surface that joins
member identity into unfiltered rows, so it deserves a second look whenever the
selected columns change.

Individual member profiles have their own gate — see
[Public Profile](../14-public-profile/README.md), which requires
`approved = true`. Participation records carry no equivalent check.

## Constraints and limits

| Constraint           | Detail                                                 |
| -------------------- | ------------------------------------------------------ |
| Achievements cache   | 300s, tag `achievements`, key `public-achievements-v3` |
| Participations cache | 300s, tags `participations` + `achievements`           |
| Journey cache        | 3600s, tag `site-content`                              |
| Visibility filter    | **None** on participation records                      |
| Pagination           | None; all rows are returned and filtered client-side   |

## Extending it

1. Changing the achievements payload shape → **bump the `-v3` cache key suffix**
   in the same commit.
2. Adding a visibility flag → add it to `getPublicParticipationRecords`, not
   only to the admin UI.
3. Adding a column to the participation select → assume it is published the
   moment it ships.
4. Revalidate `achievements` and `participations` tags after a write.

## Related

| Document                                                  | Covers                             |
| --------------------------------------------------------- | ---------------------------------- |
| [Category index](../README.md)                            | Public routes                      |
| [Achievements](../../00-shared/05-achievements/README.md) | Recording and linking achievements |
| [Public Profile](../14-public-profile/README.md)          | Member pages linked from here      |
| [Gallery](../05-gallery/README.md)                        | Contest photos                     |
| [Homepage](../01-homepage/README.md)                      | Featured achievements on `/`       |
