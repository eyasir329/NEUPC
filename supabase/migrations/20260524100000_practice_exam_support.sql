-- 1. Add columns to lessons table
ALTER TABLE public.lessons
  ADD COLUMN IF NOT EXISTS type text DEFAULT 'lesson' CHECK (type IN ('lesson', 'practice', 'exam')),
  ADD COLUMN IF NOT EXISTS exam_type text CHECK (exam_type IN ('mcq', 'cq', 'hybrid')),
  ADD COLUMN IF NOT EXISTS exam_questions jsonb DEFAULT '[]'::jsonb;

-- 2. Create exam_submissions table
CREATE TABLE IF NOT EXISTS public.exam_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id uuid NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  bootcamp_id uuid NOT NULL REFERENCES public.bootcamps(id) ON DELETE CASCADE,
  submitted_answers jsonb, -- MCQ selected options or CQ answers
  score numeric(5,2), -- auto-calculated for MCQ, graded for CQ
  status text NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'pending_review', 'reviewed')),
  mentor_feedback text,
  graded_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
  graded_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Unique constraint so a user submits an exam at most once
ALTER TABLE public.exam_submissions
  DROP CONSTRAINT IF EXISTS exam_submissions_lesson_id_user_id_key,
  ADD CONSTRAINT exam_submissions_lesson_id_user_id_key UNIQUE (lesson_id, user_id);

-- Enable RLS
ALTER TABLE public.exam_submissions ENABLE ROW LEVEL SECURITY;

-- 3. Add RLS policies for exam_submissions
DO $$ BEGIN
  CREATE POLICY "exam_submissions_select_owner"
    ON public.exam_submissions
    FOR SELECT
    TO authenticated
    USING (user_id = auth.uid());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "exam_submissions_insert_owner"
    ON public.exam_submissions
    FOR INSERT
    TO authenticated
    WITH CHECK (user_id = auth.uid());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "exam_submissions_update_owner"
    ON public.exam_submissions
    FOR UPDATE
    TO authenticated
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
