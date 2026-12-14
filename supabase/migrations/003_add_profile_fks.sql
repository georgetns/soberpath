-- ============================================================
-- 003_add_profile_fks.sql
-- PostgREST embeddings (`circle_posts → profiles(nickname)`) need
-- foreign keys pointing AT public.profiles. They pointed at auth.users,
-- so PostgREST couldn't resolve the relationship → queries failed.
-- ============================================================

alter table public.circle_members
  drop constraint if exists circle_members_profile_fk;
alter table public.circle_members
  add constraint circle_members_profile_fk
  foreign key (user_id) references public.profiles (id)
  on delete cascade;

alter table public.circle_posts
  drop constraint if exists circle_posts_profile_fk;
alter table public.circle_posts
  add constraint circle_posts_profile_fk
  foreign key (author_id) references public.profiles (id)
  on delete cascade;
