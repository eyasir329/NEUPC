# Server Actions

Server actions are the **primary mutation layer**. Every write the React UI
performs goes through a `'use server'` function in
[`app/_lib/actions/`](../../app/_lib/actions/) — 40 top-level modules plus 22 in split directories, 422 exported
actions.

API routes exist only for clients that cannot call actions: the browser
extension, cron, OAuth callbacks, streaming, and fetch-driven UI. See the
[API Reference](../reference/api-routes.md).

---

## Why actions over API routes

An action is a function call from the client that runs on the server. Compared
with a `fetch` to a route handler you get:

- no URL, request parsing, or response serialization to write
- progressive enhancement — a `<form action={...}>` works before hydration
- `revalidatePath` in the same call, so the UI refreshes without a second round trip
- type-adjacent call sites: rename the function and every caller breaks at build

The cost is that an action is a **public HTTP endpoint** whether or not the UI
exposes it. Anything reachable from the client must authenticate and validate
as rigorously as a route would.

---

## The canonical pattern

```js
'use server';

import { requireActionAuth } from '@/app/_lib/auth/action-guard';
import { sanitizeRichText } from '@/app/_lib/utils/validation';
import { createSomething } from '@/app/_lib/services/data-service';
import { revalidatePath } from 'next/cache';

export async function createSomethingAction(formData) {
  // 1. Authenticate + authorize. Never redirect from an action.
  const gate = await requireActionAuth(['executive', 'admin']);
  if (gate.error) return { error: gate.error };
  const { user } = gate;

  // 2. Validate shape
  const parsed = somethingSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: 'Invalid input.' };

  // 3. Sanitize anything that will be rendered
  const content = sanitizeRichText(parsed.data.content);

  // 4. Mutate through the data layer — identity from `user`, not the payload
  await createSomething({ ...parsed.data, content, authorId: user.id });

  // 5. Revalidate affected routes
  revalidatePath('/account/admin/something');

  return { success: true };
}
```

### 1. Authenticate — with the right guard

| Guard                      | Use when                              |
| -------------------------- | ------------------------------------- |
| `requireActionAuth(roles)` | The action requires specific roles    |
| `requireActionSession()`   | Any active signed-in user may call it |

Both come from
[`action-guard.js`](../../app/_lib/auth/action-guard.js) and **return**
`{ error }` on failure rather than throwing or redirecting.

> **Do not use `requireRole` in an action.** It is the _page_ guard from
> `auth-guard.js` and calls `redirect()`. Inside an action that aborts the call
> with a redirect the client cannot render as a form error, losing the user's
> input.
>
> **Known inconsistency:** the six modules under
> [`problem-solving-actions/`](../../app/_lib/actions/problem-solving-actions/)
> currently import `requireRole` from `auth-guard`. They predate the action
> guard. Follow the pattern above in new code; migrate those when touching them.

### 2. Validate

Schemas live in
[`validation-schemas.js`](../../app/_lib/config/validation-schemas.js):
`emailSchema`, `idSchema`, `uuidSchema`, `urlSchema`, `baseStringSchema`,
`blogSchema`, `commentSchema`, `userProfileSchema`.

Prefer `safeParse` and return an error over `parse`, which throws and surfaces
as an unhandled server error.

### 3. Sanitize

From [`utils/validation.js`](../../app/_lib/utils/validation.js):

| Helper                                                      | Use for                         |
| ----------------------------------------------------------- | ------------------------------- |
| `sanitizeText`                                              | Plain-text fields               |
| `sanitizeRichText`                                          | HTML from the editor            |
| `stripHtml` / `escapeHtml`                                  | Removing or neutralizing markup |
| `pickAllowedFields`                                         | Whitelisting an update payload  |
| `isValidEmail` / `isValidUrl` / `isValidUUID` / `isValidId` | Format checks                   |

Sanitize on the **way in**, so stored content is already safe. `pickAllowedFields`
is the guard against mass-assignment: never spread a request body into an update.

### 4. Derive identity from the session

The rule from [Roles & Access Control](../features/06-admin/01-roles-and-access/README.md):
use `user.id` from the guard, never a `userId` in the payload.

### 5. Revalidate

`revalidatePath(path)` for pages, `revalidateTag(tag)` where tags are used.
Revalidate every route that displays the changed data — a create that appears on
both a list and a dashboard needs both paths.

---

## Return values, not exceptions

Actions return plain objects the client renders:

```js
return { error: 'You do not have permission to perform this action.' };
return { success: true, id: created.id };
```

An uncaught throw becomes an opaque server error with no useful message in
production. Reserve throwing for genuinely unexpected failures, and let the
error boundary handle those.

---

## Rate limiting

Actions reachable by unauthenticated or low-trust callers should rate limit
with [`utils/rate-limiter.js`](../../app/_lib/utils/rate-limiter.js):

```js
const { limited } = rateLimit(key, { limit: 5, windowMs: 60_000 });
if (limited) return { error: 'Too many requests. Please wait.' };
```

Currently applied in `contact-actions.js` and `member-settings-actions.js` —
the public contact form and verification-email resend, the two obvious abuse
targets.

The limiter is **in-process**: each serverless instance holds its own window, so
it mitigates bursts rather than enforcing a global quota. For a hard limit, back
it with Redis.

---

## Module organization

One module per domain, named `<domain>-actions.js`, with exports suffixed
`Action`.

Two domains grew large enough to split into directories behind a barrel:

| Barrel                             | Modules                          |
| ---------------------------------- | -------------------------------- |
| `bootcamp-actions.js`              | `bootcamp-actions/` — 14 modules |
| `problem-solving-actions/index.js` | 7 modules                        |

Import from the barrel; the split is internal. Files prefixed `_`
(`_helpers.js`) are module-private.

### Role-prefixed actions

`executive-actions.js` prefixes its exports with `exec`
(`execCreateEventAction`). Where a role's rules differ materially from the
generic action, a separate function is clearer — and safer — than one function
branching on role.

---

## Logging

Auditable actions log through `createLogger` from
[`utils/helpers.js`](../../app/_lib/utils/helpers.js):

```js
const logActivity = createLogger('chat');
```

Entries land in `activity_logs` and surface in the admin system-log view. Log
destructive and administrative operations; skip routine reads.

---

## Checklist for a new action

- [ ] `'use server'` at the top of the module
- [ ] Name ends in `Action`
- [ ] Guarded with `requireActionAuth` / `requireActionSession`
- [ ] Returns `{ error }` — never redirects, never throws for expected failures
- [ ] Input validated with a Zod schema
- [ ] Rendered content sanitized
- [ ] Identity taken from the guard, not the payload
- [ ] Updates whitelisted with `pickAllowedFields`
- [ ] Writes go through the data layer, not raw Supabase
- [ ] `revalidatePath` for every affected route
- [ ] Destructive operations logged

---

## Related

| Document                                                                     | Covers                            |
| ---------------------------------------------------------------------------- | --------------------------------- |
| [Roles & Access Control](../features/06-admin/01-roles-and-access/README.md) | Guards and the role model         |
| [Data Service](data-service.md)                                              | The layer actions write through   |
| [Architecture Overview](README.md)                                           | Layering rules                    |
| [Feature Catalog](../features/README.md)                                     | Which actions power which feature |
| [API Reference](../reference/api-routes.md)                                  | When to use a route instead       |
