# Data Service (DAL)

The data-access layer. Every database read and write the application performs
goes through here — nothing above it talks to Supabase directly.

**Barrel:** [`app/_lib/services/data-service.js`](../../app/_lib/services/data-service.js)
**Implementation:** [`app/_lib/services/data/`](../../app/_lib/services/data/) — 31 modules (29 domain + 2 private)

---

## Import from the barrel

`data-service.js` re-exports every domain module, so call sites have one stable
import path:

```js
import { getAllEvents, getUserByEmail } from '@/app/_lib/services/data-service';
```

Do **not** import `services/data/events.js` directly. The split is an
implementation detail; the barrel is the public API and keeps call sites working
when a function moves between modules.

### Domain modules

```text
services/data/
├── users.js            members.js         member-profile.js
├── member-dashboard.js mentor-dashboard.js member-todos.js
├── events.js           blogs.js           gallery.js
├── achievements.js     committee.js       certificates.js
├── discussions.js      notices.js         notifications.js
├── resources.js        roadmaps.js        applications.js
├── mentorship.js       tasks.js           advisor-notes.js
├── contests.js         external-contests.js activity.js
├── budget.js           contact.js         settings.js
├── jobs.js             misc.js
├── _cache.js           cache-aside layer  (private)
└── _internal.js        shared helpers     (private)
```

Underscore-prefixed modules are **private to the layer** — not exported through
the barrel, not for use outside `services/data/`.

---

## Why a DAL at all

Three properties depend on this being the only path to the database
([ADR 0003 — strict layering](../archive/architecture/system-design/09-adr/0003-strict-layering.md)):

1. **Caching and invalidation have one home.** Cache-aside only works if every
   read and write passes the same choke point. Scattered queries silently serve
   stale data.
2. **Replica routing is transparent.** Reads can move to a read replica without
   touching call sites.
3. **Query shape stays reviewable.** Joins, `select` projections, and RLS
   assumptions live in one place instead of being re-derived per page.

A raw `supabase.from(...)` in a page or component defeats all three.

---

## Supabase clients

From [`integrations/supabase.js`](../../app/_lib/integrations/supabase.js):

| Export                                                      | Use                                    |
| ----------------------------------------------------------- | -------------------------------------- |
| `supabase`                                                  | Anon client — RLS enforced             |
| `supabaseAdmin`                                             | Service-role client — **bypasses RLS** |
| `supabaseReadReplica`                                       | Read replica, when configured          |
| `supabaseRead()`                                            | Picks replica or primary for a read    |
| `hasReadReplica`, `isSupabaseConfigured`, `isLocalSupabase` | Environment probes                     |
| `createClient`                                              | Per-request client factory             |

### The admin client bypasses RLS

`supabaseAdmin` runs as service role: row-level security does not apply. It is
the right tool for genuinely privileged work — writing `activity_logs`, admin
listings, cron jobs — and the wrong tool for anything scoped to a user.

When you use it, **you** are the access control. Every query must filter by an
ID that came from a verified session, never from a request payload:

```js
// Wrong — service role + client-supplied id = any user's data
supabaseAdmin.from('member_profiles').select().eq('user_id', payload.userId);

// Right — id derived from the guard
supabaseAdmin.from('member_profiles').select().eq('user_id', user.id);
```

Prefer the anon `supabase` client where RLS already expresses the rule; it fails
closed if you get the filter wrong.

---

## Module conventions

Each module is a flat set of exported async functions:

```js
/**
 * @file events data-access — split from the data-service module.
 */
import { supabase } from '@/app/_lib/integrations/supabase';

export async function getAllEvents() {
  const { data, error } = await supabase
    .from('events')
    .select('*, users!events_created_by_fkey(full_name)')
    .order('start_date', { ascending: false });
  if (error) throw new Error(error.message);
  return data;
}
```

| Convention | Detail                                                                  |
| ---------- | ----------------------------------------------------------------------- |
| Naming     | `get*`, `create*`, `update*`, `delete*`, `toggle*`                      |
| Errors     | Throw `new Error(error.message)`; callers translate to user-facing text |
| Returns    | Plain data — never a Supabase response envelope                         |
| Joins      | Name the FK constraint explicitly (`users!events_created_by_fkey`)      |
| Filters    | Module-level constants for reused sets, e.g. `PUBLISHED_STATUSES`       |

