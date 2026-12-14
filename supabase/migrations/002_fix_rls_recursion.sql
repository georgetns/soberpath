-- ============================================================
-- 002_fix_rls_recursion.sql
-- Repară recursiunea infinită din politicile RLS care se refereau
-- la circle_members din politicele aceluiași tabel.
-- Soluția: o funcție SECURITY DEFINER care verifică apartenența
-- și ocoli RLS-ul tabelului (mecanismul standard Postgres/Supabase).
-- ============================================================

-- funcția de apartenență (rulează cu drepturi elevate, dar citește doar membership)
create or replace function public.is_circle_member(p_circle uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.circle_members
    where circle_id = p_circle and user_id = auth.uid()
  )
$$;

-- ---------- circle_members ----------
drop policy if exists "members read membership" on public.circle_members;
create policy "members read membership" on public.circle_members
  for select using (public.is_circle_member(circle_id));

-- ---------- circles ----------
drop policy if exists "members read circle" on public.circles;
create policy "members read circle" on public.circles
  for select using (public.is_circle_member(id));

-- ---------- circle_posts ----------
drop policy if exists "members read posts" on public.circle_posts;
create policy "members read posts" on public.circle_posts
  for select using (public.is_circle_member(circle_id));

drop policy if exists "members write posts" on public.circle_posts;
create policy "members write posts" on public.circle_posts
  for insert with check (
    auth.uid() = author_id and public.is_circle_member(circle_id)
  );

-- ---------- circle_reactions ----------
drop policy if exists "members react" on public.circle_reactions;
create policy "members react" on public.circle_reactions
  for all using (
    exists (
      select 1 from public.circle_posts p
      where p.id = post_id and public.is_circle_member(p.circle_id)
    )
  ) with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.circle_posts p
      where p.id = post_id and public.is_circle_member(p.circle_id)
    )
  );

-- ---------- profiles (nicknames între membrii aceluiași cerc) ----------
drop policy if exists "circle members read nicknames" on public.profiles;
create policy "circle members read nicknames" on public.profiles
  for select using (
    exists (
      select 1 from public.circle_members theirs
      where theirs.user_id = profiles.id
        and public.is_circle_member(theirs.circle_id)
    )
  );
