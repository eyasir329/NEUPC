-- Allow authenticated users to read all weekly tasks
CREATE POLICY "authenticated_read_weekly_tasks"
  ON public.weekly_tasks
  FOR SELECT
  TO authenticated
  USING (true);
