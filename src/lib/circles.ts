import { supabase, isSupabaseEnabled } from './supabase'

/**
 * Private circles — small closed groups for people who know each other.
 * Built directly on Supabase (see supabase/schema.sql): RLS makes every circle
 * invisible to non-members; joining happens through a 6-character invite code
 * validated server-side by the join_circle() function.
 *
 * Every function here is a no-op guard when Supabase isn't configured yet.
 */

export interface Circle {
  id: string
  name: string
  invite_code: string
  owner_id: string
  created_at: string
  member_count?: number
  my_role?: 'owner' | 'member' | 'pending'
}

export interface CirclePost {
  id: string
  circle_id: string
  author_id: string
  body: string
  created_at: string
  author_nickname?: string
  reaction_count?: number
  reacted?: boolean
}

export interface CircleMember {
  user_id: string
  role: string
  nickname: string
}

const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789' // no I/L/0/1/O lookalikes

function requireSupabase() {
  if (!supabase || !isSupabaseEnabled) throw new Error('supabase_not_configured')
  return supabase
}

export function generateInviteCode(): string {
  let code = ''
  for (let i = 0; i < 6; i++) {
    code += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)]
  }
  return code
}

export async function listMyCircles(userId: string): Promise<Circle[]> {
  const sb = requireSupabase()
  const { data: memberships, error: e1 } = await sb
    .from('circle_members')
    .select('circle_id, role')
    .eq('user_id', userId)
  if (e1) throw e1
  const ids = (memberships ?? []).map((m) => m.circle_id)
  if (ids.length === 0) return []
  const { data: circles, error: e2 } = await sb
    .from('circles')
    .select('*, circle_members(role)')
    .in('id', ids)
  if (e2) throw e2
  const roleById = new Map((memberships ?? []).map((m) => [m.circle_id, m.role]))
  return (circles ?? []).map((c: Record<string, unknown>) => {
    const roles = (c['circle_members'] as { role: string }[] | null) ?? []
    return {
      ...c,
      member_count: roles.filter((r) => r.role !== 'pending').length,
      my_role: roleById.get(c['id'] as string) as 'owner' | 'member' | 'pending',
    }
  }) as Circle[]
}

export async function createCircle(name: string): Promise<Circle> {
  const sb = requireSupabase()
  const { data: u } = await sb.auth.getUser()
  if (!u.user) throw new Error('not_signed_in')

  // We generate the id locally: the insert's RETURNING would be blocked by the
  // "members read circle" policy (creator isn't a member yet at that instant).
  const id = crypto.randomUUID()

  // unique invite_code — retry on collision (rare, 30^12 space)
  let inserted = false
  for (let attempt = 0; attempt < 3 && !inserted; attempt++) {
    const invite_code = generateInviteCode()
    const { error } = await sb
      .from('circles')
      .insert({ id, name: name.trim(), invite_code, owner_id: u.user.id })
    if (!error) inserted = true
    else if (!String(error.message).includes('duplicate')) throw error
  }
  if (!inserted) throw new Error('invite_code_collision')

  // the creator joins as owner — after this, the circle becomes readable
  const { error: e2 } = await sb
    .from('circle_members')
    .insert({ circle_id: id, user_id: u.user.id, role: 'owner' })
  if (e2) throw e2

  const { data: c, error: e3 } = await sb.from('circles').select('*').eq('id', id).single()
  if (e3) throw e3
  return { ...(c as Circle), member_count: 1, my_role: 'owner' }
}

