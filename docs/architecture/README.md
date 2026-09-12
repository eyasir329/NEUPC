# Architecture

How NEUPC is built and the rules that keep it coherent. **Read this first** —
the other architecture documents assume it.

**Stack:** Next.js 16 (App Router) · React 19 · Supabase (Postgres + Auth +
Realtime + Storage) · NextAuth v5 · Tailwind CSS v4 · Zod · Vercel

---

## The layers

```
┌─────────────────────────────────────────────────────────┐
│  Pages & Components        app/**/page.js, _components/ │
│    guard → fetch → render                               │
└────────────┬───────────────────────────┬────────────────┘
             │ reads                     │ writes
             ▼                           ▼
┌─────────────────────────┐  ┌──────────────────────────┐
│  Data Access Layer      │◀─│  Server Actions          │
│  services/data/*        │  │  actions/*-actions.js    │
│  (barrel: data-service) │  │  'use server'            │
└────────────┬────────────┘  └──────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────────────────────┐
│  Integrations    supabase · google · todoist · llm      │
└─────────────────────────────────────────────────────────┘
```

**The rule that matters:** a layer may call downward, never upward, and never
skip the DAL to reach the database.

| Layer                  | May import                            | Must not                   |
| ---------------------- | ------------------------------------- | -------------------------- |
| Pages / components     | actions, DAL (server components only) | Supabase directly          |
| Server actions         | DAL, services, utils                  | another action's internals |
| DAL (`services/data/`) | integrations, `_cache`, `_internal`   | actions, components        |
| Integrations           | external SDKs                         | anything above             |

Rationale: [ADR 0003 — Strict Layering](../archive/architecture/system-design/09-adr/0003-strict-layering.md).

---

## Core patterns

### 1. Server components by default

Pages are server components: they run the guard, fetch data, and render.
`'use client'` is added only for state, effects, browser APIs, event handlers,
or client-only libraries — and pushed as far down the tree as possible.

See [Components](components.md).

### 2. Server actions for all mutations

Every write from the UI goes through a `'use server'` function in
`app/_lib/actions/`. API routes exist only for clients that cannot call actions
(extension, cron, OAuth, streaming).

See [Server Actions](server-actions.md).

### 3. Centralized data access

All database work goes through `app/_lib/services/data/`, imported from the
`data-service.js` barrel. No page, component, or action queries Supabase
directly — that is what makes caching, replica routing, and query review
possible.

See [Data Service](data-service.md).

### 4. Two Supabase clients

`supabase` (anon, RLS enforced) is the default. `supabaseAdmin` (service role)
**bypasses RLS** and is reserved for genuinely privileged work — and when used,
every filter must come from a session-derived ID.

### 5. A guard at every entry point

There is **no `middleware.js`**. Authorization is enforced individually:

| Context       | Guard               | On failure  |
| ------------- | ------------------- | ----------- |
| Page          | `requireRole`       | redirect    |
| Server action | `requireActionAuth` | `{ error }` |
| API route     | `requireApiAuth`    | 401 / 403   |

Every guard checks session → role → `account_status === 'active'`.

See [Roles & Access Control](../features/06-admin/01-roles-and-access/README.md).

### 6. Layered caching

| Layer       | Mechanism                 | Scope                                 |
| ----------- | ------------------------- | ------------------------------------- |
| Request     | React `cache()`           | One request — identity lookups        |
| Shared      | Upstash Redis cache-aside | Cross-request, inert until configured |
| Route       | `revalidatePath` / ISR    | Rendered output                       |
| Precomputed | `leaderboard_cache`       | Expensive aggregates, cron-rebuilt    |

TTL is the safety net; invalidation on write is the primary mechanism.

See [Caching](../archive/architecture/system-design/04-caching.md).

---

## Security model

