-- ============================================================
-- 008_bug_reports.sql
-- „Raportează o problemă" — utilizatorii trimit buguri/sugestii.
-– Doar INSERT pentru toți (și anonimi). Citirea se face din panoul
-- Supabase (service role ocolește RLS) — raporturile nu sunt vizibile
-- între utilizatori.
-- ============================================================

create table if not exists public.bug_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete set null,
  email text,                                   -- opțional, ca să putem răspunde
  description text not null check (char_length(description) between 3 and 2000),
  user_agent text,
  created_at timestamptz not null default now()
);
alter table public.bug_reports enable row level security;

drop policy if exists "anyone can report" on public.bug_reports;
create policy "anyone can report" on public.bug_reports
  for insert with check (true);
