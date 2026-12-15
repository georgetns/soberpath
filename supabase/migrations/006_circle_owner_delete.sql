-- ============================================================
-- 006_circle_owner_delete.sql
-- Creatorul cercului poate șterge orice mesaj (moderare).
-- ============================================================

drop policy if exists "owner deletes any post" on public.circle_posts;
create policy "owner deletes any post" on public.circle_posts
  for delete using (
    exists (
      select 1 from public.circles c
      where c.id = circle_id and c.owner_id = auth.uid()
    )
  );
