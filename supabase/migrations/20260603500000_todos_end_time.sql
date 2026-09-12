-- Add end_time to todos so the calendar can persist the end of a timed block.
-- Stored as text (HH:MM) matching the existing due_time format.
ALTER TABLE public.todos
  ADD COLUMN IF NOT EXISTS end_time text;
