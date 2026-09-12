-- Allow mentorship_sessions without a mentorship_id (e.g. bootcamp group sessions)
ALTER TABLE mentorship_sessions
  ALTER COLUMN mentorship_id DROP NOT NULL;
