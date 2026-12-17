-- ============================================================
-- 007_center_votes.sql
-- Vote up pentru centrele de recuperare — un vot pe utilizator pe centru.
-- Fără vote-down, fără comentarii. Numărul de voturi e public.
-- ============================================================

create table if not exists public.center_votes (
  center_id text not null,                     -- id-ul centrului din lista statică
  user_id uuid not null references auth.users on delete cascade,
  created_at timestamptz not null default now(),
  primary key (center_id, user_id)
);
alter table public.center_votes enable row level security;

drop policy if exists "votes are public" on public.center_votes;
create policy "votes are public" on public.center_votes
  for select using (true);

drop policy if exists "own vote insert" on public.center_votes;
create policy "own vote insert" on public.center_votes
  for insert with check (auth.uid() = user_id);

drop policy if exists "own vote delete" on public.center_votes;
create policy "own vote delete" on public.center_votes
  for delete using (auth.uid() = user_id);
