-- ============================================================
-- 005_pending_members.sql
-- Join by code now creates a 'pending' membership. The circle owner
-- approves (role → 'member') or removes members. Pending users can see
-- the circle's name and their own status, but NOT posts/members.
-- ============================================================

-- helper: full membership (pending excluded)
create or replace function public.is_circle_member(p_circle uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.circle_members
    where circle_id = p_circle and user_id = auth.uid() and role <> 'pending'
  )
$$;

-- helper: I am waiting for approval in this circle
create or replace function public.is_circle_pending(p_circle uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.circle_members
    where circle_id = p_circle and user_id = auth.uid() and role = 'pending'
  )
$$;

-- join by code → pending (owner approves later)
alter table public.circle_members alter column role set default 'pending';

-- pending users may read their own membership row and the circle's name
drop policy if exists "members read membership" on public.circle_members;
create policy "members read membership" on public.circle_members
  for select using (
    auth.uid() = user_id or public.is_circle_member(circle_id)
  );

drop policy if exists "members read circle" on public.circles;
create policy "members read circle" on public.circles
  for select using (
    public.is_circle_member(id) or public.is_circle_pending(id)
  );

-- owner approves: role pending → member
drop policy if exists "owner manages roles" on public.circle_members;
create policy "owner manages roles" on public.circle_members
  for update using (
    exists (
      select 1 from public.circles c
      where c.id = circle_id and c.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.circles c
      where c.id = circle_id and c.owner_id = auth.uid()
    )
  );
