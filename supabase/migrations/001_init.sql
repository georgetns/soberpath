-- ============================================================
-- 001_init.sql — Alcoholycs Anonymous, schema inițială
-- Re-rulabil: poate fi executat de mai multe ori fără erori.
-- ============================================================

-- ---------- profiles ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  nickname text not null default 'Anonim',
  plan text not null default 'free',           -- 'free' | 'trial' | 'member'
  trial_until date,                            -- free trial expiry (payments later)
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

-- ---------- journal (synced, owner-only) ----------
create table if not exists public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  date date not null,
  type text not null default 'free',           -- gratitude | intent | evening | free
  mood text,
  text text not null,
  created_at timestamptz not null default now()
);
alter table public.journal_entries enable row level security;
drop policy if exists "own journal" on public.journal_entries;
create policy "own journal" on public.journal_entries
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create index if not exists journal_entries_user_date_idx on public.journal_entries (user_id, date desc);

-- ---------- private circles ----------
create table if not exists public.circles (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  invite_code text not null unique,            -- 6 chars, e.g. "7X2K9P"
  owner_id uuid not null references auth.users on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.circles enable row level security;

-- circle_members must exist before the "members read circle" policy below
create table if not exists public.circle_members (
  circle_id uuid not null references public.circles on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  role text not null default 'member',         -- owner | member
  joined_at timestamptz not null default now(),
  primary key (circle_id, user_id)
);
alter table public.circle_members enable row level security;
drop policy if exists "members read membership" on public.circle_members;
create policy "members read membership" on public.circle_members
  for select using (
    auth.uid() = user_id
    or exists (select 1 from public.circle_members m2
               where m2.circle_id = circle_id and m2.user_id = auth.uid())
  );
drop policy if exists "anyone can join by code" on public.circle_members;
create policy "anyone can join by code" on public.circle_members
  for insert with check (auth.uid() = user_id);
drop policy if exists "owner removes member" on public.circle_members;
create policy "owner removes member" on public.circle_members
  for delete using (
    auth.uid() = user_id
    or exists (select 1 from public.circles c
               where c.id = circle_id and c.owner_id = auth.uid())
  );

-- circles policies (safe now: circle_members exists)
drop policy if exists "owner creates circle" on public.circles;
create policy "owner creates circle" on public.circles
  for insert with check (auth.uid() = owner_id);
drop policy if exists "members read circle" on public.circles;
create policy "members read circle" on public.circles
  for select using (
    exists (select 1 from public.circle_members m
            where m.circle_id = id and m.user_id = auth.uid())
  );
drop policy if exists "owner updates circle" on public.circles;
create policy "owner updates circle" on public.circles
  for update using (auth.uid() = owner_id);
drop policy if exists "owner deletes circle" on public.circles;
create policy "owner deletes circle" on public.circles
  for delete using (auth.uid() = owner_id);

create table if not exists public.circle_posts (
  id uuid primary key default gen_random_uuid(),
  circle_id uuid not null references public.circles on delete cascade,
  author_id uuid not null references auth.users on delete cascade,
  body text not null check (char_length(body) <= 500),
  created_at timestamptz not null default now()
);
alter table public.circle_posts enable row level security;
drop policy if exists "members read posts" on public.circle_posts;
create policy "members read posts" on public.circle_posts
  for select using (
    exists (select 1 from public.circle_members m
            where m.circle_id = circle_id and m.user_id = auth.uid())
  );
drop policy if exists "members write posts" on public.circle_posts;
create policy "members write posts" on public.circle_posts
  for insert with check (
    auth.uid() = author_id
    and exists (select 1 from public.circle_members m
                where m.circle_id = circle_id and m.user_id = auth.uid())
  );
drop policy if exists "author deletes own post" on public.circle_posts;
create policy "author deletes own post" on public.circle_posts
  for delete using (auth.uid() = author_id);
create index if not exists circle_posts_circle_time_idx on public.circle_posts (circle_id, created_at desc);

create table if not exists public.circle_reactions (
  post_id uuid not null references public.circle_posts on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  kind text not null default 'solidarity',
  primary key (post_id, user_id)
);
alter table public.circle_reactions enable row level security;
drop policy if exists "members react" on public.circle_reactions;
create policy "members react" on public.circle_reactions
  for all using (
    exists (select 1 from public.circle_posts p
            join public.circle_members m on m.circle_id = p.circle_id
            where p.id = post_id and m.user_id = auth.uid())
  ) with check (auth.uid() = user_id);

-- ---------- profile policies that depend on circle tables ----------
-- (created last: they reference circle_members)
drop policy if exists "circle members read nicknames" on public.profiles;
create policy "circle members read nicknames" on public.profiles
  for select using (
    exists (
      select 1
      from public.circle_members mine
      join public.circle_members theirs on theirs.circle_id = mine.circle_id
      where mine.user_id = auth.uid() and theirs.user_id = profiles.id
    )
  );

-- ---------- helpers ----------
-- join a circle by invite code (validates the code server-side)
create or replace function public.join_circle(p_code text)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_circle uuid;
begin
  select id into v_circle from public.circles where upper(invite_code) = upper(p_code);
  if v_circle is null then
    raise exception 'invalid_code';
  end if;
  insert into public.circle_members (circle_id, user_id)
  values (v_circle, auth.uid())
  on conflict (circle_id, user_id) do nothing;
  return v_circle;
end; $$;

-- ---------- trigger: profil nou la înregistrare ----------
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, nickname)
  values (new.id, coalesce(new.raw_user_meta_data->>'nickname', new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', 'Anonim'))
  on conflict (id) do nothing;
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
