# Roles & Access Control

How NEUPC decides who may see a page, call a server action, or hit an API
route. This is the security model every other feature depends on.

---

## The six roles

Roles are stored per-user in `user_roles` and resolved from the session email.
A user may hold **more than one** role; guards check for _at least one_ match.

| Role        | Dashboard            | Purpose                                                                |
| ----------- | -------------------- | ---------------------------------------------------------------------- |
| `guest`     | `/account/guest`     | Browse public activity, register for open events, apply for membership |
| `member`    | `/account/member`    | Full club member — problem solving, bootcamps, mentorship, discussions |
| `mentor`    | `/account/mentor`    | Guide assigned mentees, run sessions, set tasks                        |
| `executive` | `/account/executive` | Run events, content, membership intake, budget proposals               |
| `advisor`   | `/account/advisor`   | Oversight — approvals, analytics, reports                              |
| `admin`     | `/account/admin`     | Full system administration                                             |

Display metadata (title, description, colour, icon, landing path, feature
blurbs) lives in
[`role-dashboard-config.js`](../../../../app/_lib/config/role-dashboard-config.js).
That file drives the role-picker UI — it is **presentation only** and grants no
access by itself.

### Roles are not a hierarchy

There is no implicit inheritance: `admin` does not automatically satisfy a
`member` check. Every guard lists the roles it accepts explicitly, so a page
open to both members and admins must pass `['member', 'admin']`.

---

## Three guards, three contexts

NEUPC has no `middleware.js`. Authorization is enforced **in each entry point**
by one of three guards. Pick by context — they differ in how they fail.

| Context       | Module                                                         | Function            | On failure                     |
| ------------- | -------------------------------------------------------------- | ------------------- | ------------------------------ |
| Page (RSC)    | [`auth-guard.js`](../../../../app/_lib/auth/auth-guard.js)     | `requireRole`       | `redirect()`                   |
| Server action | [`action-guard.js`](../../../../app/_lib/auth/action-guard.js) | `requireActionAuth` | returns `{ error }`            |
| API route     | [`api-guard.js`](../../../../app/_lib/auth/api-guard.js)       | `requireApiAuth`    | returns `NextResponse` 401/403 |

Each also has a lighter authentication-only variant for endpoints that any
signed-in user may reach: `requireAuth`, `requireActionSession`,
`requireApiSession`.

### Pages — `requireRole`

```js
import { requireRole } from '@/app/_lib/auth/auth-guard';

export default async function Page() {
  const { session, user, userRoles } = await requireRole('member');
  // ...
}
```

Redirects to `/login` when unauthenticated, and to `/account` when the role
check or the account-status check fails. Because it redirects rather than
returning, it is safe to call at the top of a page and use the result directly.

### Server actions — `requireActionAuth`

```js
'use server';
import { requireActionAuth } from '@/app/_lib/auth/action-guard';

export async function updateThingAction(formData) {
  const gate = await requireActionAuth(['executive', 'admin']);
  if (gate.error) return { error: gate.error };
  const { user, userRoles } = gate;
  // ...
}
```

Actions must **not** redirect — a redirect inside an action is a poor client
experience and loses form state. The guard returns an error object the action
forwards to the client instead.

### API routes — `requireApiAuth`

```js
import { requireApiAuth } from '@/app/_lib/auth/api-guard';

export async function POST(request) {
  const gate = await requireApiAuth('admin');
  if (gate instanceof NextResponse) return gate; // 401 or 403
  const { session, user, userRoles } = gate;
  // ...
}
```

The guard returns a ready-to-send `NextResponse` on failure, so the route
returns it unchanged.

---

## What every guard checks

All three run the same three checks in the same order:

1. **Session** — `auth()` must yield `session.user.email`. Otherwise 401 /
   redirect to `/login`.
2. **Role** — `getUserRoles(email)` must intersect the required roles.
   Otherwise 403 / redirect to `/account`.
3. **Account status** — the user row must have `account_status === 'active'`.
   Otherwise 403 / redirect to `/account`.

Step 3 is what makes suspension, banning, and locking effective: the state
change lands in the database, and the user's **next request** is refused. There
is no session invalidation step to remember.

Pass `{ checkAccountStatus: false }` to skip step 3 when you only need identity
and want to avoid the extra user lookup. Use it sparingly — it also skips the
suspension check.

> **`is_online` is not a security gate.** It is a presence heartbeat. Guards
> deliberately ignore it; checking it would eject users immediately after login,
> before the first heartbeat fires.

---

## Deriving identity from the session, never the client

The rule that matters most:

> **Never trust a user ID, email, or role that arrived in a request payload.**

Guards return the verified `user` from the database. Use `user.id` for
ownership checks and writes. A `userId` field in a form body or JSON payload is
attacker-controlled and must never select the row being written.

