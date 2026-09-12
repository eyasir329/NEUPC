-- Add Google Meet link, status, and scheduled_at to mentorship_sessions
ALTER TABLE mentorship_sessions
  ADD COLUMN IF NOT EXISTS meet_link text,
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'logged'
    CHECK (status IN ('scheduled', 'live', 'completed', 'logged', 'cancelled')),
  ADD COLUMN IF NOT EXISTS scheduled_at timestamptz,
  ADD COLUMN IF NOT EXISTS target_type text
    CHECK (target_type IN ('one-on-one', 'selected-group', 'all-bootcamp')),
  ADD COLUMN IF NOT EXISTS target_student_ids uuid[],
  ADD COLUMN IF NOT EXISTS bootcamp_id uuid REFERENCES bootcamps(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS description text;
