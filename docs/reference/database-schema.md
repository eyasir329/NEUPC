# Database Schema

Supabase Postgres. **110 tables, every one with row-level security enabled.**

Migrations in [`supabase/migrations/`](../../supabase/migrations/) are the
source of truth. Schema changes are made by adding a migration, never by editing
the database directly — see [Local Supabase](../archive/getting-started/local-supabase.md).

> Table names here are verified against the schema snapshot. Where an older
> name is in circulation, the note column says so.

---

## Identity & access

| Table                                                                                                 | Holds                                            |
| ----------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| `users`                                                                                               | Core account record                              |
| `user_roles`                                                                                          | Role assignments — a user may hold several       |
| `roles`                                                                                               | Role definitions                                 |
| `permissions`                                                                                         | Permission catalog                               |
| `role_permissions`                                                                                    | Role → permission mapping                        |
| `admin_profiles`                                                                                      | Admin-specific profile data                      |
| `advisor_profiles`                                                                                    | Advisor-specific profile data                    |
| `mentor_profiles`                                                                                     | Mentor-specific profile data                     |
| `member_profiles`                                                                                     | Member profile                                   |
| `member_projects`, `member_experience`, `member_research`, `member_publications`, `member_references` | Profile CV sections (migration `20260725120000`) |
| `member_statistics`                                                                                   | Per-member rollups                               |
| `member_progress`                                                                                     | Progress tracking                                |
| `join_requests`                                                                                       | Membership applications                          |
| `account_messages`                                                                                    | Account-status message thread                    |
| `activity_logs`                                                                                       | Audit trail                                      |

### `users` — key columns

| Column                                                    | Notes                                          |
| --------------------------------------------------------- | ---------------------------------------------- |
| `id`                                                      | uuid, primary key                              |
| `email`                                                   | Unique; the session identity                   |
| `full_name`, `phone`, `avatar_url`                        | Profile basics                                 |
| `account_status`                                          | **Gates all access** — guards require `active` |
| `status_reason`, `status_changed_at`, `status_changed_by` | Status-change audit                            |
| `suspension_expires_at`                                   | Timed suspension                               |
| `email_verified`, `phone_verified`                        | Verification state                             |
| `provider`                                                | Auth provider (`google`)                       |
| `is_online`, `last_seen`                                  | Presence heartbeat — **not** a security gate   |
| `extension_token`                                         | Browser-extension auth token                   |
| `last_login`, `created_at`, `updated_at`                  | Timestamps                                     |

`account_status` is the single most important column for access control: every
guard checks it, so a status change takes effect on the user's next request.

---

## Events

| Table                        | Holds                          |
| ---------------------------- | ------------------------------ |
| `events`                     | Event records                  |
| `event_registrations`        | Member registrations           |
| `event_registration_members` | Team members on a registration |
| `event_organizers`           | Organizer assignments          |
| `event_gallery`              | Photos attached to an event    |
| `certificates`               | Issued certificates            |
| `participation_records`      | Participation history          |

---

## Content

| Table                                      | Holds                        |
| ------------------------------------------ | ---------------------------- |
| `blog_posts`                               | Posts                        |
| `blog_comments`                            | Comments (moderated)         |
| `achievements`                             | Club achievements            |
| `member_achievements`                      | Member ↔ achievement links   |
| `journey_items`                            | Achievement journey timeline |
| `gallery_items`                            | Gallery photos               |
| `committee_positions`, `committee_members` | Committee structure          |
| `roadmaps`                                 | Learning-path roadmaps       |
| `notices`                                  | Announcements                |
| `notifications`                            | In-app notifications         |
| `contact_submissions`                      | Contact-form submissions     |
| `website_settings`                         | Site-wide key/value settings |

---

## Chat

| Table                | Holds                                        |
| -------------------- | -------------------------------------------- |
| `chat_conversations` | Conversations — `direct`, `support`, `group` |
| `chat_participants`  | Membership and read state                    |
| `chat_messages`      | Message bodies and attachments               |

