CREATE TABLE IF NOT EXISTS public.bootcamp_mentors (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  bootcamp_id uuid NOT NULL REFERENCES public.bootcamps(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  assigned_at timestamptz DEFAULT now(),
  UNIQUE(bootcamp_id, user_id)
);
