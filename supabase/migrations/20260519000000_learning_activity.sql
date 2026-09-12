-- Learning activity tracking
-- 1. Daily per-(user, bootcamp) rollup of watch-time and module completions.
-- 2. Adds total_watch_time on user_progress so per-lesson totals are monotonic
--    (the client now sends deltas instead of overwriting an absolute value).

-- ─── user_progress: make watch_time delta-safe ───────────────────────────────
-- watch_time is now treated as cumulative seconds for a lesson; the
-- updateWatchTimeDelta server action adds to it rather than overwriting.
-- No schema change needed for that semantic, but we add a sanity check:
alter table "public"."user_progress"
  add constraint user_progress_watch_time_nonneg
  check (watch_time >= 0) not valid;

-- ─── learning_activity_daily ─────────────────────────────────────────────────
create table if not exists "public"."learning_activity_daily" (
  "id" uuid not null default gen_random_uuid() primary key,
  "user_id" uuid not null references "public"."users"(id) on delete cascade,
  "bootcamp_id" uuid not null references "public"."bootcamps"(id) on delete cascade,
  "activity_date" date not null default (now() at time zone 'utc')::date,
  "watch_time" integer not null default 0,
  "completed_module_ids" uuid[] not null default '{}',
  "completed_lesson_ids" uuid[] not null default '{}',
  "created_at" timestamp with time zone not null default now(),
  "updated_at" timestamp with time zone not null default now(),
  constraint learning_activity_daily_unique unique (user_id, bootcamp_id, activity_date),
  constraint learning_activity_watch_time_nonneg check (watch_time >= 0)
);

alter table "public"."learning_activity_daily" enable row level security;

create index if not exists idx_learning_activity_user
  on "public"."learning_activity_daily" (user_id, activity_date desc);
create index if not exists idx_learning_activity_bootcamp
  on "public"."learning_activity_daily" (bootcamp_id, activity_date desc);
create index if not exists idx_learning_activity_user_bootcamp
  on "public"."learning_activity_daily" (user_id, bootcamp_id, activity_date desc);
