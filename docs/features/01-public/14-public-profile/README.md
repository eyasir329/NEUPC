# Public Profile (public read path)

A member's world-readable profile at `/user/[username]` — bio, skills,
competitive programming handles, and solve statistics.

> **Scope:** the public read path. Editing a profile, claiming a username, and
> the approval workflow are documented in
> [Member Profile](../../03-member/05-member-profile/README.md).

**Route:** `/user/[username]` ([`app/user/[username]/page.js`](../../../../app/user/[username]/page.js))
**Data:** [`data/users.js`](../../../../app/_lib/services/data/users.js) → `getMemberByUsername`
**Client:** [`app/user/[username]/_components/PublicProfileClient.js`](../../../../app/user/[username]/_components/PublicProfileClient.js)
**Tables:** `member_profiles`, `users`, `user_handles`, `user_platform_stats`, `user_stats`, `platforms`

---

## Capabilities

| Capability                          | Role      | Implementation        |
| ----------------------------------- | --------- | --------------------- |
| View an approved member's profile   | anonymous | `getMemberByUsername` |
| See competitive handles and ratings | anonymous | `user_handles` join   |
| See solve counts and streaks        | anonymous | `user_stats` join     |
| Per-username SEO metadata           | anonymous | `generateMetadata`    |

Read-only.

## How it works

This route does **not** go through `public-actions.js`. It calls
`getMemberByUsername` from the data layer directly and sets
`export const revalidate = 300` on the route instead of using
`unstable_cache`. It is the only public page documented here that caches at the
route level rather than the action level — so it cannot be invalidated by cache
tag. An updated profile waits out the 300 seconds.

```
/user/[username] ──> getMemberByUsername(username)
                        │
                        ├─ member_profiles WHERE username = ? AND approved = true
                        │     └─ null ──> notFound()
                        ├─ user_handles         (handle, ratings, platform)
                        ├─ user_platform_stats  (per-platform solved, contests)
                        └─ user_stats           (total solved, streaks)
                        │
                        └──> buildProfile(member) ──> PublicProfileClient
```

### `approved = true` is the privacy gate

```js
.eq('username', username)
.eq('approved', true)
.maybeSingle();
```

An unapproved profile is indistinguishable from a nonexistent one — both hit
`notFound()`. This is the right behavior: it does not leak the existence of a
pending member.

It is also **the only gate**. There is no per-field privacy control: once a
profile is approved, every field `buildProfile` maps is public. Approving a
profile publishes all of it at once.

`generateMetadata` calls `getMemberByUsername` with the same filter, so an
unapproved profile gets `'Profile Not Found | NEUPC'` and leaks nothing through
the page title either.

### Email and location are deliberately nulled

`buildProfile` sets `email: null` and `location: null` unconditionally, even
though the underlying profile may hold both. The view model is the privacy
boundary: these fields never reach the client, regardless of what is stored.

Preserve this when editing `buildProfile`. Mapping a stored email through
"because the field is there" would publish every approved member's address.

### Many view-model fields are hardcoded empty

`buildProfile` returns `education`, `references`, `extracurriculars`,
`hobbies`, `projects`, `workExperience`, `research`, `publications`,
`contests`, `offlineParticipation`, `achievements`, and `certificates` as empty
arrays, and `activity` as `{}`.

`PublicProfileClient` accepts these because they are part of its contract, but
nothing populates them. They are **placeholders for unimplemented sections**,
not a sign that the data is missing or the query is broken. Filling one in
means adding the fetch _and_ the mapping — the client side is already waiting.

### Platform links come from a hardcoded map

`PLATFORM_META` in `page.js` maps five platform codes — `codeforces`,
`leetcode`, `codechef`, `atcoder`, `vjudge` — to a profile-URL builder and a
brand color.

A handle on any platform outside that map still renders, but with `url: '#'`
(a dead link) and the default color `#B6F36B`. So the set of platforms the
database supports is larger than the set that links correctly here. Adding a
platform to the database is not enough; `PLATFORM_META` must be updated too.

Ratings display as `current_rating` plus `rank_title` where present, falling
back to `rank_title` alone, then to an em dash. `totalContests` is summed
across `user_platform_stats`, so it counts a member's contests on every
platform together.

## Data model

| Table                 | Holds                                                                                 |
| --------------------- | ------------------------------------------------------------------------------------- |
| `member_profiles`     | Username, bio, department, session, socials, skills, interests, `approved`            |
| `users`               | Name, avatar, account creation                                                        |
| `user_handles`        | Per-platform handle, current/max rating, rank title                                   |
| `user_platform_stats` | Per-platform solved, submissions, contest count                                       |
| `user_stats`          | Total solved, current and longest streak                                              |
| `platforms`           | Judge catalog — code and display name, reached only via the `platform_id` foreign key |

All reads use `supabaseAdmin`, which bypasses RLS — the `approved = true`
filter in the query is what keeps unapproved profiles private. That filter must
never be removed.

## Access control

| Surface                     | Who                                                                                |
| --------------------------- | ---------------------------------------------------------------------------------- |
| Viewing an approved profile | Anyone, unauthenticated                                                            |
| Viewing an unapproved one   | Nobody — `notFound()`                                                              |
| Editing                     | The owner — see [Member Profile](../../03-member/05-member-profile/README.md)      |
| Approving                   | Staff — see [Roles & Access Control](../../06-admin/01-roles-and-access/README.md) |

## Constraints and limits

| Constraint        | Detail                                                        |
| ----------------- | ------------------------------------------------------------- |
| Cache             | Route-level `revalidate = 300`; **not tag-invalidatable**     |
| Privacy gate      | `approved = true` only; no per-field controls                 |
| Suppressed fields | `email` and `location` are hardcoded `null` in `buildProfile` |
| Empty sections    | Twelve view-model arrays are unpopulated placeholders         |
| Platform links    | Only the five codes in `PLATFORM_META` produce working URLs   |
| Lookup            | By username only; no public lookup by user id                 |

## Extending it

1. New public field → add it to the `member_profiles` select **and** to
   `buildProfile`. The view model, not the query, decides what ships.
2. Filling an empty section (projects, education, …) → add the fetch in
   `getMemberByUsername` and the mapping in `buildProfile`; the client already
   renders it.
3. New platform → add its code to `PLATFORM_META` or handles link to `#`.
4. Per-field privacy → add the flags to `member_profiles` and honor them in
   `buildProfile`, where `email` and `location` are already suppressed.
5. Immediate publishing after an edit → the route-level `revalidate` would have
   to become a tagged `unstable_cache` read; `revalidateTag` does nothing today.

## Related

| Document                                                               | Covers                                  |
| ---------------------------------------------------------------------- | --------------------------------------- |
| [Category index](../README.md)                                         | Public routes                           |
| [Member Profile](../../03-member/05-member-profile/README.md)          | Editing, username claim, approval       |
| [Achievements](../13-achievements/README.md)                           | Deep-links into these profiles          |
| [Problem Solving](../../03-member/01-problem-solving/README.md)        | Where handles and solve stats come from |
| [Roles & Access Control](../../06-admin/01-roles-and-access/README.md) | Approval and role model                 |
