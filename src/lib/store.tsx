import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type { AppState, ChatMessage, CravingLog, Lang, Post, Profile } from './types'
import { kvGet, kvSet, kvClear } from './db'
import { getBackend, randomId } from './backend'
import { SEED_FEED } from '../data/seedFeed'
import { detectLang } from '../i18n'

const STATE_KEY = 'app-state-v1'

const EMPTY_STATE: AppState = { profile: null, posts: [], chat: [], cravings: [] }

interface StoreValue {
  state: AppState
  ready: boolean
  backendKind: 'local' | 'remote'
  createProfile: (p: { nickname: string; sobrietyStart: string | null; dailySpend: number; currency: Profile['currency']; lang: Lang }) => void
  updateProfile: (patch: Partial<Profile>) => void
  setLang: (l: Lang) => void
  relapse: (isoDate: string) => void
  addPost: (text: string) => void
  reactToPost: (id: string) => void
  sendChat: (text: string) => void
  logCraving: () => void
  exportData: () => void
  resetAll: () => Promise<void>
}

const StoreContext = createContext<StoreValue | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(EMPTY_STATE)
  const [ready, setReady] = useState(false)
  const saveTimer = useRef<number | undefined>(undefined)
  const backend = useMemo(() => getBackend(), [])

  // Load persisted state once.
  useEffect(() => {
    let alive = true
    ;(async () => {
      const saved = await kvGet<AppState>(STATE_KEY)
      if (!alive) return
      if (saved) {
        setState(saved)
      } else {
        // first launch: seed demo feed & chat so the app never feels dead
        const lang = detectLang()
        setState({
          ...EMPTY_STATE,
          posts: SEED_FEED,
          chat: [
            {
              id: 'seed-chat-1',
              authorId: 'seed',
              authorNickname: 'Grupul de duminică',
              text:
                lang === 'ro'
                  ? 'Bun venit în Salon. Regula: aici nu se dă sfaturi medicale, se dă sprijin. Cum a fost ziua ta?'
                  : 'Welcome to the Salon. Rule: no medical advice here, only support. How was your day?',
              createdAt: Date.now() - 1000 * 60 * 90,
              seed: true,
            },
            {
              id: 'seed-chat-2',
              authorId: 'seed',
              authorNickname: 'Ana_Pitesti',
              text: lang === 'ro' ? 'Ziua 12. Mai grea seara, dar am apăsat SOS și am trecut. 👏' : 'Day 12. Evening was rough, but I hit SOS and got through. 👏',
              createdAt: Date.now() - 1000 * 60 * 45,
              seed: true,
            },
          ],
        })
      }
      setReady(true)
    })()
    return () => {
      alive = false
    }
  }, [])

  // Debounced persistence — every state change is saved to IndexedDB.
  useEffect(() => {
    if (!ready) return
    window.clearTimeout(saveTimer.current)
    saveTimer.current = window.setTimeout(() => {
      void kvSet(STATE_KEY, state)
    }, 250)
  }, [state, ready])

  const createProfile = useCallback<StoreValue['createProfile']>((p) => {
    setState((s) => ({
      ...s,
      profile: {
        id: randomId(),
        nickname: p.nickname,
        lang: p.lang,
        sobrietyStart: p.sobrietyStart,
        bestStreakDays: 0,
        dailySpend: p.dailySpend,
        currency: p.currency,
        createdAt: Date.now(),
      },
    }))
  }, [])

  const updateProfile = useCallback<StoreValue['updateProfile']>((patch) => {
    setState((s) => (s.profile ? { ...s, profile: { ...s.profile, ...patch } } : s))
  }, [])

  const setLang = useCallback<StoreValue['setLang']>((lang) => {
    setState((s) => (s.profile ? { ...s, profile: { ...s.profile, lang } } : s))
  }, [])

  const relapse = useCallback<StoreValue['relapse']>((isoDate) => {
    setState((s) => {
      if (!s.profile) return s
      return { ...s, profile: { ...s.profile, sobrietyStart: isoDate } }
    })
  }, [])

  const addPost = useCallback<StoreValue['addPost']>((text) => {
    setState((s) => {
      if (!s.profile || !text.trim()) return s
      const post: Post = {
        id: randomId(),
        authorId: s.profile.id,
        authorNickname: s.profile.nickname,
        text: text.trim(),
        createdAt: Date.now(),
        reactions: 0,
      }
      return { ...s, posts: [post, ...s.posts] }
    })
  }, [])

  const reactToPost = useCallback<StoreValue['reactToPost']>((id) => {
    setState((s) => ({
      ...s,
      posts: s.posts.map((p) =>
        p.id === id && !p.seed
          ? { ...p, reacted: !p.reacted, reactions: p.reactions + (p.reacted ? -1 : 1) }
          : p,
      ),
    }))
  }, [])

  const sendChat = useCallback<StoreValue['sendChat']>((text) => {
    setState((s) => {
      if (!s.profile || !text.trim()) return s
      const msg: ChatMessage = {
        id: randomId(),
        authorId: s.profile.id,
        authorNickname: s.profile.nickname,
        text: text.trim(),
        createdAt: Date.now(),
      }
      return { ...s, chat: [...s.chat, msg] }
    })
  }, [])

  const logCraving = useCallback<StoreValue['logCraving']>(() => {
    const entry: CravingLog = { id: randomId(), at: Date.now() }
    setState((s) => ({ ...s, cravings: [...s.cravings, entry] }))
  }, [])

  const exportData = useCallback<StoreValue['exportData']>(() => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'alcoholycs-export.json'
    a.click()
    URL.revokeObjectURL(url)
  }, [state])

  const resetAll = useCallback<StoreValue['resetAll']>(async () => {
    await kvClear()
    setState({ ...EMPTY_STATE, posts: SEED_FEED, chat: [] })
  }, [])

  const value = useMemo<StoreValue>(
    () => ({
      state,
      ready,
      backendKind: backend.kind,
      createProfile,
      updateProfile,
      setLang,
      relapse,
      addPost,
      reactToPost,
      sendChat,
      logCraving,
      exportData,
      resetAll,
    }),
    [
      state,
      ready,
      backend,
      createProfile,
      updateProfile,
      setLang,
      relapse,
      addPost,
      reactToPost,
      sendChat,
      logCraving,
      exportData,
      resetAll,
    ],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore(): StoreValue {
  const v = useContext(StoreContext)
  if (!v) throw new Error('useStore outside provider')
  return v
}
