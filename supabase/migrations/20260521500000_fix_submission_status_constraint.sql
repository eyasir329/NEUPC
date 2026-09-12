-- Expand task_submissions status to include all statuses used by the review flow
ALTER TABLE public.task_submissions
  DROP CONSTRAINT IF EXISTS task_submissions_status_check;

ALTER TABLE public.task_submissions
  ADD CONSTRAINT task_submissions_status_check
    CHECK (status = ANY (ARRAY[
      'pending',
      'completed',
      'late',
      'missed',
      'accepted',
      'redo action required',
      'bonus deserved'
    ]));

-- Fix task_type constraint to include 'Research'
ALTER TABLE public.weekly_tasks
  DROP CONSTRAINT IF EXISTS weekly_tasks_task_type_check;

ALTER TABLE public.weekly_tasks
  ADD CONSTRAINT weekly_tasks_task_type_check
    CHECK (task_type = ANY (ARRAY[
      'Exercise',
      'Reading',
      'Quiz',
      'Project',
      'Research',
      'Other'
    ]));
