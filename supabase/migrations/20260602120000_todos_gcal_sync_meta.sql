-- Two-way Google Tasks sync metadata for NEUPC to-dos.
--
-- gcal_synced_at  – when this todo's completion state was last reconciled with
--                   Google (push or pull). Used as a last-write-wins guard so a
--                   pull from Google doesn't clobber a newer local change.
-- gtask_subtask_ids – map of { neupcSubtaskId: googleTaskId } for the child
--                   Google Tasks created from this todo's subtasks, so re-sync
--                   updates/removes the same child tasks instead of duplicating.
alter table public.todos
  add column if not exists gcal_synced_at timestamp with time zone;

alter table public.todos
  add column if not exists gtask_subtask_ids jsonb not null default '{}'::jsonb;
