-- Add offline-venue support to mentorship sessions.
-- When `location` is non-null, the session is in-person and no Google Meet link is created.

ALTER TABLE mentorship_sessions
  ADD COLUMN IF NOT EXISTS location TEXT;
