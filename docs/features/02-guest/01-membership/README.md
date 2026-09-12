# Membership & Onboarding

How someone becomes a member: the public information page, the guest
application form, and the approval path that promotes a `guest` to a `member`.

**Routes:** public `/join` · `/account/guest/membership-application` · `/account/{admin,executive,advisor}` review surfaces
**Actions:** `submitMembershipApplicationAction` ([`user-actions.js`](../../../../app/_lib/actions/user-actions.js)) · [`application-actions.js`](../../../../app/_lib/actions/application-actions.js) (7)
**Data:** [`data/applications.js`](../../../../app/_lib/services/data/applications.js)
**Tables:** `join_requests`, `users`, `user_roles`

---

## The journey

```
visitor
   │
   ├── /join ─────────────── public info page (public-actions.js)
   │                          "what membership is, why apply"
   │
   ├── sign in with Google ── account created with the `guest` role
   │
   ├── /account/guest/membership-application
   │        submitMembershipApplicationAction ──> join_requests (pending)
   │
   ▼
staff review — admin · executive · advisor
   │
   ├── approve ──> role becomes `member`, guest surfaces give way to member ones
   ├── reject  ──> stays `guest`
   └── reset   ──> back to pending
```

**Two entry points, one form.** `/join` is a public marketing page served by
`public-actions.js`; the actual application lives at
`/account/guest/membership-application` and requires a signed-in guest account.
A visitor must authenticate before applying, which is what ties the application
to a real identity.

---

## Capabilities

### Applying

| Capability                | Role   | Implementation                      |
| ------------------------- | ------ | ----------------------------------- |
| View the public info page | anyone | `/join` via `public-actions.js`     |
| Submit an application     | guest  | `submitMembershipApplicationAction` |

### Reviewing

| Capability                     | Implementation                                                                                  | Module                   |
| ------------------------------ | ----------------------------------------------------------------------------------------------- | ------------------------ |
| Approve                        | `approveApplicationAction`                                                                      | `application-actions.js` |
| Reject                         | `rejectApplicationAction`                                                                       | `application-actions.js` |
| Reset to pending               | `resetApplicationAction`                                                                        | `application-actions.js` |
| Delete                         | `deleteApplicationAction`                                                                       | `application-actions.js` |
| Bulk approve / reject / delete | `bulkApproveApplicationsAction`, `bulkRejectApplicationsAction`, `bulkDeleteApplicationsAction` | `application-actions.js` |
| Approve / reject (advisor)     | `approveJoinRequestAction`, `rejectJoinRequestAction`                                           | `advisor-actions.js`     |
| Approve / reject (executive)   | `execApproveJoinRequestAction`, `execRejectJoinRequestAction`                                   | `executive-actions.js`   |
| Approve member / membership    | `approveMemberAction`, `approveMembershipAction`                                                | `user-actions.js`        |
| Reject guest / member          | `rejectGuestAction`, `rejectMemberAction`                                                       | `user-actions.js`        |

### Data layer

`getAllJoinRequests`, `getPendingJoinRequests`, `getJoinRequestById`,
`getJoinRequestByEmail`, `createJoinRequest`, `approveJoinRequest`,
`rejectJoinRequest`.

---

## Three roles can approve

Admin, executive, and advisor each have their own approve/reject path, in three
different modules. That is deliberate — intake should not block on one role
being available — but it means:

> **A change to approval logic must be applied in all three places.** Fixing it
> in `application-actions.js` alone leaves the advisor and executive paths on
> the old behaviour.

`getJoinRequestByEmail` exists so a repeat application can be detected before a
duplicate row is created.

---

## Status model

`join_requests.status` is `pending` → `approved` | `rejected`, with
`resetApplicationAction` returning a decided request to `pending`.

Approval is what changes the user's **role**; the request row records the
decision. A `guest` whose application is approved gains `member` in
`user_roles`, and their dashboard changes accordingly — see
[Roles & Access Control](../../06-admin/01-roles-and-access/README.md).

---

## What guests can do meanwhile

A pending applicant is a normal `guest` account and keeps guest capabilities:
browse and register for open [events](../../00-shared/04-events/README.md), view
[achievements](../../00-shared/05-achievements/README.md), read notices, manage their
profile and notification preferences, and delete their own account
(`guest-actions.js`).

Guests have **no chat access** — they are absent from the chat permission
matrix. See [Chat](../../00-shared/01-chat/README.md).

---

## Data model

| Table           | Holds                                        |
| --------------- | -------------------------------------------- |
| `join_requests` | Applicant details, status, decision metadata |
| `users`         | The account, with `account_status`           |
| `user_roles`    | Role assignment — gains `member` on approval |

---

## Access control

| Surface           | Who                             |
| ----------------- | ------------------------------- |
| `/join`           | Public                          |
| Application form  | `guest`                         |
| Review and decide | `admin`, `executive`, `advisor` |

`submitMembershipApplicationAction` derives the applicant from the session, so
one user cannot apply on another's behalf.

---

## Constraints and limits

- Bulk operations report a count; check it rather than assuming every row moved.
- Rejection does not delete the account — the user remains a `guest` and can be
  reset to pending later.
- Applications are exportable via `exportJoinRequestsAction`.

---

## Extending it

1. New application field → migration, then `submitMembershipApplicationAction`,
   then the form and the review UI.
2. Changing approval behaviour → update **all three** approver paths.
3. New status → the check constraint and every filter that reads it.

---

## Related

| Document                                                               | Covers                             |
| ---------------------------------------------------------------------- | ---------------------------------- |
| [Category index](../README.md)                                         | Platform features                  |
| [Roles & Access Control](../../06-admin/01-roles-and-access/README.md) | What approval grants               |
| [Administration](../../06-admin/02-administration/README.md)           | The review surfaces and bulk tools |
| [Notifications & Email](../../00-shared/03-notifications/README.md)    | Activation mail                    |
