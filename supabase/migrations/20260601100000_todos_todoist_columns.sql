-- Add columns needed by the Todoist-style Daily Activity UI.
-- All use IF NOT EXISTS so the migration is idempotent and safe to re-run.

-- Full description text (the existing `notes` column is kept for backward compat)
ALTER TABLE public.todos
  ADD COLUMN IF NOT EXISTS description text;

-- Labels stored as a JSON array of strings directly on the task row
ALTER TABLE public.todos
  ADD COLUMN IF NOT EXISTS labels jsonb NOT NULL DEFAULT '[]'::jsonb;

-- Whether the task is completed (replaces per-occurrence completion for simple tasks)
ALTER TABLE public.todos
  ADD COLUMN IF NOT EXISTS completed boolean NOT NULL DEFAULT false;

-- Timestamp of completion
ALTER TABLE public.todos
  ADD COLUMN IF NOT EXISTS completed_at timestamp with time zone;