export async function joinByCode(code: string): Promise<Circle> {
  const sb = requireSupabase()
  const { data: circleId, error: e1 } = await sb.rpc('join_circle', { p_code: code.trim() })
  if (e1) {
    if (String(e1.message).includes('invalid_code')) throw new Error('invalid_code')
    throw e1
  }
  const { data: u } = await sb.auth.getUser()
  if (!u.user) throw new Error('not_signed_in')
  const { data, error: e2 } = await sb.from('circles').select('*').eq('id', circleId).single()
  if (e2) throw e2
  // pending members see the circle name but not through the member view — fetch own role directly
  const { data: mem } = await sb
    .from('circle_members')
    .select('role')
    .match({ circle_id: circleId, user_id: u.user.id })
    .maybeSingle()
  return { ...(data as Circle), my_role: (mem?.role as Circle['my_role']) ?? 'pending' }
}

export async function leaveCircle(circleId: string): Promise<void> {
  const sb = requireSupabase()
  const { data: u } = await sb.auth.getUser()
  if (!u.user) throw new Error('not_signed_in')
  const { error } = await sb.from('circle_members').delete().match({ circle_id: circleId, user_id: u.user.id })
  if (error) throw error
}

/** Owner approves a pending member. */
export async function approveMember(circleId: string, userId: string): Promise<void> {
  const sb = requireSupabase()
  const { error } = await sb
    .from('circle_members')
    .update({ role: 'member' })
    .match({ circle_id: circleId, user_id: userId })
  if (error) throw error
}

/** Owner removes (kicks) a member, or rejects a pending request. */
export async function removeMember(circleId: string, userId: string): Promise<void> {
  const sb = requireSupabase()
  const { error } = await sb.from('circle_members').delete().match({ circle_id: circleId, user_id: userId })
  if (error) throw error
}

/** Owner moderates: delete any post in their circle. */
export async function deletePost(postId: string): Promise<void> {
  const sb = requireSupabase()
  const { error } = await sb.from('circle_posts').delete().eq('id', postId)
  if (error) throw error
}

export async function listMembers(circleId: string): Promise<CircleMember[]> {
  const sb = requireSupabase()
  const { data, error } = await sb
    .from('circle_members')
    .select('user_id, role, profiles(nickname)')
    .eq('circle_id', circleId)
  if (error) throw error
  return (data ?? []).map((m: Record<string, unknown>) => ({
    user_id: m['user_id'] as string,
    role: m['role'] as string,
    nickname: (m['profiles'] as { nickname: string } | null)?.nickname ?? 'Anonim',
  }))
}

export async function listPosts(circleId: string, userId: string): Promise<CirclePost[]> {
  const sb = requireSupabase()
  const { data, error } = await sb
    .from('circle_posts')
    .select('id, circle_id, author_id, body, created_at, profiles(nickname), circle_reactions(user_id)')
    .eq('circle_id', circleId)
    .order('created_at', { ascending: false })
    .limit(100)
  if (error) throw error
  return (data ?? []).map((p: Record<string, unknown>) => {
    const reactions = (p['circle_reactions'] as { user_id: string }[] | null) ?? []
    return {
      id: p['id'] as string,
      circle_id: p['circle_id'] as string,
      author_id: p['author_id'] as string,
      body: p['body'] as string,
      created_at: p['created_at'] as string,
      author_nickname: (p['profiles'] as { nickname: string } | null)?.nickname ?? 'Anonim',
      reaction_count: reactions.length,
      reacted: reactions.some((r) => r.user_id === userId),
    }
  }) as CirclePost[]
}

export async function postToCircle(circleId: string, body: string): Promise<void> {
  const sb = requireSupabase()
  const { data: u } = await sb.auth.getUser()
  if (!u.user) throw new Error('not_signed_in')
  const { error } = await sb.from('circle_posts').insert({ circle_id: circleId, author_id: u.user.id, body })
  if (error) throw error
}

export async function reactToPost(postId: string, userId: string, reacted: boolean): Promise<void> {
  const sb = requireSupabase()
  if (reacted) {
    await sb.from('circle_reactions').delete().match({ post_id: postId, user_id: userId })
  } else {
    const { error } = await sb.from('circle_reactions').insert({ post_id: postId, user_id: userId })
    if (error && !String(error.message).includes('duplicate')) throw error
  }
}
