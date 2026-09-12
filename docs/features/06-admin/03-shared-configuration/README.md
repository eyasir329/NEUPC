# Shared Configuration

The modules in [`app/_lib/config/`](../../../../app/_lib/config/) that several
features read from. Each is a **single source of truth** — duplicating one of
these values elsewhere is how the UI and the database drift apart.

**Location:** `app/_lib/config/`

---

## The modules

| Module                                                                             | Governs                            | Consumed by                                               |
| ---------------------------------------------------------------------------------- | ---------------------------------- | --------------------------------------------------------- |
| [`sidebar-config.js`](../../../../app/_lib/config/sidebar-config.js)               | Per-role dashboard navigation      | `AccountLayoutClient.js`                                  |
| [`role-dashboard-config.js`](../../../../app/_lib/config/role-dashboard-config.js) | Role landing pages, titles, blurbs | Role picker, dashboards                                   |
| [`validation-schemas.js`](../../../../app/_lib/config/validation-schemas.js)       | Zod input schemas                  | Server actions, API routes                                |
| [`discussion-config.js`](../../../../app/_lib/config/discussion-config.js)         | Help-desk vocabularies             | [Discussions](../../00-shared/02-discussions/README.md)   |
| [`blog-config.js`](../../../../app/_lib/config/blog-config.js)                     | Blog categories                    | [Content](../../05-staff/02-content-management/README.md) |
| [`category-colors.js`](../../../../app/_lib/config/category-colors.js)             | Shared colour palette              | Blogs, events, roadmaps, gallery                          |
| [`seo.js`](../../../../app/_lib/config/seo.js)                                     | Metadata builders                  | Every public page                                         |
| [`env-check.js`](../../../../app/_lib/config/env-check.js)                         | Required env vars                  | App startup                                               |

---

## Navigation — `sidebar-config.js`

`getSidebarNavigation(role)` returns the sidebar tree for one of the six roles:
`guest`, `member`, `mentor`, `executive`, `advisor`, `admin`. At ~760 lines it is
the largest config module, because each role's dashboard has its own sections
and items.

**Navigation is not access control.** Removing a link here hides it; it does not
protect the route. The page's own `requireRole` guard is what enforces access —
see [Roles & Access Control](../01-roles-and-access/). A new page needs both: a
guard so it is protected, and a sidebar entry so it is reachable.

---

## Config that mirrors a DB constraint

Three modules declare vocabularies that are **also** enforced by Postgres check
constraints. Change one without the other and every write with the new value
fails at the database.

| Module                   | Constraint covers                                                                               |
| ------------------------ | ----------------------------------------------------------------------------------------------- |
| `discussion-config.js`   | Discussion types, statuses, priorities, platforms                                               |
| `blog-config.js`         | Blog categories — `CP`, `Programming`, `WebDev`, `AI-ML`, `Career`, `News`, `Tutorial`, `Other` |
| `resources/constants.js` | Resource types, visibility, status                                                              |

Each file documents its constraint in the header comment. **Adding a value means
a migration and a config edit, in the same change.**

---

## Colours — `category-colors.js`

`COLOR_PALETTE` centralizes the category colour mapping that was previously
duplicated across `BlogsClient`, `EventsClient`, `RoadmapsClient`, and
`GalleryClient`. Import it rather than defining a local colour map — that
duplication is exactly what it replaced.

---

## SEO — `seo.js`

Metadata builders for public pages: `buildMetadata`, `buildArticleMetadata`,
`buildEventMetadata`, `buildRoadmapMetadata`, plus `canonicalUrl` and the `SITE`
constants.

Use the builder matching the content type rather than hand-writing a `metadata`
export — the builders set canonical URLs, Open Graph, and Twitter cards
consistently. Structured data is injected separately by `JsonLd.js`.

---

## Environment validation — `env-check.js`

`validateEnv()` checks required variables at startup and fails loudly rather
than letting the app run half-configured. Currently required:

`AUTH_GOOGLE_ID` · `AUTH_GOOGLE_SECRET` · `AUTH_SECRET` · `NEXTAUTH_SECRET` ·
`NEXT_PUBLIC_SITE_URL` · `NEXT_PUBLIC_SUPABASE_URL` ·
`NEXT_PUBLIC_SUPABASE_ANON_KEY` · `SMTP_HOST` · `SMTP_PORT` · `SMTP_USER` ·
`SMTP_PASS` · `SMTP_FROM`

Optional integrations (Upstash, Todoist, Gemini, Google Meet/Drive) are **not**
in this list — they degrade gracefully when unset. Full reference:
[environment variables](../../../archive/getting-started/environment-variables.md).

> `NEXT_PUBLIC_` variables are shipped to the browser. Never put a secret behind
> that prefix.

---

## Access control

These modules are **code, not data** — they carry no runtime permissions and are
readable by any code that imports them. Two consequences:

- **Never put a secret in `config/`.** It is bundled and, for anything reachable
  from a client component, shipped to the browser. Secrets belong in env vars
  read server-side.
- **`NEXT_PUBLIC_` variables are public by definition.** `env-check.js` lists
  several; they are safe only because they are meant to be public (the Supabase
  anon key is protected by RLS, not by secrecy).

Changing any of these requires a **deploy**. Values that staff should change at
runtime belong in `website_settings` instead — see
[Administration](../02-administration/README.md#site-settings).

---

## Constraints and limits

| Constraint             | Detail                                                                                                                                         |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Config ↔ DB constraint | `discussion-config.js`, `blog-config.js`, and `resources/constants.js` mirror Postgres check constraints — change both together or writes fail |
| Sidebar ≠ access       | Removing a sidebar link hides it; only the route guard protects it                                                                             |
| Colour palette         | Import `COLOR_PALETTE`; a local colour map is the duplication it replaced                                                                      |
| SEO builders           | Use the builder for the content type rather than hand-writing `metadata`                                                                       |
| Env validation         | `validateEnv()` covers required vars only; optional integrations degrade silently when unset                                                   |

---

## Extending it

1. **New shared value used by 2+ features** → put it in `config/`, not in a
   component.
2. **New vocabulary value** → config edit **and** migration together.
3. **New page** → sidebar entry _and_ a route guard.
4. **New required env var** → add it to `validateEnv()` and to the environment
   reference.

---

## Related

| Document                                                        | Covers                                 |
| --------------------------------------------------------------- | -------------------------------------- |
| [Category index](../README.md)                                  | Platform features                      |
| [Roles & Access Control](../01-roles-and-access/)               | Guards — the real access control       |
| [Administration](../02-administration/)                         | Runtime settings in `website_settings` |
| [Project Structure](../../../architecture/project-structure.md) | Where config sits in the tree          |

> **Config vs settings.** These modules are **code** — changing one needs a
> deploy. Runtime-editable values (hero copy, feature toggles) live in the
> `website_settings` table and are managed from the admin panel; see
> [Administration](../02-administration/README.md#site-settings).
