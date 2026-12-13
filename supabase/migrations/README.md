# Supabase migrations — cum le folosim

Schema bazei de date e împartă în fișiere numerotate, aplicate **în ordine**:

```
supabase/migrations/
  001_init.sql      — schema de bază (profiluri, jurnal, cercuri, RLS)
```

## Reguli

1. **Orice modificare de bază de date = un fișier nou** (`002_add_x.sql`, `003_...sql`).
   Nu modifica niciodată un fișier deja aplicat pe producție.
2. Migrarea se aplică în SQL Editor din Supabase: copiezi conținutul → Run.
3. Coloanele noi se adaugă **nullable sau cu DEFAULT** — așa codul vechi continuă
   să funcționeze până îl actualizezi (migrare non-distructivă).
4. Păstrează un fișier de migrare identic cu ce ai rulat pe producție — dacă unzi
   un proiect Supabase nou (test), aplici fișierele în ordine și ajungi la același schema.

## Exemplu de migrare sigură

```sql
-- 002_add_avatar.sql
alter table public.profiles add column if not exists avatar_url text;
```
