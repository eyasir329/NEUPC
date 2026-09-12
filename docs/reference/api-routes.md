# API Route Reference

Every HTTP endpoint in NEUPC — **78 routes**, complete. Server-side mutations
that back the UI mostly live in [server actions](../architecture/server-actions.md);
these routes exist for clients that cannot call actions: the browser extension,
cron schedulers, OAuth callbacks, streaming, and fetch-driven UI.

> All API responses are sent with `Cache-Control: no-store, must-revalidate`
> (set in `vercel.json`). Do not rely on HTTP caching for API data.

---

## Authentication at a glance

| Mechanism                               | Routes | How it works                                                          |
| --------------------------------------- | ------ | --------------------------------------------------------------------- |
| `auth()` inline                         | 50     | Route calls `auth()` directly and checks the session/ownership itself |
| `requireApiAuth('admin')`               | 6      | Shared guard, admin only                                              |
| `requireApiAuth(['admin','executive'])` | 5      | Shared guard, either role                                             |
| `CRON_SECRET`                           | 5      | Shared-secret header, no user context                                 |
| Extension token                         | 4      | Scoped token, verified by `extension-auth.js`                         |
| `requireApiSession`                     | 3      | Any active signed-in user                                             |
| **Public**                              | 5      | Intentionally unauthenticated                                         |

Guard semantics are documented in
[Roles & Access Control](../features/06-admin/01-roles-and-access/README.md).

