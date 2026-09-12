-- Remove any user_daily_activity rows with invalid/epoch dates (before 2005)
DELETE FROM public.user_daily_activity
WHERE activity_date < '2005-01-01';

-- Remove any user_solves / user_problem_solves rows where first_solved_at is pre-2005
-- (set to NULL rather than delete, since the solve itself may be valid)
UPDATE public.user_solves
SET first_solved_at = NULL
WHERE first_solved_at IS NOT NULL
  AND first_solved_at < '2005-01-01T00:00:00.000Z';

UPDATE public.user_problem_solves
SET first_solved_at = NULL
WHERE first_solved_at IS NOT NULL
  AND first_solved_at < '2005-01-01T00:00:00.000Z';

-- Remove submissions with epoch dates from the submissions table
UPDATE public.submissions
SET submitted_at = NULL
WHERE submitted_at IS NOT NULL
  AND submitted_at < '2005-01-01T00:00:00.000Z';

UPDATE public.problem_submissions
SET submitted_at = NULL
WHERE submitted_at IS NOT NULL
  AND submitted_at < '2005-01-01T00:00:00.000Z';
