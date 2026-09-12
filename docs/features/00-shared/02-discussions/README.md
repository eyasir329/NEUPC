# Help Desk & Discussions

A ticketed help desk, not a plain forum. Members raise typed requests; staff
triage them through a status workflow with assignment, priority, and a kanban
board. The same system also carries feature requests, FAQs, and the release log.

**Actions:** [`app/_lib/actions/discussion-actions.js`](../../../../app/_lib/actions/discussion-actions.js) — 25 actions
**Config:** [`app/_lib/config/discussion-config.js`](../../../../app/_lib/config/discussion-config.js) — single source of truth
**Routes:** `/account/{member,mentor,executive,advisor,admin}/discussions`

---

## Configuration is the contract

`discussion-config.js` is the **single source of truth** for types, statuses,
priorities, platforms, role badges, and tabs. Its values mirror database check
constraints exactly. Changing a vocabulary means changing both:

> Add a status to the config without a matching migration to the DB check
> constraint and every write with that status fails at the database.

Exported vocabularies: `DISCUSSION_TYPES`, `DISCUSSION_STATUSES`,
`DISCUSSION_PRIORITIES`, `DISCUSSION_PLATFORMS`, `KANBAN_COLUMNS`,
`ROLE_BADGES`, `STAFF_ROLES`, `HELPDESK_TABS`, `ACTIVITY_TYPES`,
`SORT_OPTIONS`, `FILTER_OPTIONS`, `PAGINATION`, `CHARACTER_LIMITS`,
`ATTACHMENT_LIMITS` (each with a `*_KEYS` companion).

### Types

| Type               | Covers                            |
| ------------------ | --------------------------------- |
| `course_problem`   | Course content, videos, materials |
| `assignment_issue` | Assignments, submissions, grading |
| `bug_report`       | Technical bugs or errors          |
| `ui_issue`         | Interface and usability problems  |
| `feature_request`  | Proposed features                 |
| `general_question` | Anything else                     |
| `announcement`     | Staff broadcast                   |

### Statuses

`new` → `open` → `investigating` → `in_progress` → `resolved` → `closed`,
plus `acknowledged` for items noted but not actively worked.

### Priorities

`low`, `normal`, `high`, `urgent`.

### Platforms

`website`, `mobile_app`, `desktop_app` — where the issue was observed.

---

## How it works

### Ticket lifecycle

```
member                                    staff
  │                                         │
  ├── createDiscussionAction ──> new        │
  │      (type · priority · platform)       │
  │                                         ├── assignDiscussionAction
  │                                         ├── updatePriorityAction
  │                                         │
  │   ┌── open ── investigating ── in_progress ──┐
  │   │                                          │
  │   └────────── acknowledged ──────────────────┤
  │                                              │
  ├── createReplyAction  ◄── staff reply ────────┤
  │                                              │
  └── markAcceptedAnswerAction            resolved ──> closed
```

Status moves are staff-driven (`updateStatusAction`); members contribute
content and mark an accepted answer on their own thread.

### Staff replies are distinct

Staff responses go through `createStaffReply` in the data layer rather than the
member `createReplyAction`, so they can be badged with a role and counted
separately in `fetchStaffStatsAction`. A staff member replying through the
member path would not appear in those metrics.

### One table, several lenses

`fetchKanbanAction`, `fetchFeatureRequestsAction`, `fetchReleaseLogAction`, and
`fetchFAQsAction` all read `discussion_threads` — they are filtered views driven
by `HELPDESK_TABS`, not separate systems. A ticket typed `feature_request`
appears in the feature-request tab automatically.

## Capabilities

### Member actions

| Action                                 | Purpose                                        |
| -------------------------------------- | ---------------------------------------------- |
| `createDiscussionAction`               | Open a ticket (type, priority, platform, body) |
| `updateDiscussionAction`               | Edit own ticket                                |
| `deleteDiscussionAction`               | Delete own ticket                              |
| `createReplyAction`                    | Reply in a thread                              |
| `deleteReplyAction`                    | Delete own reply                               |
| `voteThreadAction` / `voteReplyAction` | Up/downvote                                    |
| `markAcceptedAnswerAction`             | Mark a reply as the accepted answer            |

---

## Staff triage

Staff roles are defined by `STAFF_ROLES` in the config.

