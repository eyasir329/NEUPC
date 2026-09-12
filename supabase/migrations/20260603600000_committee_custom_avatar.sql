-- Add custom_avatar_url to committee_members for custom profile pictures.
ALTER TABLE public.committee_members
  ADD COLUMN IF NOT EXISTS custom_avatar_url text;
