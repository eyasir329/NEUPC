# Project Structure

Where code lives and why. File counts are from the current tree — they indicate
weight, not exact numbers, and will drift as the app grows.

---

## Repository root

```text
NEUPC/
├── app/                  Next.js App Router — all application code
├── browser-extension/    Chrome/Firefox extension (separate build)
├── docs/                 This documentation
├── public/               Static assets served at /
├── scripts/              Maintenance and one-off scripts
├── supabase/             Local stack config, migrations, SQL snapshots
├── .github/              CI workflows
├── next.config.mjs       Next config (images, headers, Sentry)
├── tailwind.config.mjs   Tailwind v4 theme
├── vercel.json           Region, API cache headers, cron declarations
├── instrumentation.js    Server-side Sentry init
└── instrumentation-client.js  Client-side Sentry/PostHog init
```

---

## `app/` — the application

```text
app/
├── (public routes)       /, /about, /events, /blogs, /gallery, …
├── account/              All authenticated dashboards      (~729 files)
├── api/                  78 HTTP route handlers
├── _lib/                 Server logic: actions, services, auth, db (~176 files)
├── _components/          Shared React components           (~93 files)
├── _hooks/               Shared client hooks               (4 files)
├── _styles/              Global CSS
├── layout.js             Root layout
├── page.js               Homepage
├── error.js              Route error boundary
├── global-error.js       Root error boundary
├── loading.js            Root loading UI
├── not-found.js          404 page
├── opengraph-image.js    Dynamic OG image
├── robots.js             robots.txt
└── sitemap.js            sitemap.xml
```

### The underscore convention

Directories prefixed with `_` are **private folders** — Next.js excludes them
from routing. `_lib`, `_components`, `_hooks`, and `_styles` therefore live
inside `app/` without creating URLs.

The same applies at any depth: `app/account/admin/_components/` holds components
scoped to the admin panel and produces no `/account/admin/_components` route.

---

## `app/account/` — role dashboards

The bulk of the application. One directory per role, each guarded by
`requireRole` (see [Roles & Access Control](../features/06-admin/01-roles-and-access/README.md)).

```text
app/account/
├── page.js           Role hub — routes users to their dashboard
├── _components/      Shared across all roles
│   ├── ui/           Dashboard primitives
│   ├── events/  blogs/  users/  discussions/  …  domain component groups
├── guest/            7 pages
├── member/          15 pages
├── mentor/          13 pages
├── advisor/         16 pages
├── executive/       23 pages
└── admin/           24 pages
```

Each role directory follows the same shape:

```text
<role>/
├── page.js               Dashboard root
├── _components/          Components scoped to this role
└── <feature>/
    ├── page.js           Server component — guard, fetch, render
    └── _components/      Client components for this feature
```

**Why the duplication is deliberate.** Several roles have a `discussions` or
`events` page, and they are not the same page: an admin's event view exposes
controls a member's must not. Shared presentation lives in
`app/account/_components/`; the per-role directory holds the parts that legitimately
differ. Consolidating them behind role conditionals is how access bugs get
written.

---

## `app/_lib/` — server logic

The layered core. See the [Architecture Overview](README.md) for the rules that
govern how these layers may call each other.

```text
app/_lib/
├── actions/       Server actions — the mutation layer (40 modules + 2 split dirs)
│   ├── bootcamp-actions/          14 modules behind a barrel
│   ├── problem-solving-actions/    7 modules behind a barrel
│   └── *.js                       one module per domain
├── services/      Business logic and external orchestration
│   ├── data/                      the data-access layer (DAL), 31 modules
│   ├── data-service.js            DAL barrel — import from here
│   ├── problem-solving-services/  17 platform adapters + aggregator
│   └── *.js                       email, jobs, analytics, security, …
├── auth/          Session, guards, extension auth
├── db/            Multi-DB router, outbox, InsForge client, health
├── integrations/  External API clients (Google, Todoist, LLM, Supabase)
├── config/        Static config and validation schemas
├── resources/     Resource-domain constants, queries, schemas
└── utils/         Helpers, validation, rate limiter, circuit breaker
```

### The barrel pattern

Two large modules were split into directories but kept a single import path:

| Barrel                                       | Implementation               |
| -------------------------------------------- | ---------------------------- |
| `actions/bootcamp-actions.js`                | `actions/bootcamp-actions/*` |
| `actions/problem-solving-actions/index.js`   | sibling modules              |
| `services/data-service.js`                   | `services/data/*`            |
| `services/problem-solving-services/index.js` | sibling modules              |

Import from the barrel (`@/app/_lib/services/data-service`), not the internal
file. The split is an implementation detail; the barrel is the public API and
keeps call sites stable when modules move.

### Service helpers

Not every module in `services/` is a feature service — several are helpers a
single feature leans on:

| Module                                                                                   | Purpose                                                                                                                                                         |
| ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`avatar-upload.js`](../../app/_lib/services/avatar-upload.js)                           | Server-side avatar upload. **Deliberately not a server action** — it fetches arbitrary URLs and can write to any `userId`, so it must never be client-callable. |
| [`problem-solving-extraction.js`](../../app/_lib/services/problem-solving-extraction.js) | All-time stats extraction across platforms, behind the admin `/api/problem-solving/extract/*` routes                                                            |
| [`roadmap-content.js`](../../app/_lib/services/roadmap-content.js)                       | Canonical roadmap content shape and tolerant parsing for public + member UIs                                                                                    |
| [`block-migrations.js`](../../app/_lib/services/block-migrations.js)                     | Converts legacy inline-styled `html` blocks into `markdown` so the canonical renderer can handle them                                                           |

The `avatar-upload.js` note is the important one: its placement outside a
`'use server'` module is a security decision, not an oversight. Moving it into
an action would expose an endpoint that writes to arbitrary users.

Files prefixed with `_` inside these directories (`_cache.js`, `_internal.js`,
`_shared.js`, `_helpers.js`) are **module-private** — not exported through the
barrel and not for use outside their directory.

---

## `app/_components/` — shared components

```text
app/_components/
├── ui/          47 components — buttons, cards, modals, editor, nav
├── sections/    13 homepage/marketing sections
├── resources/   12 resource-library components
├── chat/        10 chat UI components
├── motion/       6 animation wrappers
└── markdown/     5 markdown/rich-text renderers
```

Nothing sits loose at the top level — every component belongs to a category.
Components used by exactly one route live in that route's `_components/`
instead; promote to `app/_components/` on the second consumer.

---

## `app/api/` — route handlers

78 handlers grouped by consumer. Full listing in the
[API Reference](../reference/api-routes.md).

```text
app/api/
├── auth/[...nextauth]   NextAuth handler
├── account/             Session-scoped account endpoints
├── admin/               Admin operations
├── member/daily-activity/   Todo/calendar CRUD + feed
├── problem-solving/     30+ endpoints (sync, AI, leaderboard, extract)
├── resources/           Read-only resource queries
├── code/                Code runner (execute, explain, format)
├── integrations/        OAuth connect + callback
├── webhooks/            Inbound provider notifications
├── cron/                Scheduled jobs (CRON_SECRET)
├── jobs/drain           Job-queue runner
├── health/              Liveness and readiness
├── image/[id]           Image proxy
└── video/[lessonId]     Lesson video streaming
```

---

## `supabase/`

```text
supabase/
├── config.toml     Local stack configuration
├── migrations/     Ordered schema migrations — the source of truth
├── snippets/       Reusable SQL
└── *.sql           Snapshots and dumps (git-ignored via .prettierignore)
```

Schema changes are made by adding a migration, never by editing the database
directly — see [Local Supabase](../archive/getting-started/local-supabase.md).

---

## Naming conventions

| Kind                    | Convention                 | Example                    |
| ----------------------- | -------------------------- | -------------------------- |
| Route segment           | lowercase, hyphenated      | `problem-solving/`         |
| Dynamic segment         | bracketed camelCase        | `[bootcampId]`             |
| React component         | PascalCase `.js`           | `EventCard.js`             |
| Action / service module | lowercase, hyphenated      | `member-events-actions.js` |
| Server action export    | camelCase, `Action` suffix | `createEventAction`        |
| Hook                    | `use` prefix               | `useProblemSolving.js`     |
| Private folder          | `_` prefix                 | `_components/`             |
| Module-private file     | `_` prefix                 | `_cache.js`                |

The `Action` suffix is load-bearing: it marks a function as a `'use server'`
entry point reachable from the client, which is exactly where auth and
validation are required.

---

## Where to put new code

| You are adding                     | Put it in                              |
| ---------------------------------- | -------------------------------------- |
| A page for one role                | `app/account/<role>/<feature>/page.js` |
| A component used once              | that route's `_components/`            |
| A component used twice or more     | `app/_components/<category>/`          |
| A mutation                         | `app/_lib/actions/<domain>-actions.js` |
| A database read                    | `app/_lib/services/data/<domain>.js`   |
| An external API client             | `app/_lib/integrations/`               |
| An endpoint for a non-React client | `app/api/`                             |
| A schema change                    | a new `supabase/migrations/` file      |

---

## Related

| Document                                 | Covers                       |
| ---------------------------------------- | ---------------------------- |
| [Architecture Overview](README.md)       | Layering rules and data flow |
| [Data Service](data-service.md)          | The data-access layer        |
| [Server Actions](server-actions.md)      | Mutation patterns            |
| [Components](components.md)              | Component conventions        |
| [Feature Catalog](../features/README.md) | Feature-to-code map          |