Naming the foreign key matters: with more than one relationship between two
tables, PostgREST cannot disambiguate and the query fails at runtime.

---

## Request-scoped caching

Hot identity lookups are wrapped in React's `cache()` so repeated calls within
one request hit the database once:

```js
export const getCachedUserByEmail = cache(async (email) => { … });
export const getUserRoles        = cache(async (email) => { … });
export const getUserRolesById    = cache(async (userId) => { … });
```

`getUserRoles` internally calls `getCachedUserByEmail`, sharing its lookup. A
page that runs `requireRole` and then reads the same user performs one query,
not three.

> **Do not re-wrap these in another memoizer.** A second wrapper creates a
> second cache identity and silently re-runs the queries — the exact problem the
> shared identity solves.

---

## Shared cache (Upstash Redis)

[`_cache.js`](../../app/_lib/services/data/_cache.js) implements cache-aside
over Upstash Redis and is **inert until configured**: with no
`UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`, every call falls through
to the loader and behaves as if there were no cache.

| Export                     | Purpose                                    |
| -------------------------- | ------------------------------------------ |
| `isCacheEnabled()`         | Whether Redis is configured                |
| `key(namespace, ...parts)` | Namespaced key, e.g. `identity:user:42`    |
| `TTL`                      | `short` 30s · `medium` 300s · `long` 3600s |

Keys are namespaced per bounded context so one context can be flushed
independently. TTL is the **safety net**; invalidation on write is the primary
mechanism.

Currently wired into `users.js`, `blogs.js`, `misc.js`, and
`member-dashboard.js`. Cache wiring belongs in the DAL and nowhere else.

Details: [Caching](../archive/architecture/system-design/04-caching.md).

---

## Multi-database routing

[`db/router.js`](../../app/_lib/db/router.js) is the choke point for the
Supabase → InsForge mirror:

- `dbWrite()` — mutate Supabase (source of truth), enqueue the change to the
  [replication outbox](../../app/_lib/db/outbox.js), then invalidate cache keys.
- `dbRead()` — serve from cache; on miss read Supabase primary or replica.

The outbox gives at-least-once delivery with idempotent apply, so replay
converges rather than corrupting. The mirror is drained by
`/api/cron/replicate-outbox`.

Design: [Sync and Failover](../archive/architecture/multi-database/06-sync-and-failover.md).

---

## Activity logging

`_internal.js` exposes `_log(userId, action, entityType, entityId, details)`,
which writes to `activity_logs` via the admin client and **swallows its own
errors** — audit logging must never fail a user's operation.

---

## Adding a function

1. Put it in the domain module that owns the table; create a new module only for
   a genuinely new domain.
2. Export it from `data-service.js` if you added a module.
3. Use `supabase` (anon) unless the operation is genuinely privileged.
4. Throw on error; return plain data.
5. If the read is hot and cacheable, wrap it with `_cache.js` — inside the DAL.
6. Invalidate affected keys on every write to cached data.

### Checklist

- [ ] Lives in `services/data/`, exported through the barrel
- [ ] Anon client unless privilege is required and justified
- [ ] Every admin-client filter uses a session-derived ID
- [ ] FK-qualified joins
- [ ] Throws `new Error(error.message)` on failure
- [ ] Cache writes invalidated

---

## Related

| Document                                                                                           | Covers                                 |
| -------------------------------------------------------------------------------------------------- | -------------------------------------- |
| [Architecture Overview](README.md)                                                                 | Layering rules                         |
| [Server Actions](server-actions.md)                                                                | The layer that writes through this one |
| [Database Schema](../reference/database-schema.md)                                                 | Tables and RLS                         |
| [Caching](../archive/architecture/system-design/04-caching.md)                                     | Cache tier design                      |
| [ADR 0003 — Strict Layering](../archive/architecture/system-design/09-adr/0003-strict-layering.md) | Why the DAL is mandatory               |