> **Convention note.** Most routes predate the shared guards and authenticate
> with `auth()` inline. New routes should prefer `requireApiAuth` /
> `requireApiSession` — they return correct 401/403 responses and check
> `account_status` consistently. See [Adding a route](#adding-a-route).

### The five public routes

| Route                            | Why it is public                               |
| -------------------------------- | ---------------------------------------------- |
| `/api/auth/[...nextauth]`        | NextAuth handler — must be reachable pre-login |
| `/api/health`                    | Liveness probe                                 |
| `/api/health/ready`              | Readiness probe                                |
| `/api/image/[id]`                | Image proxy, host-allowlisted against SSRF     |
| `/api/problem-solving/user/[id]` | Public member problem-solving profile          |

---

## Account

| Route                                         | Methods   | Auth    | Purpose                                         |
| --------------------------------------------- | --------- | ------- | ----------------------------------------------- |
| `/api/account/heartbeat`                      | POST      | session | Presence heartbeat, sets `is_online`            |
| `/api/account/messages`                       | GET, POST | session | Bidirectional account-status message thread     |
| `/api/account/status-reason`                  | GET, PUT  | session | Read/set the reason on an account status change |
| `/api/account/events/[eventId]/registrations` | GET       | session | Registrations for an event the caller may view  |

---

## Admin

All require `admin`, or `admin` + `executive` where noted.

| Route                                                        | Methods | Auth             | Purpose                           |
| ------------------------------------------------------------ | ------- | ---------------- | --------------------------------- |
| `/api/admin/users`                                           | GET     | admin, executive | List users                        |
| `/api/admin/users/create`                                    | POST    | admin, executive | Create a user                     |
| `/api/admin/users/actions`                                   | POST    | admin, executive | Bulk/lifecycle user actions       |
| `/api/admin/users/[userId]`                                  | PUT     | admin, executive | Update name, email, role          |
| `/api/admin/users/[userId]/edit`                             | POST    | admin            | Field-whitelisted profile edit    |
| `/api/admin/blogs/[blogId]/comments`                         | GET     | session          | Comments for moderation           |
| `/api/admin/events/[eventId]/registrations`                  | GET     | session          | Event registrations               |
| `/api/admin/events/[eventId]/registrations/[registrationId]` | PATCH   | session          | Confirm, mark attended, or cancel |
| `/api/admin/upload/thumbnail`                                | POST    | admin            | Upload bootcamp thumbnail         |
| `/api/admin/upload/video`                                    | POST    | admin, executive | Upload bootcamp lesson video      |

> `/api/admin/users/[userId]/edit` whitelists the fields it will write — extend
> the whitelist deliberately, never pass the body through.

---

## Authentication

| Route                     | Methods   | Auth   | Purpose                            |
| ------------------------- | --------- | ------ | ---------------------------------- |
| `/api/auth/[...nextauth]` | GET, POST | public | NextAuth v5 handler (Google OAuth) |

---

## Code Runner

| Route               | Methods | Auth                | Purpose                     |
| ------------------- | ------- | ------------------- | --------------------------- |
| `/api/code/execute` | POST    | `requireApiSession` | Execute a code snippet      |
| `/api/code/explain` | POST    | `requireApiSession` | AI explanation of a snippet |
| `/api/code/format`  | POST    | `requireApiSession` | Format source code          |

Backs `/account/member/code-runner`.

---

## Cron

Protected by the `CRON_SECRET` shared secret — no user session. Invoked by an
external scheduler (`vercel.json` declares `"crons": []`).

| Route                          | Methods | Cadence         | Purpose                                    |
| ------------------------------ | ------- | --------------- | ------------------------------------------ |
| `/api/cron/fetch-submissions`  | GET     | ~15 min         | Pull new submissions for connected handles |
| `/api/cron/update-leaderboard` | GET     | hourly          | Rebuild `leaderboard_cache`                |
| `/api/cron/daily-tasks`        | GET     | daily 00:00 UTC | Counters, badges, streaks, cleanup         |
| `/api/cron/replicate-outbox`   | GET     | frequent        | Drain replication outbox → InsForge        |
| `/api/cron/renew-drive-watch`  | GET     | periodic        | Renew Google Drive watch channels          |
| `/api/jobs/drain`              | GET     | frequent        | Run queued background jobs                 |

All are idempotent and safe to re-run — see
[Async & Resilience](../archive/architecture/system-design/05-async-and-resilience.md).

---

## Health

| Route               | Methods | Auth   | Purpose                            |
| ------------------- | ------- | ------ | ---------------------------------- |
| `/api/health`       | GET     | public | Liveness — process is up           |
| `/api/health/ready` | GET     | public | Readiness — dependencies reachable |

Use `/api/health/ready` for load-balancer and deploy gating; `/api/health` for
a bare liveness probe.

---

## Media

| Route                   | Methods | Auth    | Purpose                                                 |
| ----------------------- | ------- | ------- | ------------------------------------------------------- |
| `/api/image/[id]`       | GET     | public  | Image proxy — Drive files and allowlisted external URLs |
| `/api/video/[lessonId]` | GET     | session | Stream a bootcamp lesson video                          |

The image proxy serves through our own domain to avoid CSP, CORS, hostname
whitelist, and URL-expiry problems, caching 7 days. Its
`ALLOWED_PROXY_HOSTS` list is a **security control**: without it the route is
an open SSRF proxy into internal services and cloud metadata endpoints. Add
hosts only with that in mind.

---

## Integrations (OAuth)

| Route                                        | Methods | Auth    | Purpose                       |
| -------------------------------------------- | ------- | ------- | ----------------------------- |
| `/api/integrations/google-calendar/connect`  | GET     | session | Begin Google Calendar OAuth   |
| `/api/integrations/google-calendar/callback` | GET     | session | OAuth callback, stores tokens |
| `/api/integrations/todoist/connect`          | GET     | session | Begin Todoist OAuth           |
| `/api/integrations/todoist/callback`         | GET     | session | OAuth callback, stores tokens |

---

## Webhooks

| Route                           | Methods | Auth      | Purpose                                                 |
| ------------------------------- | ------- | --------- | ------------------------------------------------------- |
| `/api/webhooks/drive-recording` | POST    | signature | Google Drive change notification for session recordings |

---

## Member — Daily Activity

All scoped to the calling member; the owner is resolved from the session, never
from the payload.

| Route                                        | Methods                  | Purpose                    |
| -------------------------------------------- | ------------------------ | -------------------------- |
| `/api/member/daily-activity/todos`           | GET, POST, PATCH, DELETE | Member todos               |
| `/api/member/daily-activity/projects`        | GET, POST, DELETE        | Todo lists / projects      |
| `/api/member/daily-activity/sections`        | GET, POST, PATCH, DELETE | Sections within projects   |
| `/api/member/daily-activity/labels`          | GET, POST                | Todo labels                |
| `/api/member/daily-activity/personal-events` | GET, POST, PATCH, DELETE | Personal calendar events   |
| `/api/member/daily-activity/feed`            | GET                      | Read-only aggregated feed  |
| `/api/member/daily-activity/contests`        | GET                      | Upcoming external contests |

`feed` merges published events, internal and external contests, bootcamp
sessions, assignment deadlines, and Google Calendar entries into one task-shaped
list. Feed items are **read-only** — they have no write endpoint by design.

See [Daily Activity](../features/03-member/03-daily-activity/README.md).

---

## Problem Solving

The largest group — 30+ routes. Feature overview:
[Problem Solving](../features/03-member/01-problem-solving/README.md).

### Sync & ingestion

| Route                                       | Methods   | Auth                | Purpose                         |
| ------------------------------------------- | --------- | ------------------- | ------------------------------- |
| `/api/problem-solving/sync`                 | POST      | session             | Trigger a sync                  |
| `/api/problem-solving/sync-status`          | GET, POST | extension / session | Poll or report sync progress    |
| `/api/problem-solving/extension-sync`       | POST      | extension token     | Extension submission push       |
| `/api/problem-solving/extension-token`      | GET, POST | session             | Issue/rotate an extension token |
| `/api/problem-solving/bulk-import`          | POST      | session             | Bulk history import             |
| `/api/problem-solving/import-codeforces`    | POST      | session             | Codeforces-specific import      |
| `/api/problem-solving/existing-submissions` | GET, POST | session             | Dedupe check before ingest      |
| `/api/problem-solving/clist`                | GET, POST | extension / session | CLIST aggregator proxy          |

### Handles & profile

| Route                                 | Methods           | Auth    | Purpose                        |
| ------------------------------------- | ----------------- | ------- | ------------------------------ |
| `/api/problem-solving/connect-handle` | GET, POST, DELETE | session | Manage judge handles           |
| `/api/problem-solving/user/[id]`      | GET               | public  | Public problem-solving profile |
| `/api/problem-solving/goals`          | GET, POST         | session | Personal goals                 |
| `/api/problem-solving/favorites`      | GET, POST, DELETE | session | Favourite problems             |

### Problems, submissions, solutions

| Route                                       | Methods           | Auth            | Purpose                 |
| ------------------------------------------- | ----------------- | --------------- | ----------------------- |
| `/api/problem-solving/problems`             | GET               | session         | Browse problems         |
| `/api/problem-solving/submissions`          | GET, POST         | session         | Submission history      |
| `/api/problem-solving/solutions`            | GET, POST, DELETE | session         | Stored solutions        |
| `/api/problem-solving/solutions/auto-fetch` | POST              | extension token | Auto-capture a solution |
| `/api/problem-solving/solutions/reanalyze`  | POST              | session         | Re-run AI analysis      |
| `/api/problem-solving/community`            | GET               | session         | Community solutions     |
| `/api/problem-solving/notes`                | GET, POST, DELETE | session         | Per-problem notes       |
| `/api/problem-solving/tags`                 | GET, POST, DELETE | session         | Problem tags            |

### AI

| Route                                     | Methods   | Auth            | Purpose                      |
| ----------------------------------------- | --------- | --------------- | ---------------------------- |
| `/api/problem-solving/ai-analyze`         | GET, POST | session         | Analyze a solution           |
| `/api/problem-solving/ai-analyze/notes`   | PUT       | session         | Generate/refine notes        |
| `/api/problem-solving/ai-format`          | POST, PUT | session         | Format code                  |
| `/api/problem-solving/analyze`            | GET, POST | extension token | Problem analysis (extension) |
| `/api/problem-solving/analyze-problem`    | POST      | session         | Analyze a problem statement  |
| `/api/problem-solving/analyze-submission` | POST      | session         | Analyze one submission       |
| `/api/problem-solving/format-description` | POST      | session         | Clean a scraped statement    |
| `/api/problem-solving/recommendations`    | GET       | session         | Suggested next problems      |
| `/api/problem-solving/similar`            | GET       | session         | Similar problems             |

### Leaderboard & admin extraction

| Route                                              | Methods | Auth    | Purpose                         |
| -------------------------------------------------- | ------- | ------- | ------------------------------- |
| `/api/problem-solving/leaderboard`                 | GET     | session | Ranked leaderboard (from cache) |
| `/api/problem-solving/extract/all`                 | GET     | admin   | Export all problem-solving data |
| `/api/problem-solving/extract/leaderboard`         | GET     | admin   | Export leaderboard              |
| `/api/problem-solving/extract/platform/[platform]` | GET     | admin   | Export one platform             |
| `/api/problem-solving/extract/user/[userId]`       | GET     | admin   | Export one user                 |
| `/api/problem-solving/validate-schema`             | GET     | session | Schema sanity check             |

---

## Resources

Read-only; writes go through `resource-actions.js`.

| Route                       | Methods | Auth    | Purpose        |
| --------------------------- | ------- | ------- | -------------- |
| `/api/resources`            | GET     | session | List resources |
| `/api/resources/[id]`       | GET     | session | One resource   |
| `/api/resources/search`     | GET     | session | Search         |
| `/api/resources/categories` | GET     | session | Category list  |
| `/api/resources/tags`       | GET     | session | Tag list       |

---

## Adding a route

1. **Prefer a server action.** If the caller is our own React UI, an action is
   simpler and gets validation and revalidation for free. Add a route only for
   non-action clients: extension, cron, OAuth, streaming, third-party fetch.
2. **Use a shared guard** — `requireApiAuth(roles)` or `requireApiSession()` —
   and return its `NextResponse` unchanged on failure.
3. **Derive identity from the guard**, never from the request body.
4. **Validate input** with a Zod schema from
   [`validation-schemas.js`](../../app/_lib/config/validation-schemas.js).
5. **Add a `@file` JSDoc header** — this reference is maintained from those
   headers plus route inspection.
6. **Update this document.**

```js
/**
 * @file Short description of what this endpoint does.
 * @module api/your/route
 */
import { NextResponse } from 'next/server';
import { requireApiAuth } from '@/app/_lib/auth/api-guard';

export async function POST(request) {
  const gate = await requireApiAuth(['admin', 'executive']);
  if (gate instanceof NextResponse) return gate;
  const { user } = gate;
  // ...
}
```

---

## Related

| Document                                                                     | Covers                        |
| ---------------------------------------------------------------------------- | ----------------------------- |
| [Roles & Access Control](../features/06-admin/01-roles-and-access/README.md) | Guards and the role model     |
| [Server Actions](../architecture/server-actions.md)                          | The primary mutation layer    |
| [Feature Catalog](../features/README.md)                                     | Features these routes serve   |
| [Database Schema](database-schema.md)                                        | Tables behind these endpoints |
