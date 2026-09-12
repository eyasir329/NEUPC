-- Add resolved_by_role column to discussion_threads
ALTER TABLE public.discussion_threads 
ADD COLUMN IF NOT EXISTS resolved_by_role VARCHAR;