| Action                       | Purpose                           |
| ---------------------------- | --------------------------------- |
| `updateStatusAction`         | Move through the status workflow  |
| `assignDiscussionAction`     | Assign to a staff member          |
| `updatePriorityAction`       | Set priority                      |
| `togglePinAction`            | Pin to the top                    |
| `toggleLockAction`           | Lock against further replies      |
| `fetchAssignableStaffAction` | Staff eligible for assignment     |
| `fetchKanbanAction`          | Board grouped by `KANBAN_COLUMNS` |
| `fetchStaffStatsAction`      | Staff workload metrics            |

Replies from staff are created through a distinct path (`createStaffReply` in
the data layer) so staff responses can be badged and counted separately from
member replies.

---

## Reading and views

| Action                                 | Returns                             |
| -------------------------------------- | ----------------------------------- |
| `fetchDiscussionsAction`               | Filtered, sorted, paginated list    |
| `fetchDiscussionDetailAction`          | One thread with replies             |
| `fetchUserStatsAction`                 | A member's ticket stats             |
| `fetchFeatureRequestsAction`           | Feature-request view                |
| `fetchReleaseLogAction`                | Release log entries                 |
| `fetchFAQsAction` / `searchFAQsAction` | FAQ browse and search               |
| `fetchTopContributorsAction`           | Leaderboard of helpers              |
| `fetchUserBootcampsAction`             | Bootcamp context for course tickets |

The UI presents these as tabs driven by `HELPDESK_TABS` — one system, several
lenses over the same table.

---

## Access control

Every action authenticates with `requireActionSession()` — **23 call sites**, no
exceptions. That checks session, user existence, and
`account_status === 'active'`, but **not** role.

Role is checked inside each action against `STAFF_ROLES` from the config:

| Capability                              | Who                       |
| --------------------------------------- | ------------------------- |
| Create a ticket, reply, vote            | any active signed-in user |
| Edit / delete own ticket or reply       | the author                |
| Mark accepted answer                    | the thread author         |
| Status, assignment, priority, pin, lock | `STAFF_ROLES`             |
| Kanban and staff stats                  | `STAFF_ROLES`             |

Because authorization is per-action rather than per-module, a new staff-only
action must check `STAFF_ROLES` itself — adding it to this file grants nothing
automatically.

See [Roles & Access Control](../../06-admin/01-roles-and-access/).

## Validation and limits

- Every action authenticates with `requireActionSession()` from the shared
  [action guard](../../../../app/_lib/auth/action-guard.js).
- Plain fields are sanitized with `sanitizeText`, bodies with `sanitizeRichText`
  ([`utils/validation.js`](../../../../app/_lib/utils/validation.js)). Rich text is
  stored sanitized — never render it raw without the sanitizer having run.
  Limits come from the config, not from hard-coded values:

| Limit                | Value                                    |
| -------------------- | ---------------------------------------- |
| Title                | 10–200 characters                        |
| Body                 | 20–50,000 characters                     |
| Reply                | 10–20,000 characters                     |
| Attachment size      | 10 MB                                    |
| Attachments per post | 5                                        |
| Attachment types     | JPEG, PNG, GIF, WebP, PDF, TXT, MD, JSON |

Page size comes from `PAGINATION`. Read all of these from
`discussion-config.js` rather than duplicating the numbers.

---

## Data model

| Table                   | Holds                                                |
| ----------------------- | ---------------------------------------------------- |
| `discussion_categories` | Category definitions                                 |
| `discussion_threads`    | Tickets — type, status, priority, platform, assignee |
| `discussion_replies`    | Replies, including staff replies                     |
| `discussion_votes`      | Per-user votes on threads and replies                |

Unique view counting is handled by the
`20260604130000`-era migrations (`discussion_unique_views`), and
`resolved_by_role` records which role closed a ticket.

---

## Extending it

### Adding a type or status

1. Add the key to the relevant map in `discussion-config.js`, with label, short
   label, description, icon, and colour classes.
2. Write a migration updating the DB check constraint to accept it.
3. If it should appear on the board, add it to `KANBAN_COLUMNS`.
4. Confirm any tab in `HELPDESK_TABS` that should surface it.

---

## Related

| Document                                                               | Covers                         |
| ---------------------------------------------------------------------- | ------------------------------ |
| [Feature Catalog](../../README.md)                                     | All features and their modules |
| [Roles & Access Control](../../06-admin/01-roles-and-access/README.md) | Staff vs member permissions    |
| [Database Schema](../../../reference/database-schema.md)               | Discussion tables              |