| Control          | Where                                                                                              |
| ---------------- | -------------------------------------------------------------------------------------------------- |
| Authentication   | NextAuth v5, Google OAuth                                                                          |
| Authorization    | Three guards + Postgres RLS                                                                        |
| Account status   | `account_status` checked in every guard                                                            |
| Identity         | Always from the session, never the request payload                                                 |
| Input validation | Zod schemas in [`config/validation-schemas.js`](../../app/_lib/config/validation-schemas.js)       |
| Sanitization     | `sanitizeText` / `sanitizeRichText` in [`utils/validation.js`](../../app/_lib/utils/validation.js) |
| Mass-assignment  | `pickAllowedFields` whitelisting                                                                   |
| Rate limiting    | [`utils/rate-limiter.js`](../../app/_lib/utils/rate-limiter.js) on public surfaces                 |
| SSRF             | Host allowlist on the image proxy                                                                  |
| Secrets          | Server-only env vars; `NEXT_PUBLIC_` is public by definition                                       |
| Audit            | `activity_logs` via `createLogger`, plus security and system logs                                  |

**Defense in depth.** RLS is a backstop, not the only control — `supabaseAdmin`
bypasses it entirely. Application-layer checks are the primary defense.

---

## Data flow

### Page render

```
request → requireRole()  ── fail → redirect
             │ pass
             ▼
        data-service (cache → replica/primary)
             │
             ▼
        server component renders → HTML streamed
```

### Mutation

```
form → server action
         ├── requireActionAuth()   → { error } on failure
         ├── Zod validate           → { error } on failure
         ├── sanitize
         ├── data-service write
         │      └── dbWrite: Supabase → outbox → invalidate
         ├── revalidatePath()
         └── return { success }
```

### Async work

```
write path → enqueue(type, payload)
                    │
        /api/jobs/drain → job-worker → handler (idempotent)
                                          ├── success → complete
                                          └── failure → retry → dead-letter
```

At-least-once delivery: handlers **must** be idempotent. See
[Async & Resilience](../archive/architecture/system-design/05-async-and-resilience.md).

---

## Resilience

| Concern             | Mechanism                                                                                        |
| ------------------- | ------------------------------------------------------------------------------------------------ |
| Flaky external APIs | [Circuit breaker](../../app/_lib/utils/circuit-breaker.js) — fail fast when a dependency is down |
| Transient failures  | Retry with timeout in the job worker                                                             |
| Poison jobs         | Retry budget, then dead-letter                                                                   |
| Replication         | Outbox with idempotent apply                                                                     |
| Health              | `/api/health` (liveness), `/api/health/ready` (readiness)                                        |
| Errors              | Sentry via `instrumentation.js` / `instrumentation-client.js`                                    |
| Product analytics   | PostHog                                                                                          |

---

## Key configuration

| File                   | Controls                                                           |
| ---------------------- | ------------------------------------------------------------------ |
| `next.config.mjs`      | Images, headers, redirects, Sentry wrapper                         |
| `vercel.json`          | Region (`sin1`), API `no-store` headers, cron declarations         |
| `tailwind.config.mjs`  | Design tokens and theme                                            |
| `eslint.config.mjs`    | Lint rules                                                         |
| `supabase/config.toml` | Local stack                                                        |
| `app/_lib/config/`     | Runtime config — validation schemas, role dashboards, sidebar, SEO |

---

## Known inconsistencies

Documented so they are not mistaken for the intended pattern:

| Inconsistency          | Detail                                                                                                                    |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Guard usage in actions | The six `problem-solving-actions/` modules use `requireRole` (the redirecting page guard) instead of `requireActionAuth`. |
| API auth style         | 50 of 78 routes authenticate with `auth()` inline rather than the shared `requireApiAuth` / `requireApiSession` guards.   |
| Cron scheduling        | `vercel.json` declares `"crons": []`; cron routes are driven by an external scheduler.                                    |
| Tests                  | `npm test` intentionally fails — no suite is configured yet.                                                              |

New code should follow the documented pattern; migrate the rest opportunistically.

---

## Where to go next

| Document                                                                     | Read it for                       |
| ---------------------------------------------------------------------------- | --------------------------------- |
| [Project Structure](project-structure.md)                                    | Where code lives                  |
| [Data Service](data-service.md)                                              | The data-access layer             |
| [Server Actions](server-actions.md)                                          | The mutation layer                |
| [Components](components.md)                                                  | Component conventions             |
| [Roles & Access Control](../features/06-admin/01-roles-and-access/README.md) | The security model in depth       |
| [Feature Catalog](../features/README.md)                                     | What the app actually does        |
| [System Design](../archive/architecture/system-design/README.md)             | Where the architecture is heading |
