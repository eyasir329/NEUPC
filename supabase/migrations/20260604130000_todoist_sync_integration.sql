-- Create the todoist_connections table to store per-user oauth credentials.
CREATE TABLE IF NOT EXISTS public.todoist_connections (
  user_id uuid PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
  access_token text NOT NULL,
  todoist_user_name text,
  todoist_user_email text,
  sync_enabled boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.todoist_connections ENABLE ROW LEVEL SECURITY;

-- Grant permissions to service role
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.todoist_connections TO service_role;

-- Add Todoist integration fields to todos
ALTER TABLE public.todos
  ADD COLUMN IF NOT EXISTS todoist_task_id text,
  ADD COLUMN IF NOT EXISTS todoist_synced_at timestamp with time zone,
  ADD COLUMN IF NOT EXISTS todoist_subtask_ids jsonb NOT NULL DEFAULT '{}'::jsonb;
