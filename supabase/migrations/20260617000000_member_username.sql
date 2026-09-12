-- Add username column to member_profiles for public profile URLs (/user/:username)
ALTER TABLE public.member_profiles
  ADD COLUMN IF NOT EXISTS username TEXT;

-- Unique index so no two members share a username
CREATE UNIQUE INDEX IF NOT EXISTS idx_member_profiles_username_unique
  ON public.member_profiles (username)
  WHERE username IS NOT NULL;
