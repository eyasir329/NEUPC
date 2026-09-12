ALTER TABLE public.weekly_tasks
  ADD COLUMN IF NOT EXISTS task_type text NOT NULL DEFAULT 'Exercise'
    CHECK (task_type IN ('Exercise', 'Reading', 'Quiz', 'Project', 'Other')),
  ADD COLUMN IF NOT EXISTS points smallint NOT NULL DEFAULT 10;