> These are the real names. Earlier documentation referred to `conversations`,
> `messages`, `message_reads`, and `conversation_participants` — none exist.

See [Chat & Messaging](../features/00-shared/01-chat/README.md).

---

## Help Desk & discussions

| Table                         | Holds                                      |
| ----------------------------- | ------------------------------------------ |
| `discussion_threads`          | Tickets — type, status, priority, assignee |
| `discussion_replies`          | Replies                                    |
| `discussion_votes`            | Votes                                      |
| `discussion_categories`       | Categories                                 |
| `discussion_activity`         | Activity trail                             |
| `discussion_attachments`      | Attachments                                |
| `faq_categories`, `faq_items` | FAQ content                                |

Status, type, and priority values are constrained by DB check constraints that
mirror [`discussion-config.js`](../../app/_lib/config/discussion-config.js) —
change both together. See [Help Desk](../features/00-shared/02-discussions/README.md).

---

## Mentorship

| Table                 | Holds                            |
| --------------------- | -------------------------------- |
| `mentorships`         | Mentor ↔ mentee pairings         |
| `mentorship_sessions` | Sessions, Meet links, recordings |
| `advisor_notes`       | Advisor notes (private)          |
| `weekly_tasks`        | Assigned tasks                   |
| `task_submissions`    | Submissions with scores          |

---

## Bootcamps

| Table                           | Holds                          |
| ------------------------------- | ------------------------------ |
| `bootcamps`                     | Programs                       |
| `courses`, `modules`, `lessons` | Curriculum hierarchy           |
| `enrollments`                   | Member enrollment and access   |
| `bootcamp_mentors`              | Assigned mentors               |
| `bootcamp_help_requests`        | Help tickets                   |
| `exam_submissions`              | Exam attempts                  |
| `lesson_comments`               | Per-lesson discussion          |
| `user_progress`                 | Lesson progress and watch time |
| `learning_activity_daily`       | Daily learning activity        |
| `batch_history`                 | Batch lifecycle                |

Enums: `bootcamp_status`, `enrollment_status`, `video_source_type`.

See [Bootcamps](../features/03-member/02-bootcamps/README.md).

---

## Problem solving

| Table                                                 | Holds                                    |
| ----------------------------------------------------- | ---------------------------------------- |
| `platforms`                                           | Judge catalog                            |
| `user_handles`                                        | Per-platform handles and verification    |
| `problems`                                            | Normalized problems                      |
| `tags`, `problem_tags`                                | Topic tagging                            |
| `problem_analysis`, `problem_editorials`              | Analysis and editorials                  |
| `submissions`                                         | Ingested submissions                     |
| `user_solves`                                         | Distinct solves                          |
| `unsolved_attempts`                                   | Attempted, not solved                    |
| `solutions`, `solution_analysis`                      | Stored solutions and AI analysis         |
| `contests`, `contest_participants`, `contest_history` | Contest data                             |
| `external_contests`                                   | Upcoming contests (CLIST)                |
| `rating_history`                                      | Rating over time                         |
| `user_stats`, `user_platform_stats`, `user_tag_stats` | Rollups                                  |
| `user_language_stats`, `user_tier_stats`              | Language and tier breakdowns             |
| `user_daily_activity`                                 | Activity heatmap source                  |
| `user_goals`                                          | Personal goals                           |
| `leaderboard_cache`                                   | **Precomputed** rankings, rebuilt hourly |
| `sync_jobs`, `sync_checkpoints`                       | Sync bookkeeping                         |
| `languages`, `difficulty_tiers`                       | Reference data                           |
| `badge_definitions`, `user_badges`                    | Badges                                   |
| `api_cache`                                           | Cached external API responses            |

See [Problem Solving](../features/03-member/01-problem-solving/README.md).

---

## Daily Activity

