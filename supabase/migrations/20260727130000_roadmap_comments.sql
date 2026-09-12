-- Roadmap comments — mirrors the blog_comments table exactly.
-- Threaded one level deep via parent_id; is_approved defaults to true so
-- comments are visible immediately (same moderation posture as blogs).

CREATE TABLE IF NOT EXISTS public.roadmap_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  roadmap_id uuid NOT NULL REFERENCES public.roadmaps(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  parent_id uuid REFERENCES public.roadmap_comments(id) ON DELETE CASCADE,
  content text NOT NULL,
  is_approved boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_roadmap_comments_roadmap_id
  ON public.roadmap_comments USING btree (roadmap_id);
CREATE INDEX IF NOT EXISTS idx_roadmap_comments_parent_id
  ON public.roadmap_comments USING btree (parent_id);
CREATE INDEX IF NOT EXISTS idx_roadmap_comments_user_id
  ON public.roadmap_comments USING btree (user_id);

-- RLS enabled with no policies: denies the anon/authenticated roles outright.
-- All reads and writes go through the service-role client in
-- roadmap-comment-actions.js, which enforces ownership. Same posture as
-- blog_comments.
ALTER TABLE public.roadmap_comments ENABLE ROW LEVEL SECURITY;
