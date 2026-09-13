# Authentication

The two unauthenticated routes that get someone into an account: the Google
sign-in page and the email-verification landing page.

**Routes:** `/login` ([`app/login/page.js`](../../../../app/login/page.js)) · `/verify-email` ([`app/verify-email/page.js`](../../../../app/verify-email/page.js))
**Auth:** [`auth.js`](../../../../app/_lib/auth/auth.js), [`auth.config.js`](../../../../app/_lib/auth/auth.config.js)
**Components:** [`SignInButton.js`](../../../../app/_components/ui/SignInButton.js), [`VerifyEmailClient.js`](../../../../app/verify-email/VerifyEmailClient.js)
**Tables:** `users`, `user_roles`

---

## Capabilities

| Capability                            | Role          | Implementation                                 |
| ------------------------------------- | ------------- | ---------------------------------------------- |
| Sign in with Google                   | anonymous     | NextAuth Google provider via `SignInButton`    |
| Redirect an already-signed-in visitor | authenticated | `auth()` + `redirect('/account')` in `page.js` |
| Validate a verification token         | anonymous     | `checkTokenValidity` in `page.js`              |
| Consume a verification token          | anonymous     | `verifyTokenAction` (inline server action)     |

## How it works

### `/login`

```
GET /login ──> auth()
                 │
                 ├── session exists ──> redirect('/account')
                 └── no session ─────> render SignInButton ──> Google OAuth
```

`auth.config.js` sets `pages.signIn: '/login'`, so every framework-level
redirect for an unauthenticated user lands here rather than on NextAuth's
default page.

Google is the **only** provider. There is no password form anywhere in the
application, which is why there is no forgot-password or password-reset route
to document — a whole class of credential-handling risk simply does not exist
here.

### `/verify-email`

```
GET /verify-email?token=… ──> checkTokenValidity(token)
                                  │  SELECT … WHERE verification_token = token
                                  │
                                  ├── no match ──> invalid-link state
                                  └── match ────> render form
                                                     │
                                       user confirms ──> verifyTokenAction(token)
                                                             │
                                       UPDATE users SET email_verified = true,
                                                        verification_token = null,
                                                        account_status = 'active',
                                                        status_reason = 'email verified successfully',
                                                        status_changed_at = now,
                                                        updated_at = now
```

### The token is single-use, enforced by nulling it

`verifyTokenAction` sets `verification_token = null` in the same update that
flips `email_verified`. A replay of the same link then matches no row and
returns _"This verification link is invalid or has already been used."_ That
one column doubles as both the lookup key and the consumed-flag; there is no
separate used/unused boolean to keep in sync.

### Verification is a two-step read-then-write, and both steps are unauthenticated

`checkTokenValidity` runs on page load; `verifyTokenAction` runs on confirm.
Both query by token alone, with no session. Three properties follow, and all
three are worth stating plainly:

- **The token is the entire credential.** Anyone holding the link can activate
  that account. Treat verification URLs as secrets in logs and analytics.
- **There is no expiry check.** Neither function compares a timestamp, so a
  token stays valid until it is used. Adding a TTL means adding a column and
  checking it in _both_ functions — checking only one leaves a bypass.
- **There is no rate limit.** Unlike [the contact form](../02-contact/README.md),
  neither of these paths calls `rateLimit`, so token guessing is unthrottled.
  The token's entropy is the only defense; keep it long and random.

Both routes use `supabaseAdmin`, which bypasses row-level security by design —
verification must work before the user has a session. That makes the token
check the _only_ guard on this write, so it must never be loosened.

### Verification sets `account_status`, not a role

A verified account becomes `active`, but it gains no platform role. Membership
and roles are granted separately — see
[Membership](../../02-guest/01-membership/README.md) and
[Roles & Access Control](../../06-admin/01-roles-and-access/README.md).

### Where tokens are issued

Tokens are written by `updateUser(..., { verification_token })` in
[`member-settings-actions.js`](../../../../app/_lib/actions/member-settings-actions.js)
(email change) and in
[`user-actions.js`](../../../../app/_lib/actions/user-actions.js) (initial
issue). Resending a verification email is one of only two rate-limited paths in
the application — the other being the contact form.

## Data model

| Table        | Holds                                                                                          |
| ------------ | ---------------------------------------------------------------------------------------------- |
| `users`      | `email_verified`, `verification_token`, `account_status`, `status_reason`, `status_changed_at` |
| `user_roles` | Roles, assigned separately from verification                                                   |

## Access control

Both routes are reachable with no session — necessarily so. `/login` redirects
away if a session already exists; `/verify-email` does not check for one, since
a user may verify from a different browser than the one they signed in with.

## Constraints and limits

| Constraint    | Detail                                                                                                           |
| ------------- | ---------------------------------------------------------------------------------------------------------------- |
| Providers     | Google only; no password authentication exists                                                                   |
| Token expiry  | **None** — a token is valid until consumed                                                                       |
| Token reuse   | Prevented by nulling the column on success                                                                       |
| Rate limiting | None on either verification path; present on resend                                                              |
| RLS           | Bypassed via `supabaseAdmin`; the token is the only guard                                                        |
| Auth timeouts | `withTimeout` in `auth.js` caps slow lookups (7s default) and degrades to a fallback rather than hanging sign-in |

## Extending it

1. Adding a provider → register it in `auth.js` and add a button; leave
   `pages.signIn` pointing at `/login`.
2. Adding token expiry → add the column, set it at issue time, and check it in
   **both** `checkTokenValidity` and `verifyTokenAction`.
3. Adding rate limiting → wrap `verifyTokenAction` the way
   `contact-actions.js` wraps its submit handler. Note the limiter is
   in-process and therefore per-instance.
4. Never widen the `verify-email` queries beyond a token match — they run with
   admin credentials.

## Related

| Document                                                               | Covers                             |
| ---------------------------------------------------------------------- | ---------------------------------- |
| [Category index](../README.md)                                         | Public routes                      |
| [Roles & Access Control](../../06-admin/01-roles-and-access/README.md) | Sessions, guards, role model       |
| [Membership](../../02-guest/01-membership/README.md)                   | What happens after sign-in         |
| [Join](../06-join/README.md)                                           | The CTA that leads here            |
| [Contact](../02-contact/README.md)                                     | The other rate-limited public path |
