-- Store Google Drive share link for session recordings
ALTER TABLE mentorship_sessions
  ADD COLUMN IF NOT EXISTS recording_url text;
