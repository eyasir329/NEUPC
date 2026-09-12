-- Add practice_problems column to lessons table
ALTER TABLE public.lessons
  ADD COLUMN IF NOT EXISTS practice_problems jsonb DEFAULT '[]'::jsonb;

-- Add solved_problems column to user_progress table
ALTER TABLE public.user_progress
  ADD COLUMN IF NOT EXISTS solved_problems jsonb DEFAULT '[]'::jsonb;
