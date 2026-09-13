# Phase 6 — Testing, Deployment & Maintenance

Verification status, production concerns, and what to watch after a change.

---

## Testing

![Test coverage state](assets/png/test-coverage.png)

**There is no automated coverage.** `npm test` exits 1 by design, and no test
framework is installed — no Jest, Vitest, Playwright, Cypress or Testing
Library appears in `package.json`.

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

### Manual verification

**Happy path.** `npm run dev`, open `/`, and confirm: six sections in order
(Hero → About → Events → Achievements → Blogs → Join); three hero stat entries;
featured and recent content in Events and Blogs; no horizontal scroll at 375px.

**Failure path** — the highest-value check, because the degraded result is
cached 300s. Temporarily make one of the eleven reads throw in
`getHomePageData`, then confirm:

1. The page still renders; no 500.
2. Hero and About keep their copy — the fallback re-awaits those two.
3. Events, Achievements and Blogs each show their empty state.
4. No `undefined` reaches a section. This catches a field added to the success
   object but missing from the fallback.

Revert the deliberate throw before committing.

**Caching.** Load `/`, change content in the admin UI, reload — it should _not_
change. Revalidate `homepage` (or wait 300s) and reload — it should. If
revalidating `settings` alone changes it, the
[double-cache behaviour](02-dfd-use-cases-architecture.md#7-caching-model) has
changed and the docs need updating.

**Reduced motion.** Enable the OS setting, reload, and confirm hero parallax is
disabled and the 3D canvas does not mount. The canvas is also gated at 768px, so
check a narrow viewport separately.

### The suite that should exist

Ranked by value — regressions that are both likely and invisible.

| Level       | Assert                                                                |
| ----------- | --------------------------------------------------------------------- |
| Unit        | `getHomePageData` success and fallback declare **identical key sets** |
| Unit        | `parseJsonSetting` handles object, JSON string, malformed, `null`     |
| Unit        | `about.stats` missing → `[]`, not `undefined`                         |
| Integration | A failing inner read degrades rather than throwing                    |
| Integration | `Hero` with `stats: []` renders `DEFAULT_STATS`                       |
| Integration | `About` with no `homepage_mission` renders `DEFAULTS.mission`         |
| E2E         | Section order; both JSON-LD tags present; no overflow at 375px        |
| E2E         | CTAs keyboard-reachable with visible focus ring                       |

The key-parity test is the one to write first: cheap, and it catches the defect
class described in
[Phase 5](05-frontend-backend-database.md#extending-the-route).

No axe or Lighthouse run is wired up. Worth adding alongside any suite: contrast
on accent text over dark surfaces, focus rings, and the 44px touch targets.

## Security

| Concern          | Status on this route                           |
| ---------------- | ---------------------------------------------- |
| Authentication   | None — `auth()` is never called, by design     |
| Authorization    | None required — no privileged operation exists |
| Input validation | Not applicable — no user input is accepted     |
| Write protection | Not applicable — no write paths                |
| Data exposure    | **Open question** — see below                  |

The route's security posture is simple because it does nothing: no session, no
input, no writes. The one real concern is outbound.

> **`getPublicParticipations` applies no visibility filter.** Every
> participation record is world-readable, joined to member names and avatars.
> Unlike events, blogs and roadmaps — each gated on a published status — there
> is no draft state. Creating a record publishes it.
> See [Achievements](../13-achievements/README.md#what-getpublicparticipations-exposes).

## SEO and crawlers

![SEO sources and outputs](assets/png/seo-outputs.png)

What the route emits:

| Output                 | Source                                  | Note                                                   |
| ---------------------- | --------------------------------------- | ------------------------------------------------------ |
| `<title>`, meta        | `buildMetadata` in `config/seo.js`      | Module constant — **cannot** reflect settings          |
| Keywords               | `BASE_KEYWORDS` (12) + 6 route-specific | Concatenated, not deduplicated                         |
| Canonical, OG, Twitter | `buildMetadata`                         | OG/Twitter titles append `- NEUPC`; `<title>` does not |
| 2 JSON-LD blocks       | `OrganizationJsonLd`, `WebsiteJsonLd`   | **Hardcoded** — drift from admin edits                 |
| `/opengraph-image`     | `app/opengraph-image.js`                | `runtime: edge`, 1200×630 PNG                          |
| `/sitemap.xml`         | `app/sitemap.js`                        | `/` at priority `1`; `lastModified` is a fixed date    |
| `/robots.txt`          | `app/robots.js`                         | Allows `/`; blocks `GPTBot` and `CCBot`                |

The AI-crawler blocks are a deliberate site-wide policy, not an oversight.
Removing them is a policy decision.

### Verifying SEO by hand

1. `curl -s localhost:3000 | grep -o '<title>[^<]*'` — title renders.
2. Confirm two `application/ld+json` blocks are present.
3. Paste the rendered JSON-LD into the
   [Schema Markup Validator](https://validator.schema.org/).
4. Visit `/opengraph-image` — it should return a PNG.
5. Visit `/sitemap.xml` and `/robots.txt` — both are generated routes.
6. Confirm `canonical` points at the production host, not the fallback.

> **`NEXT_PUBLIC_SITE_URL` must be set in production.** Unset, every canonical
> URL, JSON-LD `url`, and sitemap entry silently falls back to
> `neupc.vercel.app`. The fallback is duplicated across four files, so a change
> must be made in all of them.

## Deployment

Deployment is app-wide and not route-scoped. Nothing about `/` requires special
handling: it has no migrations, no environment variables of its own, and no
background jobs.

The only route-specific deployment concern is **content configuration**:

| Setting             | If unset                                              |
| ------------------- | ----------------------------------------------------- |
| `about_stats`       | Hero renders hardcoded placeholder figures as if real |
| `homepage_mission`  | About renders hardcoded default copy                  |
| `hero_*`, `about_*` | Each field falls back to its own default              |

Treat configuring these as part of deployment, not optional polish — the page
looks complete either way, which is precisely the hazard.

## Monitoring

No route-specific monitoring exists. Two behaviours are worth alerting on if
observability is added:

1. **Fallback-path frequency.** `getHomePageData` entering its `catch` means a
   read failed; because the degraded result is cached 300s, one occurrence
   affects five minutes of traffic.
2. **Cache hit ratio on the `homepage` tag.** A collapse would mean the outer
   cache is being invalidated more often than intended.

Neither is instrumented today.

## Maintenance

### After changing this route

| Change                        | Verify                                                                                          |
| ----------------------------- | ----------------------------------------------------------------------------------------------- |
| Added a field to the payload  | It exists in **both** success and fallback return objects                                       |
| Changed a cache window or tag | Update [Phase 2](02-dfd-use-cases-architecture.md#7-caching-model) and the runtime-flow diagram |
| Added or reordered a section  | Update the wireframes and page-skeleton diagram                                                 |
| Changed a design token        | Update the colour-palette diagram                                                               |
| Published a copy change       | Revalidate `homepage`, not `settings` alone                                                     |

### Documentation upkeep

Diagrams are generated from Mermaid sources:

```bash
node docs/features/01-public/01-homepage/assets/render.mjs
```

Edit the `.mmd`, never the PNG. See
[assets/README.md](assets/README.md) for the draw.io round-trip.

## Related

| Document                                                                  | Covers                 |
| ------------------------------------------------------------------------- | ---------------------- |
| [Phase 5 — Frontend, backend & database](05-frontend-backend-database.md) | What is being verified |
| [Homepage](README.md)                                                     | Route reference        |
