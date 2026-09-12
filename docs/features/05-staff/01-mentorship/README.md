# Mentorship

Pairs mentors with members and gives mentors the tools to run the relationship:
scheduled sessions with Google Meet links and recordings, weekly tasks with
review, progress views, and private notes.

**Actions:** [`app/_lib/actions/mentor-actions.js`](../../../../app/_lib/actions/mentor-actions.js) — 23 actions
**Member side:** [`member-tasks-actions.js`](../../../../app/_lib/actions/member-tasks-actions.js)
**Routes:** `/account/mentor/{assigned-members,sessions,tasks,profile,...}`

> Bootcamp mentoring is a **separate** system — see
> [`bootcamp-actions/mentorship.js`](../../../../app/_lib/actions/bootcamp-actions/mentorship.js)
> and [Bootcamp Panels](../../03-member/02-bootcamps/01-panels.md). This document covers general
> club mentorship.

---

## The relationship

An admin or advisor assigns a mentor to a member, creating a `mentorships`
record. `updateMentorshipStatusAction` moves it through its lifecycle
(active, paused, ended), so a mentor's assigned list reflects only live
pairings.

`getMemberProgressAction` gives the mentor a consolidated view of a mentee's
activity, and `saveMentorNotesAction` stores **private notes** on `member_progress`
(keyed by `user_id` + `period`) — visible to the mentor, not the mentee.

---

## Sessions

Sessions come in two flavours, and the distinction matters.

| Flavour       | Created by                                              | Meaning                                      |
| ------------- | ------------------------------------------------------- | -------------------------------------------- |
| **Scheduled** | `scheduleSessionAction`                                 | A future session with a time and a Meet link |
| **Logged**    | `logPastSessionAction`, `createMentorshipSessionAction` | A record of a session that already happened  |

### Scheduled session lifecycle

```
scheduleSessionAction
        │
        ├── updateScheduledSessionAction   (reschedule / edit)
        │
        ├── cancelSessionAction            → cancelled
        │
        └── endSessionAction               → completed
                    │
                    ├── saveSessionAttendanceAction
                    ├── updateSessionNotesAction
                    └── uploadSessionRecordingAction
```

Read paths: `getMentorScheduledSessionsAction` (upcoming) and
`getMentorPastScheduledSessionsAction` (history). `deleteSessionAction` removes
a record outright.

### Google Meet

Scheduling creates a real Meet space through
[`integrations/google-meet.js`](../../../../app/_lib/integrations/google-meet.js),
using the Meet REST API v2.

This integration uses **OAuth2 user credentials, not a service account** — the
Meet API requires a user identity and rejects service-account JWTs. It needs:

| Env var                     | Purpose                                               |
| --------------------------- | ----------------------------------------------------- |
| `AUTH_GOOGLE_ID`            | OAuth2 client ID                                      |
| `AUTH_GOOGLE_SECRET`        | OAuth2 client secret                                  |
| `GOOGLE_MEET_REFRESH_TOKEN` | Refresh token with the `meetings.space.created` scope |

If `GOOGLE_MEET_REFRESH_TOKEN` is missing or revoked, scheduling still works but
produces no Meet link. See
[Google Drive Token Refresh](../../../archive/operations/google-drive-token-refresh.md) for
the equivalent rotation procedure.

### Recordings

`uploadSessionRecordingAction` attaches a recording to a completed session.
Recordings land in Google Drive via
[`integrations/gdrive.js`](../../../../app/_lib/integrations/gdrive.js); the
`/api/webhooks/drive-recording` webhook receives Drive change notifications, and
`/api/cron/renew-drive-watch` keeps the watch channel alive — Drive watches
expire and must be renewed on a schedule.

---

## Weekly tasks

| Action                       | Role   | Purpose                                       |
| ---------------------------- | ------ | --------------------------------------------- |
| `createWeeklyTaskAction`     | mentor | Assign a task with deadline and points        |
| `updateWeeklyTaskAction`     | mentor | Edit a task                                   |
| `deleteWeeklyTaskAction`     | mentor | Remove a task                                 |
| `submitTaskAction`           | member | Submit a solution (`member-tasks-actions.js`) |
| `reviewTaskSubmissionAction` | mentor | Score and give feedback                       |

Flow: mentor assigns → member submits → mentor reviews. Stored in
`weekly_tasks` and `task_submissions`.

---

## Curated resources

Mentors publish resources for their mentees with `createResourceAction` and
`deleteResourceAction`. These write to the same `resources` tables as the
general [resource library](../../README.md#other-member-capabilities), so mentor
picks appear in the shared catalogue rather than a separate silo.

---

## Mentor profile & preferences

| Action                              | Purpose                             |
| ----------------------------------- | ----------------------------------- |
| `updateMentorProfileAction`         | Mentor bio, expertise, availability |
| `saveMentorNotificationPrefsAction` | Notification preferences            |

---

## Data model

| Table                 | Holds                                                 |
| --------------------- | ----------------------------------------------------- |
| `mentorships`         | Mentor ↔ mentee pairing and status                    |
| `mentorship_sessions` | Scheduled and logged sessions, Meet links, recordings |
| `member_progress`     | Mentor's private per-period notes on a mentee         |
| `weekly_tasks`        | Assigned tasks                                        |
| `task_submissions`    | Member submissions with scores and feedback           |

---

## Related

| Document                                                                                | Covers                         |
| --------------------------------------------------------------------------------------- | ------------------------------ |
| [Feature Catalog](../../README.md)                                                      | All features and their modules |
| [Bootcamp Panels](../../03-member/02-bootcamps/01-panels.md)                            | Bootcamp-specific mentoring    |
| [Roles & Access Control](../../06-admin/01-roles-and-access/README.md)                  | Mentor role and guards         |
| [Google Drive Token Refresh](../../../archive/operations/google-drive-token-refresh.md) | Rotating Google refresh tokens |
