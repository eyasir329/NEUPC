# Daily Activity

A per-member, Todoist-style planner backed by Supabase, with **two-way sync** to
Google Calendar/Tasks and Todoist. This document is the canonical reference for
how the feature is wired — read it before changing the sync layer.

## Capabilities

| Capability                       | Implementation                                                                      |
| -------------------------------- | ----------------------------------------------------------------------------------- |
| Todos — CRUD                     | `/api/member/daily-activity/todos`                                                  |
| Projects (lists)                 | `/api/member/daily-activity/projects`                                               |
| Sections                         | `/api/member/daily-activity/sections`                                               |
| Labels                           | `/api/member/daily-activity/labels`                                                 |
| Personal calendar events         | `/api/member/daily-activity/personal-events`                                        |
| Read-only aggregated feed        | `/api/member/daily-activity/feed`                                                   |
| Upcoming contests                | `/api/member/daily-activity/contests`                                               |
| Google Calendar connect / status | `getGoogleCalendarStatusAction`, `disconnectGoogleCalendarAction`                   |
| Push to Google                   | `syncTodosToCalendarAction`                                                         |
| Pull from Google                 | `pullFromGoogleAction`, `pullGoogleCompletionsAction`                               |
| Google items                     | `google-item-actions.js` (7 actions)                                                |
| Todoist connect / status         | `getTodoistStatusAction`, `disconnectTodoistAction`                                 |
| Push / pull Todoist              | `pushTodosToTodoistAction`, `pullFromTodoistAction`, `pullTodoistCompletionsAction` |
| Unified completion pull          | `pullAllCompletionsAction`                                                          |

---

## Tabs

| Tab      | Component      | Purpose                                                            |
| -------- | -------------- | ------------------------------------------------------------------ |
| Insights | `InsightsView` | Productivity standing (Karma/XP), focus tasks, completion heatmap. |
| Tasks    | `TasksView`    | List / kanban of editable todos + the **Todoist** panel.           |
| Calendar | `CalendarView` | Month grid + weekly agenda + the **Google Calendar** panel.        |

`MemberDailyActivityClient` is the root client. It loads everything, owns the
combined task list, and renders the three tabs plus the create/detail panes.

## Data model

Everything a member owns lives in a handful of tables (all scoped by `user_id`):

| Table             | Holds                                                                                |
| ----------------- | ------------------------------------------------------------------------------------ |
| `todos`           | Editable tasks. **Completion is the single boolean `completed` (+ `completed_at`).** |
| `todo_lists`      | Projects / space categories (the UI's `projectId`).                                  |
| `todo_sections`   | Named sections inside a list.                                                        |
| `todo_labels`     | Reusable label catalog (name + hex colour).                                          |
| `personal_events` | The member's own calendar events (editable, two-way with Google).                    |

The `todos` row also carries per-integration mirror bookkeeping:

- Google: `gcal_event_id`, `gtask_id`, `gtask_subtask_ids`, `gcal_synced_at`
- Todoist: `todoist_task_id`, `todoist_subtask_ids`, `todoist_synced_at`

> **Deprecated:** the `todo_completions` table (per-occurrence completion) belongs
> to an older server-action implementation that has been removed. No code reads or
> writes it anymore — completion is single-source on `todos.completed`. The table
> is left in the DB but is dead; don't reintroduce reads of it.

### Recurring tasks

Recurrence lives on `todos.recurrence`; excluded dates on `todos.exclusions`;
per-occurrence subtask lists on `todos.occurrence_subtasks` (keyed by date).
Recurring todos have **no single done-state**, so they are never mirrored as
"completed" to Google/Todoist.

## The read-only feed

Alongside editable todos, the page shows a read-only activity feed assembled by
`getDailyActivityFeed()` in `app/_lib/services/data/member-todos.js`:

- Published events, internal + external contests
- Bootcamp sessions and weekly-task deadlines (scoped to enrolled bootcamps)
- The member's `personal_events`

Feed items are surfaced via `/api/member/daily-activity/feed` and are **never
editable** (except personal events, which round-trip through Google).

## Access control

Every route resolves the owner from the session and scopes the query to that
`user_id` — a member can only ever read or write their own todos, projects,
sections, labels, and events.

| Surface                            | Who                                                              |
| ---------------------------------- | ---------------------------------------------------------------- |
| All `/api/member/daily-activity/*` | the signed-in member, own data only                              |
| OAuth connect / callback           | the signed-in member                                             |
| Stored provider tokens             | `google_calendar_connections`, `todoist_connections`, per member |

Provider tokens are per-user secrets. Never log them, and never return them to
the client — the status actions return connection _state_, not credentials.

---

## Constraints and limits

| Constraint            | Detail                                                                                                                                |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Mirror failures       | Best-effort — a failed push never fails the CRUD response                                                                             |
| Last-write-wins guard | A remote change is skipped if the row's `updated_at` is newer than `*_synced_at` (+60s grace), so a fresh local edit is not clobbered |
| Recurring todos       | Have no single done-state and are never mirrored as "completed"                                                                       |
| Feed items            | Read-only by design; only `personal_events` round-trip                                                                                |
| Todoist subtasks      | Presence in the active-tasks response _is_ the completion signal                                                                      |
| Deprecated            | `todo_completions` is dead — do not reintroduce reads of it                                                                           |

---

## Sync architecture

There are three layers; keep them consistent.

### 1. Local CRUD — REST routes (`app/api/member/daily-activity/*`)

The live client talks **only** to these routes (`fetch`), never to the server
actions. On every create/update/delete the `todos` route best-effort mirrors the
change outward to any connected integration (`mirrorTodoToGoogle`,
`mirrorTodoToTodoist`). Mirror failures never fail the CRUD response.

### 2. Push (local → remote)

- **Automatic:** when a todo is saved and the member has auto-mirror enabled, the
  `todos` route pushes it to Google and/or Todoist.
- **Manual:** each panel's **Push** button (`syncTodosToCalendarAction`,
  `pushTodosToTodoistAction`) force-pushes the visible month's items, upserting by
  the stored mirror id so re-pushing never duplicates.

