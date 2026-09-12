-- Blogs gain team-wide authorship, mirroring member_achievements: a post
-- keeps its primary author_id, but additional members can be linked as
-- co-authors and shown on public blog cards / detail pages.
create table "public"."member_blogs" (
  "id" uuid not null default gen_random_uuid(),
  "blog_id" uuid not null,
  "user_id" uuid not null,
  "role" text,
  "created_at" timestamp with time zone default now()
);

alter table "public"."member_blogs" enable row level security;

CREATE UNIQUE INDEX member_blogs_pkey ON public.member_blogs USING btree (id);
CREATE UNIQUE INDEX member_blogs_blog_id_user_id_key ON public.member_blogs USING btree (blog_id, user_id);

alter table "public"."member_blogs" add constraint "member_blogs_pkey" PRIMARY KEY using index "member_blogs_pkey";
alter table "public"."member_blogs" add constraint "member_blogs_blog_id_user_id_key" UNIQUE using index "member_blogs_blog_id_user_id_key";

alter table "public"."member_blogs" add constraint "member_blogs_blog_id_fkey" FOREIGN KEY (blog_id) REFERENCES public.blog_posts(id) ON DELETE CASCADE not valid;
alter table "public"."member_blogs" validate constraint "member_blogs_blog_id_fkey";

alter table "public"."member_blogs" add constraint "member_blogs_user_id_fkey" FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE not valid;
alter table "public"."member_blogs" validate constraint "member_blogs_user_id_fkey";

grant delete on table "public"."member_blogs" to "anon";
grant insert on table "public"."member_blogs" to "anon";
grant references on table "public"."member_blogs" to "anon";
grant select on table "public"."member_blogs" to "anon";
grant trigger on table "public"."member_blogs" to "anon";
grant truncate on table "public"."member_blogs" to "anon";
grant update on table "public"."member_blogs" to "anon";

grant delete on table "public"."member_blogs" to "authenticated";
grant insert on table "public"."member_blogs" to "authenticated";
grant references on table "public"."member_blogs" to "authenticated";
grant select on table "public"."member_blogs" to "authenticated";
grant trigger on table "public"."member_blogs" to "authenticated";
grant truncate on table "public"."member_blogs" to "authenticated";
grant update on table "public"."member_blogs" to "authenticated";

grant delete on table "public"."member_blogs" to "service_role";
grant insert on table "public"."member_blogs" to "service_role";
grant references on table "public"."member_blogs" to "service_role";
grant select on table "public"."member_blogs" to "service_role";
grant trigger on table "public"."member_blogs" to "service_role";
grant truncate on table "public"."member_blogs" to "service_role";
grant update on table "public"."member_blogs" to "service_role";

-- Co-authors are displayed on public blog cards/detail pages, so anon
-- clients need SELECT access (RLS otherwise returns empty rows).
create policy "Public read member_blogs"
  on "public"."member_blogs"
  as permissive
  for select
  to public
  using (true);
