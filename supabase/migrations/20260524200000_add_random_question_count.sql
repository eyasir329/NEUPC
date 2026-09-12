-- Add random_question_count column to lessons table to specify the number of randomly selected questions
ALTER TABLE public.lessons
  ADD COLUMN IF NOT EXISTS random_question_count int DEFAULT 0;
