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
import type { AppState, CheckIn, CravingLog, JournalEntry, Lang, Profile } from './types'
import { kvGet, kvSet, kvClear } from './db'
import { getBackend, randomId } from './backend'
import { pushJournal, deleteJournalRemote } from './journalSync'

const STATE_KEY = 'app-state-v1'

const EMPTY_STATE: AppState = { profile: null, journal: [], checkins: [], cravings: [] }

function mergeById<T extends { id: string }>(a: T[], b: T[]): T[] {
  const m = new Map<string, T>()
  for (const x of [...a, ...b]) m.set(x.id, x)
  return [...m.values()]
}

function mergeByDate(a: CheckIn[], b: CheckIn[]): CheckIn[] {
  const m = new Map<string, CheckIn>()
  for (const x of [...a, ...b]) m.set(x.date, x)
  return [...m.values()]
}

interface StoreValue {
  state: AppState
  ready: boolean
  backendKind: 'local' | 'remote'
  createProfile: (p: { nickname: string; sobrietyStart: string | null; lang: Lang }) => void
  updateProfile: (patch: Partial<Profile>) => void
  setLang: (l: Lang) => void
  relapse: (isoDate: string) => void
  addJournal: (mood: string, text: string, type: JournalEntry['type']) => void
  deleteJournal: (id: string) => void
  replaceJournal: (entries: JournalEntry[]) => void
  importData: (raw: string) => Promise<void>
  addCheckIn: (mood: string) => void
  markCelebrated: (days: number[]) => void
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
        setState({
          ...EMPTY_STATE,
          ...saved,
          // migration: entries saved before the journal-type system default to 'free'
          journal: (saved.journal ?? []).map((e) => ({ ...e, type: e.type ?? 'free' })),
          checkins: saved.checkins ?? [],
          chat: undefined,
          posts: undefined,
        } as AppState)
      } else {
        setState({ ...EMPTY_STATE })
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

  const addJournal = useCallback<StoreValue['addJournal']>((mood, text, type) => {
    if (!text.trim()) return
    const entry: JournalEntry = {
      id: randomId(),
      date: new Date().toISOString().slice(0, 10),
      mood,
      type,
      text: text.trim(),
      createdAt: Date.now(),
    }
    setState((s) => ({ ...s, journal: [entry, ...s.journal] }))
    // best-effort server sync (no-op without an account)
    void pushJournal([entry])
  }, [])

  const replaceJournal = useCallback<StoreValue['replaceJournal']>((entries) => {
    setState((s) => ({ ...s, journal: entries }))
  }, [])

  // import din fișierul JSON de export — fuziune union pe id/data, cel mai nou câștigă
  const importData = useCallback<StoreValue['importData']>(async (raw) => {
    const data = JSON.parse(raw) as Partial<AppState>
    if (!data || !Array.isArray(data.journal)) throw new Error('bad_format')
    let toSync: JournalEntry[] = []
    setState((s) => {
      const journal = mergeById(s.journal, (data.journal as JournalEntry[]) ?? [])
      toSync = journal
      const checkins = mergeByDate(s.checkins, (data.checkins as CheckIn[]) ?? [])
      const cravings = mergeById(s.cravings, (data.cravings as CravingLog[]) ?? [])
      const profile = s.profile ?? (data.profile ? { ...data.profile } : null)
      return { ...s, journal, checkins, cravings, profile }
    })
    // dacă utilizatorul are cont, încarcă și pe server (fire-and-forget)
    void pushJournal(toSync)
  }, [])

  const deleteJournal = useCallback<StoreValue['deleteJournal']>((id) => {
    setState((s) => ({ ...s, journal: s.journal.filter((e) => e.id !== id) }))
    void deleteJournalRemote(id)
  }, [])

  const addCheckIn = useCallback<StoreValue['addCheckIn']>((mood) => {
    setState((s) => {
      const today = new Date().toISOString().slice(0, 10)
      const rest = s.checkins.filter((c) => c.date !== today)
      return { ...s, checkins: [...rest, { date: today, mood }] }
    })
  }, [])

  const markCelebrated = useCallback<StoreValue['markCelebrated']>((days) => {
    setState((s) => {
      if (!s.profile) return s
      const done = new Set(s.profile.celebrated ?? [])
      for (const d of days) done.add(d)
      return { ...s, profile: { ...s.profile, celebrated: [...done] } }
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
    a.download = 'sober-path-export.json'
    a.click()
    URL.revokeObjectURL(url)
  }, [state])

  const resetAll = useCallback<StoreValue['resetAll']>(async () => {
    await kvClear()
    setState({ ...EMPTY_STATE })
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
      addJournal,
      deleteJournal,
      replaceJournal,
      importData,
      addCheckIn,
      markCelebrated,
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
      addJournal,
      deleteJournal,
      replaceJournal,
      importData,
      addCheckIn,
      markCelebrated,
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
