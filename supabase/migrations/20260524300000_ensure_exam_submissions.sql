-- Safe migration: ensure exam_submissions table and all required columns exist
-- This migration is idempotent and can be run multiple times safely.

-- 1. Add lesson type/exam columns if not present
ALTER TABLE public.lessons
  ADD COLUMN IF NOT EXISTS type text DEFAULT 'lesson',
  ADD COLUMN IF NOT EXISTS exam_type text,
  ADD COLUMN IF NOT EXISTS exam_questions jsonb DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS random_question_count integer;

-- Safely add the check constraint on lessons.type only if it doesn't exist
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.check_constraints
    WHERE constraint_name = 'lessons_type_check'
  ) THEN
    ALTER TABLE public.lessons
      ADD CONSTRAINT lessons_type_check CHECK (type IN ('lesson', 'practice', 'exam'));
  END IF;
END $$;

-- 2. Create exam_submissions table if it doesn't already exist
CREATE TABLE IF NOT EXISTS public.exam_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id uuid NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  bootcamp_id uuid REFERENCES public.bootcamps(id) ON DELETE CASCADE,
  submitted_answers jsonb,
  score numeric(5,2),
  status text NOT NULL DEFAULT 'submitted',
  mentor_feedback text,
  graded_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
  graded_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 3. Add bootcamp_id column if the table existed without it
ALTER TABLE public.exam_submissions
  ADD COLUMN IF NOT EXISTS bootcamp_id uuid REFERENCES public.bootcamps(id) ON DELETE CASCADE;

-- 4. Add attempts_history column if missing
ALTER TABLE public.exam_submissions
  ADD COLUMN IF NOT EXISTS attempts_history jsonb DEFAULT '[]'::jsonb;

-- 5. Add status check constraint safely
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.check_constraints
    WHERE constraint_name = 'exam_submissions_status_check'
  ) THEN
    ALTER TABLE public.exam_submissions
      ADD CONSTRAINT exam_submissions_status_check
      CHECK (status IN ('submitted', 'pending_review', 'reviewed'));
  END IF;
END $$;

-- 6. Unique constraint so a user submits an exam at most once
ALTER TABLE public.exam_submissions
  DROP CONSTRAINT IF EXISTS exam_submissions_lesson_id_user_id_key;
ALTER TABLE public.exam_submissions
  ADD CONSTRAINT exam_submissions_lesson_id_user_id_key UNIQUE (lesson_id, user_id);

-- 7. Index for fast mentor lookups
CREATE INDEX IF NOT EXISTS idx_exam_submissions_bootcamp_id ON public.exam_submissions(bootcamp_id);
CREATE INDEX IF NOT EXISTS idx_exam_submissions_lesson_id ON public.exam_submissions(lesson_id);
CREATE INDEX IF NOT EXISTS idx_exam_submissions_user_id ON public.exam_submissions(user_id);

-- 8. Enable RLS
ALTER TABLE public.exam_submissions ENABLE ROW LEVEL SECURITY;

-- 9. RLS policies (idempotent)
DO $$ BEGIN
  CREATE POLICY "exam_submissions_select_owner"
    ON public.exam_submissions FOR SELECT TO authenticated
    USING (user_id = auth.uid());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "exam_submissions_insert_owner"
    ON public.exam_submissions FOR INSERT TO authenticated
    WITH CHECK (user_id = auth.uid());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "exam_submissions_update_owner"
    ON public.exam_submissions FOR UPDATE TO authenticated
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 10. Backfill bootcamp_id for any existing rows where it is NULL
UPDATE public.exam_submissions es
SET bootcamp_id = c.bootcamp_id
FROM public.lessons l
JOIN public.modules m ON m.id = l.module_id
JOIN public.courses c ON c.id = m.course_id
WHERE es.lesson_id = l.id
  AND es.bootcamp_id IS NULL;
