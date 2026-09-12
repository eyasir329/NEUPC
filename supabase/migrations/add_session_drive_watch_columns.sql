-- Migration: add Drive watch + Meet space columns to mentorship_sessions
-- Run this in the Supabase SQL editor.

ALTER TABLE mentorship_sessions
  ADD COLUMN IF NOT EXISTS meet_space_id          text,
  ADD COLUMN IF NOT EXISTS drive_channel_id       text,
  ADD COLUMN IF NOT EXISTS drive_resource_id      text,
  ADD COLUMN IF NOT EXISTS drive_channel_expiry   timestamptz,
  ADD COLUMN IF NOT EXISTS drive_watch_folder_id  text;
