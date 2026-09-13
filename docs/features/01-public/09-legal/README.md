# Legal

The privacy policy and terms of service. These are the only public content
pages whose text lives in source code rather than in the database.

**Routes:** `/privacy` ([`app/privacy/page.js`](../../../../app/privacy/page.js)) · `/terms` ([`app/terms/page.js`](../../../../app/terms/page.js))
**Actions:** none
**Tables:** none

---

## Capabilities

| Capability                | Role      | Implementation                                                    |
| ------------------------- | --------- | ----------------------------------------------------------------- |
| Read the privacy policy   | anonymous | `SECTIONS` array in `privacy/page.js`                             |
| Read the terms of service | anonymous | `SECTIONS` array in `terms/page.js`                               |
| Scroll-to-top affordance  | anonymous | [`ScrollToTop.js`](../../../../app/_components/ui/ScrollToTop.js) |

## How it works

Each route defines a module-level `SECTIONS` constant — an array of
`{ id, title, content }` entries where `content` is JSX — and renders it.
There is no data fetch, no server action, and no client state beyond the
scroll affordance.

### Why these two are hardcoded when every other page is settings-driven

Every other public page reads its copy from `website_settings`, so it can be
edited without a deploy. Legal text deliberately does not:

- **Changes should be reviewed, not published.** Policy text belongs in version
  control where a diff is visible and a change is attributable to a commit.
- **Git history is the audit trail.** "What did the terms say in March?" is
  answerable from the repository; `website_settings` keeps no history.
- **No cache to reason about.** The text ships with the bundle, so there is no
  revalidation window during which the published policy is stale.

This is a deliberate divergence from the site-settings pattern. Do not
"fix" it by migrating the text into settings.

### Consequence: updating a policy requires a deploy

There is no admin screen for this text. A wording change is a code change, a
review, and a release. Budget for that when a policy update is time-sensitive.

## Data model

None. Neither route touches the database.

## Access control

Fully public. Both routes are linked from the site footer and referenced during
sign-up, so they must remain reachable without a session — a policy a user
cannot read before agreeing is not much of a policy.

## Constraints and limits

| Constraint       | Detail                                                              |
| ---------------- | ------------------------------------------------------------------- |
| Editing          | Requires a code change and a deploy                                 |
| Versioning       | Git history only; no acceptance timestamps are recorded             |
| Consent tracking | Not implemented — the app does not store who accepted which version |
| Caching          | Static; no revalidation window                                      |

The absence of consent tracking is the gap to know about. If a regulation or
policy ever requires proving that a specific user accepted a specific version,
that mechanism does not exist yet and would need a table plus a version
identifier on each document.

## Extending it

1. Updating text → edit the `SECTIONS` array in the relevant `page.js`. Keep
   the `id` values stable; they are anchor targets that external links and
   other documents may already point at.
2. New section → append an entry with a new `id`; do not renumber existing
   ones.
3. Adding consent tracking → add a version constant per document, a table
   recording user + document + version + timestamp, and a checkpoint in the
   sign-up flow. Do not infer acceptance from account creation alone.
4. Resist moving this text into `website_settings` — see above for why it is
   where it is.

## Related

| Document                                                               | Covers                       |
| ---------------------------------------------------------------------- | ---------------------------- |
| [Category index](../README.md)                                         | Public routes                |
| [Authentication](../07-authentication/README.md)                       | Sign-up flow that links here |
| [Roles & Access Control](../../06-admin/01-roles-and-access/README.md) | What the platform enforces   |
