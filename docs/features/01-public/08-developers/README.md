# Developers

Credits for the people who built and maintain the site — core developers,
contributors, tech stack, and a project timeline.

**Route:** `/developers` ([`app/developers/page.js`](../../../../app/developers/page.js))
**Actions:** [`public-actions.js`](../../../../app/_lib/actions/public-actions.js) → `getDevelopersData`, `getAllPublicSettings`
**Client:** [`app/developers/DevelopersClient.js`](../../../../app/developers/DevelopersClient.js)
**Tables:** `website_settings`

---

## Capabilities

| Capability                | Role      | Implementation         |
| ------------------------- | --------- | ---------------------- |
| Read the credits payload  | anonymous | `getDevelopersData`    |
| Read site-wide labels     | anonymous | `getAllPublicSettings` |
| Emit `Breadcrumb` JSON-LD | anonymous | `BreadcrumbJsonLd`     |

Read-only.

## How it works

`getDevelopersData` reads five settings keys in one `Promise.all` and returns
them as a single object:

| Payload field    | Settings key              | Default on failure |
| ---------------- | ------------------------- | ------------------ |
| `coreDevelopers` | `developers_core`         | `[]`               |
| `contributors`   | `developers_contributors` | `[]`               |
| `techStack`      | `tech_stack`              | `{}`               |
| `timeline`       | `developers_timeline`     | `[]`               |
| `githubStats`    | `github_stats`            | `{}`               |

Note the two shapes: `techStack` and `githubStats` default to **objects**, the
other three to **arrays**. `parseJsonSetting` is called with the matching
fallback per key, so a malformed value degrades to the right empty type and the
client's `.map()` or property access still works.

### `github_stats` is a stored snapshot, not a live API call

Despite the name, nothing on this route contacts GitHub. `github_stats` is a
settings value someone writes; it is as current as the last time a human (or a
job) updated it. Treat displayed star or commit counts as a snapshot of unknown
age, and do not describe them as live.

### Failure is all-or-nothing

The `try` wraps all five reads together. One failed key returns the fully empty
default for _every_ field — the page renders with no credits at all rather than
partial credits. That is a deliberate simplification, not a bug, but it means a
single bad settings row blanks the whole page.

## Data model

| Table              | Holds                                                     |
| ------------------ | --------------------------------------------------------- |
| `website_settings` | All five keys above; no dedicated developers table exists |

## Access control

Public and unauthenticated.

> Anything placed in these settings keys is world-readable. Contributor entries
> typically carry names and profile links — do not add private contact details.

## Constraints and limits

| Constraint   | Detail                                                      |
| ------------ | ----------------------------------------------------------- |
| Cache        | 3600s, tag `settings`                                       |
| Failure mode | Any single key failing empties all five                     |
| Freshness    | `github_stats` is manually maintained, never auto-refreshed |

## Extending it

1. New credits section → add a settings key, add it to the `Promise.all` and
   the returned object in `getDevelopersData`, and give it a fallback whose
   type matches how the client consumes it.
2. Making GitHub stats live → do not fetch from the client. Add a server-side
   refresh that writes `github_stats`, so the page keeps its single cached read
   and the site does not depend on GitHub's availability at render time.
3. Revalidate the `settings` tag after an edit.

## Related

| Document                                                                   | Covers                                  |
| -------------------------------------------------------------------------- | --------------------------------------- |
| [Category index](../README.md)                                             | Public routes                           |
| [Administration](../../06-admin/02-administration/README.md#site-settings) | Where these keys are edited             |
| [Legal](../09-legal/README.md)                                             | The other credits-adjacent static pages |