### 3. Pull (remote → local)

- **Automatic, on page load:** `MemberDailyActivityClient` runs
  `pullAllCompletionsAction()` **once** after the initial load. It reconciles
  completion/changes from **both** Google and Todoist (pull-only, no new imports),
  then refreshes the list. This is the only auto-pull — the panels do **not**
  pull on mount.
- **On demand:** the header **Sync** button runs the same
  `pullAllCompletionsAction()` with a toast.
- **Full import:** each panel's **Pull** button imports _new_ remote items too
  (`pullFromGoogleAction`, `pullFromTodoistAction`) — opt-in, because it can add
  many rows.

#### Last-write-wins guard

Both `pullGoogleCompletionsAction` and Todoist's `pullFromTodoist` skip applying a
remote change to a row whose `updated_at` is newer than its `*_synced_at` (plus a
60s grace). This keeps a fresh local edit from being clobbered by a slightly stale
remote read. **Google and Todoist now behave identically here.**

#### Todoist subtask completion

Todoist's active-tasks endpoint returns only non-completed tasks, so a mirrored
child's presence/absence is the completion source of truth. `mergeRemoteSubtasks`
in `todoist.js` applies this: present → open, missing → done, new remote child →
added. It preserves local-only (never-mirrored) subtasks.

## Connecting an integration (OAuth)

| Service | Connect route                               | Env vars                                                     |
| ------- | ------------------------------------------- | ------------------------------------------------------------ |
| Google  | `/api/integrations/google-calendar/connect` | `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `NEXTAUTH_URL`       |
| Todoist | `/api/integrations/todoist/connect`         | `TODOIST_CLIENT_ID`, `TODOIST_CLIENT_SECRET`, `NEXTAUTH_URL` |

Each flow sets a short-lived CSRF state cookie, redirects to the provider, and
returns to the Daily Activity page with `?gcal=…` / `?todoist=…`, which the panel
surfaces as a toast and then strips from the URL. Tokens are stored per member in
`google_calendar_connections` / `todoist_connections`.

## Extending it

1. New todo field → migration, then the `todos` route, then the mirror mappers
   in `google-calendar.js` / `todoist.js` if it should sync.
2. New feed source → `getDailyActivityFeed()` in
   [`data/member-todos.js`](../../../../app/_lib/services/data/member-todos.js);
   map it to the task-like shape the UI expects.
3. New provider → follow the connect/callback + push/pull/status shape, and add
   it to `pullAllCompletionsAction`.
4. Keep the three sync layers consistent — local CRUD, push, pull.

---

## File map

All paths are from the repo root.

```
app/account/member/daily-activity/
  page.js                       server entry (requireRole('member'))
  _components/
    MemberDailyActivityClient.js  root client; owns task list, auto-sync, Sync-all
    InsightsView / TasksView / CalendarView   the three tabs
    TaskDetailPane / GoogleItemPane           create/edit panes
    GoogleCalendarPanel / TodoistPanel        per-service connect + Push/Pull
    utils.js                                  shared helpers (dates, colours, karma)
app/api/member/daily-activity/*            REST CRUD + feed (what the client uses)
app/api/integrations/{google-calendar,todoist}/{connect,callback}   OAuth
app/_lib/actions/
  google-calendar-actions.js   Google status / push / pull
  todoist-actions.js           Todoist status / push / pull
  daily-activity-sync-actions.js  pullAllCompletionsAction — the unified façade
app/_lib/integrations/{google-calendar.js,todoist.js}   provider API clients
app/_lib/services/data/member-todos.js   read-only feed + Google status
```

---

## Related

| Document                                                                 | Covers              |
| ------------------------------------------------------------------------ | ------------------- |
| [Audience index](../README.md)                                           | Member features     |
| [Feature Catalog](../../README.md)                                       | All features        |
| [Problem Solving](../01-problem-solving/)                                | Contest feed source |
| [API Reference](../../../reference/api-routes.md#member--daily-activity) | Endpoint reference  |
