-- ============================================================
-- 004_enable_realtime.sql
-- Activează Supabase Realtime pentru tabelele de cercuri —
-- mesajele/reacțiile apar live, fără refresh.
-- ============================================================

do $$
begin
  alter publication supabase_realtime add table public.circle_posts;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.circle_reactions;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.circle_members;
exception when duplicate_object then null;
end $$;
