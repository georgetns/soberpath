import { supabase, isSupabaseEnabled } from './supabase'
import type { JournalEntry } from './types'

/**
 * Journal ↔ Supabase sync.
 * - setJournalSyncUser(userId): armed when the user signs in, cleared on sign-out.
 * - syncJournal(local): pull server rows, merge by id (newest createdAt wins),
 *   push the merged set (upsert) → server always ends up with everything.
 * - Without a user or Supabase config, every call is a harmless no-op:
 *   the journal keeps working purely locally.
 */
let currentUserId: string | null = null

export function setJournalSyncUser(id: string | null): void {
  currentUserId = id
}

function toRow(e: JournalEntry) {
  return {
    id: e.id,
    user_id: currentUserId,
    date: e.date,
    type: e.type,
    mood: e.mood,
    text: e.text,
    created_at: new Date(e.createdAt).toISOString(),
  }
}

function fromRow(r: Record<string, unknown>): JournalEntry {
  return {
    id: r['id'] as string,
    date: r['date'] as string,
    type: (r['type'] as JournalEntry['type']) ?? 'free',
    mood: (r['mood'] as string) ?? '🙂',
    text: r['text'] as string,
    createdAt: new Date(r['created_at'] as string).getTime(),
  }
}

function ready(): supabase is NonNullable<typeof supabase> {
  return isSupabaseEnabled && supabase !== null && currentUserId !== null
}

export async function syncJournal(local: JournalEntry[]): Promise<JournalEntry[] | null> {
  if (!ready()) return null
  const { data, error } = await supabase!
    .from('journal_entries')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) return null

  const byId = new Map<string, JournalEntry>()
  for (const r of (data ?? []) as Record<string, unknown>[]) {
    const e = fromRow(r)
    byId.set(e.id, e)
  }
  // local wins when it's newer than the server copy (offline edits)
  for (const e of local) {
    const r = byId.get(e.id)
    if (!r || e.createdAt > r.createdAt) byId.set(e.id, e)
  }
  const merged = [...byId.values()].sort((a, b) => b.createdAt - a.createdAt)
  await pushJournal(merged)
  return merged
}

export async function pushJournal(entries: JournalEntry[]): Promise<void> {
  if (!ready() || entries.length === 0) return
  await supabase!.from('journal_entries').upsert(entries.map(toRow))
}

export async function deleteJournalRemote(id: string): Promise<void> {
  if (!ready()) return
  await supabase!.from('journal_entries').delete().eq('id', id)
}
