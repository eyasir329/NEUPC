# Join

The membership pitch at `/join` — benefits, features, and a call to action. It
is a marketing page, not the application form: the actual membership request
happens after sign-in.

**Route:** `/join` ([`app/join/page.js`](../../../../app/join/page.js))
**Actions:** [`public-actions.js`](../../../../app/_lib/actions/public-actions.js) → `getJoinPageData`, `getAllPublicSettings`
**Client:** [`app/join/JoinClient.js`](../../../../app/join/JoinClient.js)
**Tables:** `website_settings`

---

## Capabilities

| Capability                   | Role      | Implementation         |
| ---------------------------- | --------- | ---------------------- |
| Read membership feature list | anonymous | `getJoinPageData`      |
| Read site-wide labels        | anonymous | `getAllPublicSettings` |
| Emit `Breadcrumb` JSON-LD    | anonymous | `BreadcrumbJsonLd`     |

No write path. Nobody joins anything by loading this page.

## How it works

```
/join ──> getJoinPageData()      settings: join_benefits + join_features
     └──> getAllPublicSettings()
              │
              └──> JoinClient({ features, settings })
                        └── CTA ──> /login ──> Google OAuth ──> /account
```

### `benefits` and `features` are different lists, and this page uses only one

`getJoinPageData` returns **both** `benefits` (from the `join_benefits`
setting) and `features` (from `join_features`). The `/join` route passes only
`joinData.features` to `JoinClient`. The `benefits` half of the same payload is
consumed by the homepage's Join section instead — see
[Homepage](../01-homepage/README.md), where it arrives as `joinBenefits`.

This split is easy to get wrong. Editing `join_benefits` changes the homepage;
editing `join_features` changes `/join`. One cached function serves both, so a
single settings read covers two pages.

### Joining is a post-authentication flow

This route explains membership; it does not create it. A visitor signs in with
Google first, and the membership application lives behind the account area —
see [Membership](../../02-guest/01-membership/README.md). Nothing on `/join`
writes to the database, which is why it needs none of the rate limiting the
[contact form](../02-contact/README.md) carries.

## Data model

| Table              | Holds                                                      |
| ------------------ | ---------------------------------------------------------- |
| `website_settings` | `join_benefits` (homepage) and `join_features` (this page) |

Both values are JSON arrays parsed by `parseJsonSetting`, which falls back to
an empty array if the stored value is malformed — the page then renders with no
feature cards rather than erroring.

## Access control

Public and unauthenticated. The CTA leads to
[Authentication](../07-authentication/README.md); everything gated happens
after that.

## Constraints and limits

| Constraint   | Detail                                                          |
| ------------ | --------------------------------------------------------------- |
| Cache        | `getJoinPageData` revalidates at 3600s, tag `settings`          |
| Failure mode | A settings read failure yields `{ benefits: [], features: [] }` |
| Empty state  | An empty `join_features` array renders the page with no cards   |

## Extending it

1. New feature card → append to the `join_features` setting; no code change.
2. Changing the homepage pitch instead → edit `join_benefits`, not
   `join_features`. Confirm which surface you meant before editing.
3. Adding an unauthenticated signup form here would introduce the project's
   third public write path — it would need the rate limiting and sanitization
   described in [Contact](../02-contact/README.md). Prefer routing through
   sign-in instead.

## Related

| Document                                                                   | Covers                                        |
| -------------------------------------------------------------------------- | --------------------------------------------- |
| [Category index](../README.md)                                             | Public routes                                 |
| [Membership](../../02-guest/01-membership/README.md)                       | The actual application flow                   |
| [Authentication](../07-authentication/README.md)                           | The sign-in step the CTA leads to             |
| [Homepage](../01-homepage/README.md)                                       | Consumes `join_benefits` from the same action |
| [Administration](../../06-admin/02-administration/README.md#site-settings) | Where the lists are edited                    |
