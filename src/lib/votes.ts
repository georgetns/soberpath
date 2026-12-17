import { supabase, isSupabaseEnabled } from './supabase'

/**
 * Vote-up pentru centrele de recuperare — un vot/persoană/centru,
 * fără vote-down, fără comentarii. Numărătoarea e publică.
 */
export interface CenterVotes {
  counts: Record<string, number>
  mine: Set<string>
}

export async function fetchVotes(userId: string | null): Promise<CenterVotes> {
  if (!isSupabaseEnabled || !supabase) return { counts: {}, mine: new Set() }
  const { data, error } = await supabase.from('center_votes').select('center_id, user_id')
  if (error) throw error
  const counts: Record<string, number> = {}
  const mine = new Set<string>()
  for (const r of (data ?? []) as { center_id: string; user_id: string }[]) {
    counts[r.center_id] = (counts[r.center_id] ?? 0) + 1
    if (userId && r.user_id === userId) mine.add(r.center_id)
  }
  return { counts, mine }
}

export async function voteCenter(centerId: string, userId: string): Promise<void> {
  if (!isSupabaseEnabled || !supabase) return
  const { error } = await supabase.from('center_votes').upsert({ center_id: centerId, user_id: userId })
  if (error && !String(error.message).includes('duplicate')) throw error
}

export async function unvoteCenter(centerId: string, userId: string): Promise<void> {
  if (!isSupabaseEnabled || !supabase) return
  await supabase.from('center_votes').delete().match({ center_id: centerId, user_id: userId })
}
