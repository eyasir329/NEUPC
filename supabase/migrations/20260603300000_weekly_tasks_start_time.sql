-- Add explicit start_time to weekly_tasks so mentors can set when
-- a task becomes available, separate from the auto created_at timestamp.
-- NULL means "available immediately" — falls back to created_at in queries.
ALTER TABLE public.weekly_tasks
  ADD COLUMN IF NOT EXISTS start_time timestamptz DEFAULT NULL;
