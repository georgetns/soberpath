import { useCallback, useEffect, useState } from 'react'
import { useI18n } from '../../i18n'
import { useAuth } from '../../lib/auth'
import { supabase } from '../../lib/supabase'
import {
  listMyCircles, createCircle, joinByCode, leaveCircle,
  approveMember, removeMember, deletePost,
  listMembers, listPosts, postToCircle, reactToPost,
  type Circle, type CirclePost, type CircleMember,
} from '../../lib/circles'

export default function Circles({ onNavigate }: { onNavigate: (s: 'profile') => void }) {
  const { t, lang } = useI18n()
  const auth = useAuth()
  const user = auth.user

  const [circles, setCircles] = useState<Circle[]>([])
  const [openCircle, setOpenCircle] = useState<Circle | null>(null)
  const [posts, setPosts] = useState<CirclePost[]>([])
  const [members, setMembers] = useState<CircleMember[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  // create / join modals
  const [createOpen, setCreateOpen] = useState(false)
  const [joinOpen, setJoinOpen] = useState(false)
  const [newName, setNewName] = useState('')
  const [joinCode, setJoinCode] = useState('')

  const [draft, setDraft] = useState('')

  const flash = (msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast(null), 2200)
  }

  const refresh = useCallback(async () => {
    if (!user) return
    setLoading(true)
    try {
      const list = await listMyCircles(user.id)
      setCircles(list)
      setError(null)

      // restore the circle the user was reading before a refresh
      const savedId = sessionStorage.getItem('aa-open-circle')
      if (savedId) {
        const c = list.find((x) => x.id === savedId)
        if (c) {
          await open(c)
          return
        }
        sessionStorage.removeItem('aa-open-circle')
      }
    } catch {
      setError(t('circ.errorLoad'))
    }
    setLoading(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, t])

  useEffect(() => {
    if (user) void refresh()
  }, [user, refresh])

  const open = async (c: Circle) => {
    if (!user) return
    setOpenCircle(c)
    try {
      sessionStorage.setItem('aa-open-circle', c.id)
    } catch {
      /* ignore */
    }
    setLoading(true)
    try {
      const [p, m] = await Promise.all([listPosts(c.id, user.id), listMembers(c.id)])
      setPosts(p)
      setMembers(m)
      setError(null)
    } catch {
      setError(t('circ.errorLoad'))
    }
    setLoading(false)
  }

  // live updates: posts, reactions and members appear without refresh
  useEffect(() => {
    if (!openCircle || !supabase || !user) return
    const sb = supabase
    const reloadPosts = async () => {
      try {
        setPosts(await listPosts(openCircle.id, user.id))
      } catch {
        /* transient */
      }
    }
    const reloadMembers = async () => {
      try {
        setMembers(await listMembers(openCircle.id))
      } catch {
        /* transient */
      }
    }
    const channel = sb
      .channel(`circle-${openCircle.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'circle_posts', filter: `circle_id=eq.${openCircle.id}` },
        () => void reloadPosts(),
      )
      .on('postgres_changes', { event: '*', schema: 'public', table: 'circle_reactions' }, () => void reloadPosts())
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'circle_members', filter: `circle_id=eq.${openCircle.id}` },
        () => {
          void reloadMembers()
          void reloadPosts()
        },
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'circle_members', filter: `user_id=eq.${user.id}` },
        async () => {
          // my own membership changed (e.g. owner approved me) → refresh role + unlock, no refresh needed
          const { data: mem } = await sb
            .from('circle_members')
            .select('role')
            .match({ circle_id: openCircle.id, user_id: user.id })
            .maybeSingle()
          if (mem?.role) {
            setOpenCircle((c) => (c && c.id === openCircle.id ? { ...c, my_role: mem.role as Circle['my_role'] } : c))
          }
          await reloadPosts()
          await reloadMembers()
        },
      )
      .subscribe()
    // safety net: converge deletions/edge cases within seconds even if a realtime event is missed
    const poll = window.setInterval(() => void reloadPosts(), 10000)
    return () => {
      window.clearInterval(poll)
      void sb.removeChannel(channel)
    }
  }, [openCircle, user])

  const doCreate = async () => {
    if (!newName.trim()) return
    setLoading(true)
    try {
      const c = await createCircle(newName)
      setCreateOpen(false)
      setNewName('')
      await refresh()
      await open(c)
      flash(t('circ.created'))
    } catch {
      setError(t('circ.errorSave'))
    }
    setLoading(false)
  }

  const doJoin = async () => {
    if (joinCode.trim().length < 4) return
    setLoading(true)
    try {
      const c = await joinByCode(joinCode)
      setJoinOpen(false)
      setJoinCode('')
      await refresh()
      await open(c)
      flash(c.my_role === 'pending' ? t('circ.pendingToast') : t('circ.joined'))
    } catch (e) {
      setError(String(e).includes('invalid_code') ? t('circ.invalidCode') : t('circ.errorSave'))
    }
    setLoading(false)
  }

  const doLeave = async () => {
    if (!openCircle) return
    if (openCircle.my_role === 'owner') {
      flash(t('circ.ownerCannotLeave'))
      return
    }
    if (!window.confirm(t('circ.leaveConfirm'))) return
    await leaveCircle(openCircle.id)
    sessionStorage.removeItem('aa-open-circle')
    setOpenCircle(null)
    setPosts([])
    setMembers([])
    await refresh()
  }

  const doApprove = async (m: CircleMember) => {
    if (!openCircle) return
    await approveMember(openCircle.id, m.user_id)
    setMembers(await listMembers(openCircle.id))
    flash(t('circ.approved'))
  }

  const doRemove = async (m: CircleMember) => {
    if (!openCircle) return
    if (!window.confirm(t('circ.removeConfirm'))) return
    await removeMember(openCircle.id, m.user_id)
    setMembers(await listMembers(openCircle.id))
    flash(t('circ.removedToast'))
  }

  const doPost = async () => {
    if (!openCircle || !draft.trim() || !user) return
    await postToCircle(openCircle.id, draft)
    setDraft('')
    setPosts(await listPosts(openCircle.id, user.id))
  }

  const doReact = async (p: CirclePost) => {
    if (!user || !openCircle) return
    await reactToPost(p.id, user.id, !!p.reacted)
    setPosts(await listPosts(openCircle.id, user.id))
  }

  const doDeletePost = async (p: CirclePost) => {
    if (!openCircle || !user) return
    if (!window.confirm(t('circ.deletePostConfirm'))) return
    await deletePost(p.id)
    setPosts(await listPosts(openCircle.id, user.id))
    flash(t('circ.deletedToast'))
  }

  // ---------- gate: needs account ----------
  if (!auth.enabled || !user) {
    return (
      <div className="screen">
        <h2 className="screen-title">{t('circ.title')}</h2>
        <div className="card">
          <div className="card-title">🔒 {t('circ.title')}</div>
          <p className="ob-body">{t('circ.explain')}</p>
          <div className="notice">{t('circ.needsAccount')}</div>
          <button className="btn primary full" onClick={() => onNavigate('profile')}>
            {t('circ.goProfile')}
          </button>
        </div>
      </div>
    )
  }

  // ---------- circle detail ----------
  if (openCircle) {
    const isOwner = openCircle.my_role === 'owner'
    const isPending = openCircle.my_role === 'pending'
    return (
      <div className="screen">
        <div className="row-between">
          <button className="btn ghost" onClick={() => { sessionStorage.removeItem('aa-open-circle'); setOpenCircle(null); setPosts([]); setMembers([]) }}>
            ←
          </button>
          <button className="link danger" onClick={() => void doLeave()}>
            {t('circ.leave')}
          </button>
        </div>

        <div className="card">
          <div className="card-title">{openCircle.name}</div>
          {openCircle.my_role === 'pending' && <div className="notice">⏳ {t('circ.pendingNotice')}</div>}
          {openCircle.my_role !== 'pending' && (
            <>
              <div className="row-between">
                <span className="dim small">
                  {t('circ.code')}: <strong>{openCircle.invite_code}</strong>
                </span>
                <button
                  className="link"
                  onClick={() => {
                    void navigator.clipboard.writeText(openCircle.invite_code)
                    flash(t('circ.copied'))
                  }}
                >
                  📋 {t('circ.copy')}
                </button>
              </div>
              <p className="dim small">{t('circ.codeHint')}</p>
            </>
          )}
          <div className="member-row">
            {members.map((m) => (
              <span key={m.user_id} className={`member-chip ${m.role === 'owner' ? 'owner' : ''}`}>
                {m.nickname}
                {m.role === 'pending' && <span className="tag pending">⏳ {t('circ.pending')}</span>}
                {m.role === 'owner' && <span className="tag">{t('circ.owner')}</span>}
                {isOwner && m.role === 'pending' && (
                  <>
                    <button className="link" onClick={() => void doApprove(m)} title={t('circ.approve')}>
                      ✓
                    </button>
                    <button className="link danger" onClick={() => void doRemove(m)} title={t('circ.reject')}>
                      ✕
                    </button>
                  </>
                )}
                {isOwner && m.role === 'member' && m.user_id !== user.id && (
                  <button className="link danger" onClick={() => void doRemove(m)} title={t('circ.remove')}>
                    ✕
                  </button>
                )}
              </span>
            ))}
          </div>
        </div>

        <div className="composer card">
          <textarea
            className="composer-input"
            rows={3}
            maxLength={500}
            placeholder={t('circ.postPlaceholder')}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
          <div className="row-between">
            <span className="dim small">{draft.length}/500</span>
            <button className="btn primary" disabled={!draft.trim() || loading || isPending} onClick={() => void doPost()}>
              {t('circ.post')}
            </button>
          </div>
        </div>

        {error && <div className="notice">⚠️ {error}</div>}
        {loading && <div className="dim small">…</div>}

        {posts.length === 0 ? (
          <div className="empty">{t('circ.emptyFeed')}</div>
        ) : (
          <div className="feed">
            {posts.map((p) => (
              <div key={p.id} className="post card">
                <div className="post-head">
                  <span className="avatar">{(p.author_nickname ?? 'A').slice(0, 2).toUpperCase()}</span>
                  <span className="post-author">{p.author_nickname}</span>
                  {openCircle.my_role === 'owner' && (
                    <button className="link danger" onClick={() => void doDeletePost(p)} title={t('circ.deletePost')}>
                      🗑️
                    </button>
                  )}
                  <span className="dim small">
                    {new Date(p.created_at).toLocaleString(lang === 'ro' ? 'ro-RO' : 'en-GB', {
                      day: 'numeric',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
                <p className="post-text">{p.body}</p>
                <button className={`react-btn ${p.reacted ? 'reacted' : ''}`} onClick={() => void doReact(p)}>
                  👏 {p.reaction_count} · {t('circ.reaction')}
                </button>
              </div>
            ))}
          </div>
        )}

        {toast && <div className="toast">{toast}</div>}
      </div>
    )
  }

  // ---------- list ----------
  return (
    <div className="screen">
      <h2 className="screen-title">{t('circ.title')}</h2>
      <p className="ob-body">{t('circ.explain')}</p>

      <div className="action-row">
        <button className="btn primary grow" onClick={() => setCreateOpen(true)}>
          {t('circ.create')}
        </button>
        <button className="btn ghost grow" onClick={() => setJoinOpen(true)}>
          {t('circ.join')}
        </button>
      </div>

      {error && <div className="notice">⚠️ {error}</div>}

      {circles.length === 0 ? (
        <div className="empty">{t('circ.empty')}</div>
      ) : (
        <div className="meeting-list">
          {circles.map((c) => (
            <button key={c.id} className="meeting card circle-card" onClick={() => void open(c)}>
              <div className="meeting-info">
                <div className="meeting-name">{c.name}</div>
                <div className="dim small">
                  {c.member_count} {t('circ.members')} ·{' '}
                  {c.my_role === 'owner' ? t('circ.owner') : c.my_role === 'pending' ? `⏳ ${t('circ.pending')}` : t('circ.member')}
                </div>
              </div>
              <span className="dim">›</span>
            </button>
          ))}
        </div>
      )}

      {loading && <div className="dim small">…</div>}

      {createOpen && (
        <div className="modal-overlay" onClick={() => setCreateOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>{t('circ.create')}</h3>
            <p className="ob-body">{t('circ.createHint')}</p>
            <input
              className="input"
              placeholder={t('circ.name')}
              maxLength={40}
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
            <div className="modal-actions">
              <button className="btn ghost" onClick={() => setCreateOpen(false)}>
                {t('misc.cancel')}
              </button>
              <button className="btn primary" disabled={!newName.trim() || loading} onClick={() => void doCreate()}>
                {t('circ.create')}
              </button>
            </div>
          </div>
        </div>
      )}

      {joinOpen && (
        <div className="modal-overlay" onClick={() => setJoinOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>{t('circ.join')}</h3>
            <p className="ob-body">{t('circ.joinHint')}</p>
            <input
              className="input"
              placeholder={t('circ.code')}
              maxLength={6}
              style={{ textTransform: 'uppercase', letterSpacing: '0.2em', textAlign: 'center' }}
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            />
            <div className="modal-actions">
              <button className="btn ghost" onClick={() => setJoinOpen(false)}>
                {t('misc.cancel')}
              </button>
              <button className="btn primary" disabled={joinCode.trim().length < 4 || loading} onClick={() => void doJoin()}>
                {t('circ.join')}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}