```js
// Wrong — caller can write to anyone's row
await supabase
  .from('member_profiles')
  .update(data)
  .eq('user_id', formData.get('userId'));

// Right — identity comes from the verified session
const { user } = await requireActionAuth('member');
await supabase.from('member_profiles').update(data).eq('user_id', user.id);
```

This is why `requireActionAuth` returns the full user row rather than just a
boolean.

---

## Caching and request scope

`getUserRoles` and `getCachedUserByEmail` are **request-scoped caches** in the
data layer, sharing one cache identity with the `auth()` session callback. A
page that calls `requireRole` and later reads the same user does not re-query.

Do not re-wrap these getters in another memoizer — a second wrapper creates a
second cache identity and silently re-runs the queries.

---

## Authentication provider

Google OAuth via NextAuth v5
([`auth.config.js`](../../../../app/_lib/auth/auth.config.js)), with `/login` as the
sign-in page. Sign-in, sign-out, and role switching are handled by
[`actions.js`](../../../../app/_lib/actions/actions.js): `signInAction`,
`signOutAction`, `switchRoleAction`, `setRoleAction`.

Role switching lets a multi-role user choose an active dashboard. It changes
the _view_, not their permissions — guards always re-check the full role set.

### Extension authentication

The browser extension does not use a session cookie. It presents a scoped token
issued by `/api/problem-solving/extension-token` and verified in
[`extension-auth.js`](../../../../app/_lib/auth/extension-auth.js). Token auth is
accepted only on the extension sync endpoints.

### Cron authentication

Cron routes are protected by a shared `CRON_SECRET` rather than a user session,
since they run with no user context. See
[Platform Services](README.md#scheduled-jobs).

---

## Data model

| Table              | Holds                                                                        |
| ------------------ | ---------------------------------------------------------------------------- |
| `users`            | The account. `account_status` gates all access; `is_online` is presence only |
| `user_roles`       | Role assignments — a user may hold several                                   |
| `roles`            | Role definitions and descriptions                                            |
| `permissions`      | Permission catalog                                                           |
| `role_permissions` | Role → permission mapping                                                    |

Role assignment is managed from the admin panel (`assignRoleToUserAction`,
`removeRoleFromUserAction`) — see
[Administration](../02-administration/README.md#roles--permissions).

---

## Constraints and limits

| Constraint                  | Detail                                                                                                                                             |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| No middleware               | There is **no `middleware.js`** — every page, action, and route guards itself. A new entry point is unprotected until you add a guard              |
| No inheritance              | `admin` does not satisfy a `member` check; list every accepting role explicitly                                                                    |
| Status is the kill switch   | Suspension takes effect on the user's **next request**; there is no session to revoke                                                              |
| `checkAccountStatus: false` | Skips the suspension check too — use it only with a stated reason                                                                                  |
| Request-scoped cache        | `getUserRoles` / `getCachedUserByEmail` share one cache identity with `auth()`; re-wrapping them creates a second identity and re-runs the queries |
| Cron and extension          | Authenticate by shared secret and scoped token respectively, not by session                                                                        |

### Known inconsistencies

Documented so they are not mistaken for the pattern:

| Where                                                                                                                                    | Issue                                                                                                         |
| ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| [`problem-solving-actions/`](../../../../app/_lib/actions/problem-solving-actions/)                                                      | 22 call sites use `requireRole` (the redirecting page guard) inside server actions                            |
| [`chat-actions.js`](../../../../app/_lib/actions/chat-actions.js), [`mentor-actions.js`](../../../../app/_lib/actions/mentor-actions.js) | Call `auth()` directly instead of an action guard, so no `account_status` check is applied by the guard layer |
| API routes                                                                                                                               | 50 of 78 authenticate with `auth()` inline rather than `requireApiAuth`                                       |

---

## Extending it

### Adding a protected surface

1. Choose the guard for your context (page / action / API).
2. List the accepting roles explicitly — no inheritance.
3. Derive every identifier you write from the returned `user`.
4. If the surface is destructive or admin-facing, log it via
   `createLogger(...)` so it lands in the activity trail.

### Checklist for review

- [ ] Guard called before any data access
- [ ] Roles listed explicitly, array form if more than one
- [ ] No `userId` / `email` / `role` read from the request payload
- [ ] Server action returns `{ error }` rather than redirecting
- [ ] API route returns the guard's `NextResponse` unchanged
- [ ] `checkAccountStatus: false` used only with a stated reason

---

## Related

| Document                                                         | Covers                                                           |
| ---------------------------------------------------------------- | ---------------------------------------------------------------- |
| [Server Actions](../../../architecture/server-actions.md)        | Mutation layer patterns — validation, sanitization, revalidation |
| [Feature Catalog](README.md)                                     | Which roles reach which features                                 |
| [Bootcamp Security](../../03-member/02-bootcamps/02-security.md) | Bootcamp-specific access rules                                   |
| [Database Schema](../../../reference/database-schema.md)         | `users`, `user_roles`, `roles`, `permissions` tables             |