| Table                         | Holds                                                |
| ----------------------------- | ---------------------------------------------------- |
| `todos`                       | Tasks — completion is the single `completed` boolean |
| `todo_lists`                  | Projects                                             |
| `todo_sections`               | Sections within a project                            |
| `todo_labels`                 | Label catalog                                        |
| `personal_events`             | Personal calendar events                             |
| `google_calendar_connections` | Per-user Google OAuth tokens                         |
| `feed_gcal_events`            | Cached calendar feed entries                         |
| `todo_completions`            | **Deprecated** — dead table, no code reads it        |

See [Daily Activity](../features/03-member/03-daily-activity/README.md).

---

## Resources

| Table                               | Holds            |
| ----------------------------------- | ---------------- |
| `resources`                         | Resource records |
| `resource_categories`               | Categories       |
| `resource_tags`, `resource_tag_map` | Tagging          |
| `resource_upvotes`                  | Upvotes          |
| `resource_bookmarks`                | Bookmarks        |
| `resource_completions`              | Completion state |
| `resource_comments`                 | Comments         |
| `resource_views`                    | View tracking    |

---

## Operations

| Table            | Holds                                          |
| ---------------- | ---------------------------------------------- |
| `budget_entries` | Income and expense entries with approval state |

Job-queue and replication-outbox tables are created by the
`20260703130000_create_jobs_queue` and `20260709220000_create_replication_outbox`
migrations. See [Async & Resilience](../archive/architecture/system-design/05-async-and-resilience.md).

---

## Row-level security

**Every one of the 110 tables has RLS enabled.** Policies generally follow:

| Pattern      | Rule                                     |
| ------------ | ---------------------------------------- |
| Owner-scoped | `user_id = auth.uid()`                   |
| Public read  | Published/active rows readable by anyone |
| Role-gated   | Writes restricted to staff roles         |
| Service-role | Full access for `supabaseAdmin`          |

### RLS is a backstop, not the only control

`supabaseAdmin` runs as service role and **bypasses RLS entirely** — and much of
the application uses it. Application-layer guards are therefore the primary
access control; RLS catches what slips through.

The `20260714120000_security_hardening_users_rls_definer_lockdown` migration
tightened `users` policies and locked down `SECURITY DEFINER` functions —
consult it before relaxing anything on `users`.

---

## Migration conventions

Files are named `YYYYMMDDHHMMSS_description.sql` and applied in order.

```bash
supabase migration new add_something   # create
supabase db reset                      # replay all against local
supabase db push                       # apply to remote
```

Rules:

- One logical change per migration.
- Never edit an applied migration — write a new one.
- Adding a status/type value means updating the check constraint **and** the
  matching config module.
- Add indexes for new foreign keys; see
  `20260703120000_add_missing_fk_indexes.sql` for precedent.

---

## Useful queries

```sql
-- Tables without RLS (should return zero rows)
SELECT tablename FROM pg_tables
WHERE schemaname = 'public' AND NOT rowsecurity;

-- Policies on a table
SELECT policyname, cmd, qual FROM pg_policies
WHERE schemaname = 'public' AND tablename = 'users';

-- Table sizes, largest first
SELECT relname, pg_size_pretty(pg_total_relation_size(relid)) AS size
FROM pg_catalog.pg_statio_user_tables ORDER BY pg_total_relation_size(relid) DESC LIMIT 20;

-- Foreign keys missing an index
SELECT c.conrelid::regclass AS table, a.attname AS column
FROM pg_constraint c
JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = ANY(c.conkey)
WHERE c.contype = 'f'
  AND NOT EXISTS (
    SELECT 1 FROM pg_index i
    WHERE i.indrelid = c.conrelid AND a.attnum = i.indkey[0]
  );
```

---

## Related

| Document                                                                     | Covers                           |
| ---------------------------------------------------------------------------- | -------------------------------- |
| [Data Service](../architecture/data-service.md)                              | How the app queries these tables |
| [Roles & Access Control](../features/06-admin/01-roles-and-access/README.md) | The access model above RLS       |
| [Local Supabase](../archive/getting-started/local-supabase.md)               | Running the stack locally        |
| [Data Tier](../archive/architecture/system-design/03-data-tier.md)           | Replica and scaling design       |
