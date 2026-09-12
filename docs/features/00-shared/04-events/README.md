# Events & Registration

Club events end to end: creation, publication, member registration (individual
or team), attendance, gallery, and certificates. Internal contests share the
same machinery.

**Routes:** public `/events`, `/events/[eventId]` · `/account/{admin,executive}/events` · `/account/executive/registrations` · `/account/{member,guest}/events`, `/participation`
**Actions:** [`event-actions.js`](../../../../app/_lib/actions/event-actions.js) (9) · [`member-events-actions.js`](../../../../app/_lib/actions/member-events-actions.js) (5) · [`member-contests-actions.js`](../../../../app/_lib/actions/member-contests-actions.js) (2) · `executive-actions.js` (`exec*`)
**API:** `/api/account/events/[eventId]/registrations`, `/api/admin/events/[eventId]/registrations[/[registrationId]]`
**Tables:** `events`, `event_registrations`, `event_registration_members`, `event_organizers`, `event_gallery`, `certificates`, `contests`, `contest_participants`

---

## Capabilities

### Organizing

| Capability             | Role             | Implementation                                                                               |
| ---------------------- | ---------------- | -------------------------------------------------------------------------------------------- |
| Create / edit / delete | executive, admin | `createEventAction`, `updateEventAction`, `deleteEventAction`                                |
| Publish state          | executive, admin | `updateEventStatusAction`                                                                    |
| Feature on homepage    | executive, admin | `toggleEventFeaturedAction`                                                                  |
| Cover images           | executive, admin | `uploadEventImageAction`, `deleteEventImageAction`                                           |
| AI drafting            | executive, admin | `generateEventTextAction`, `generateEventImageAction`                                        |
| Registration review    | executive, admin | `execUpdateRegistrationAction`, `/api/admin/events/[eventId]/registrations/[registrationId]` |
| Mark attendance        | executive, admin | `execMarkAttendedAction`                                                                     |
| Certificates           | executive        | `execCreateCertificateAction`, `execBulkCreateCertificatesAction`                            |

### Attending

| Capability              | Role          | Implementation                            |
| ----------------------- | ------------- | ----------------------------------------- |
| Register                | member, guest | `registerForEventAction`                  |
| Cancel                  | member, guest | `cancelEventRegistrationAction`           |
| View own registration   | member, guest | `getMyRegistrationAction`                 |
| Invite teammates        | member        | `searchUsersForTeamAction`                |
| Accept / decline invite | member        | `respondToTeamInviteAction`               |
| Join / leave a contest  | member        | `joinContestAction`, `leaveContestAction` |

---

## How it works

### Lifecycle

```
draft ──> upcoming ──> ongoing ──> completed
              │
              ├── registration opens (until the deadline)
              ├── attendance marked during/after
              └── certificates issued after completion
```

Only `upcoming`, `ongoing`, and `completed` appear on public surfaces —
`PUBLISHED_STATUSES` in
[`services/data/events.js`](../../../../app/_lib/services/data/events.js). Draft and
cancelled events are staff-only.

### Team registration

A registration is one row in `event_registrations`; its members are rows in
`event_registration_members`. That indirection is what makes teams work:

1. A member registers, becoming the team owner.
2. `searchUsersForTeamAction` finds teammates.
3. Each invitee accepts or declines via `respondToTeamInviteAction`.
4. Members appear on the registration only once they accept.

An invited-but-unaccepted user is **not** yet a participant. Attendance and
certificates key off accepted members.

### Eligibility

`events.eligibility` holds either the literal `'all'` or a role UUID. The DAL
resolves UUIDs to display names in `resolveEventEligibility`, filtering to valid
UUIDs first — a malformed value would otherwise make PostgREST return 400.

### Certificates

Issued per event with unique certificate numbers, individually or in bulk.
Stored in `certificates` and downloadable as PDF (jsPDF).

### Gallery

Photos attach to an event through `event_gallery`, managed by
[`gallery-actions.js`](../../../../app/_lib/actions/gallery-actions.js):
`uploadEventGalleryFilesAction`, `updateEventGalleryItemAction`,
`deleteEventGalleryItemAction`, `reorderEventGalleryAction`. See
[Media & Gallery](../../05-staff/03-gallery/README.md).

---

## Data model

| Table                              | Holds                                                                                  |
| ---------------------------------- | -------------------------------------------------------------------------------------- |
| `events`                           | Title, slug, category, dates, venue, capacity, deadline, status, featured, eligibility |
| `event_registrations`              | One row per registration (individual or team owner)                                    |
| `event_registration_members`       | Team members on a registration, with invite state                                      |
| `event_organizers`                 | Staff assigned to run the event                                                        |
| `event_gallery`                    | Photos linked to the event                                                             |
| `certificates`                     | Issued certificates with unique numbers                                                |
| `contests`, `contest_participants` | Internal contests and their participants                                               |

> Internal contests (`contests`) are distinct from the competitive-programming
> contest history in [Problem Solving](../../03-member/01-problem-solving/README.md), which
> tracks _external_ judge contests in `contest_history` and `external_contests`.

---

## Access control

Organizing is `executive` + `admin`; registering is `member` + `guest` — guests
can register for open events without full membership, which is the main way they
engage before applying.

Registration actions derive the registrant from the session, so a member cannot
register or cancel on someone else's behalf. Team membership is the one place a
user affects another's record, and it requires the invitee's own
`respondToTeamInviteAction` call.

---

## Constraints and limits

- Capacity and registration deadline are enforced server-side in
  `registerForEventAction` — client-side checks are advisory.
- Slugs auto-generate and must be unique.
- Cancelling frees a capacity slot; cancelling a team registration removes its
  members.

---

## Extending it

1. New event field → migration, then `createEventAction` / `updateEventAction`,
   then the form component.
2. New status → add it to the `events` check constraint _and_ decide whether it
   belongs in `PUBLISHED_STATUSES`; missing the second step silently hides or
   exposes events.
3. `revalidatePath` both `/events` and `/events/[eventId]`.

---

## Related

| Document                                                     | Covers                                |
| ------------------------------------------------------------ | ------------------------------------- |
| [Feature Catalog](../../README.md)                           | All features                          |
| [Media & Gallery](../../05-staff/03-gallery/README.md)       | Event photo management                |
| [Administration](../../06-admin/02-administration/README.md) | Executive and admin panels            |
| [Achievements](../05-achievements/README.md)                 | Competition results and participation |
| [Database Schema](../../../reference/database-schema.md)     | Event tables                          |
