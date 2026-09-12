-- Maps NEUPC feed item ids (contest-*, event-*, session-*, task-*) to their
-- mirrored Google Calendar event id. Used as the primary upsert key for
-- pushFeedItem so repeated syncs never create duplicates.
CREATE TABLE IF NOT EXISTS public.feed_gcal_events (
  user_id     uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  feed_id     text NOT NULL,
  gcal_event_id text NOT NULL,
  calendar_id text NOT NULL DEFAULT 'primary',
  synced_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, feed_id)
);
ALTER TABLE public.feed_gcal_events ENABLE ROW LEVEL SECURITY;
-- Service role (supabaseAdmin) bypasses RLS.
