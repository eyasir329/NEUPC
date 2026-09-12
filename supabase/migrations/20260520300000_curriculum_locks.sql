-- Add is_locked to modules and lessons
-- By default all content is unlocked (false).
-- If a module is locked, all its lessons are effectively locked regardless of lesson-level setting.

ALTER TABLE modules ADD COLUMN IF NOT EXISTS is_locked boolean NOT NULL DEFAULT false;
ALTER TABLE lessons ADD COLUMN IF NOT EXISTS is_locked boolean NOT NULL DEFAULT false;
