-- Linked members are displayed on the public /achievements page,
-- so anon clients need SELECT access (RLS previously returned empty rows).
create policy "Public read member_achievements"
  on "public"."member_achievements"
  as permissive
  for select
  to public
  using (true);
