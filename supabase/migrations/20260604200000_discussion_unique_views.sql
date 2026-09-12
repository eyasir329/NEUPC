-- Create discussion_unique_views table to track unique user visits per discussion thread
CREATE TABLE IF NOT EXISTS public.discussion_unique_views (
    thread_id UUID NOT NULL REFERENCES public.discussion_threads(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    PRIMARY KEY (thread_id, user_id)
);

-- Enable Row-Level Security
ALTER TABLE public.discussion_unique_views ENABLE ROW LEVEL SECURITY;

-- Add RLS Policies
DROP POLICY IF EXISTS "Allow public select on discussion_unique_views" ON public.discussion_unique_views;
CREATE POLICY "Allow public select on discussion_unique_views" ON public.discussion_unique_views
    FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Allow authenticated users to insert their own views" ON public.discussion_unique_views;
CREATE POLICY "Allow authenticated users to insert their own views" ON public.discussion_unique_views
    FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
