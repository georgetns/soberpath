import { useEffect, useState } from 'react'
import { I18nProvider } from './i18n'
import { StoreProvider, useStore } from './lib/store'
import { detectLang } from './i18n'
import { AuthProvider, useAuth } from './lib/auth'
import { ThemeProvider } from './lib/theme'
import Onboarding from './components/Onboarding'
import AuthOnboarding from './components/AuthOnboarding'
import ThemePicker from './components/ThemePicker'
import ArticlesModal from './components/ArticlesModal'
import BottomNav, { type ScreenId } from './components/BottomNav'
import Home from './components/screens/Home'
import Journal from './components/screens/Journal'
import Circles from './components/screens/Circles'
import Meetings from './components/screens/Meetings'
import Resources from './components/screens/Resources'
import Profile from './components/screens/Profile'
import Sos from './components/screens/Sos'
import { daysSince } from './lib/time'
import { scheduleEveningNotif, cancelEveningNotif } from './lib/notify'
import { setJournalSyncUser, syncJournal } from './lib/journalSync'

function Shell() {
  const { state, ready, setLang, updateProfile, replaceJournal } = useStore()
  const auth = useAuth()
  const [screen, setScreen] = useState<ScreenId>(() => {
    // survive refresh: reopen the tab the user was on
    try {
      const saved = localStorage.getItem('aa-screen') as ScreenId | null
      const valid: ScreenId[] = ['home', 'journal', 'circles', 'meetings', 'resources', 'profile']
      return saved && valid.includes(saved) ? saved : 'home'
    } catch {
      return 'home'
    }
  })
  const [sosOpen, setSosOpen] = useState(false)
  const [themeOpen, setThemeOpen] = useState(false)
  const [articlesOpen, setArticlesOpen] = useState(false)
  const [authOnboarded, setAuthOnboarded] = useState(() => {
    try {
      return localStorage.getItem('aa-auth-onboarded') === '1'
    } catch {
      return false
    }
  })

  const lang = state.profile?.lang ?? detectLang()

  // remember the active tab across refreshes
  useEffect(() => {
    try {
      localStorage.setItem('aa-screen', screen)
    } catch {
      /* ignore */
    }
  }, [screen])

  // keep the best-streak record up to date
  useEffect(() => {
    if (!state.profile?.sobrietyStart) return
    const days = daysSince(state.profile.sobrietyStart)
    if (days > state.profile.bestStreakDays) {
      updateProfile({ bestStreakDays: days })
    }
  }, [state.profile, updateProfile])

  // journal ↔ server sync: merge on sign-in, live push on save (no-op logged out)
  useEffect(() => {
    if (!auth.user || !ready) {
      setJournalSyncUser(null)
      return
    }
    setJournalSyncUser(auth.user.id)
    let alive = true
    ;(async () => {
      const merged = await syncJournal(state.journal)
      if (merged && alive) replaceJournal(merged)
    })()
    return () => {
      alive = false
    }
    // sync once per sign-in — saves after that push individually
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.user, ready])

  // evening journal reminder — rescheduled whenever settings or language change
  useEffect(() => {
    const p = state.profile
    if (p?.notifEnabled && p.notifTime) {
      scheduleEveningNotif(p.notifTime, p.lang)
    } else {
      cancelEveningNotif()
    }
    return cancelEveningNotif
  }, [state.profile?.notifEnabled, state.profile?.notifTime, state.profile?.lang])

  if (!ready) {
    return <div className="boot">🌙</div>
  }

  if (!state.profile) {
    return <Onboarding />
  }

  // one-time welcome after a successful sign-in
  if (auth.enabled && auth.user && !authOnboarded) {
    return (
      <AuthOnboarding
        onDone={() => {
          try {
            localStorage.setItem('aa-auth-onboarded', '1')
          } catch {
            /* ignore */
          }
          setAuthOnboarded(true)
        }}
      />
    )
  }

  return (
    <div className="app">
      <header className="app-header">
        <span className="header-logo">🌙</span>
        <span className="header-title">{state.profile.nickname}</span>
        <button
          className="header-icon"
          onClick={() => setArticlesOpen(true)}
          title="Articole"
          aria-label="Articole"
        >
          📰
        </button>
        <button
          className="header-icon"
          onClick={() => setThemeOpen(true)}
          aria-label="theme"
        >
          🎨
        </button>
        <button
          className="header-lang"
          onClick={() => setLang(lang === 'ro' ? 'en' : 'ro')}
          title="RO / EN"
        >
          {lang === 'ro' ? 'EN' : 'RO'}
        </button>
      </header>

      <main className="app-main">
        {screen === 'home' && <Home onSos={() => setSosOpen(true)} onNavigate={setScreen} />}
        {screen === 'journal' && <Journal />}
        {screen === 'circles' && <Circles onNavigate={setScreen} />}
        {screen === 'meetings' && <Meetings onNavigate={setScreen} />}
        {screen === 'resources' && <Resources />}
        {screen === 'profile' && <Profile onNavigate={setScreen} />}
      </main>

      <button className="fab-sos" onClick={() => setSosOpen(true)} aria-label="SOS">
        SOS
      </button>

      <BottomNav screen={screen} onNavigate={setScreen} />

      {sosOpen && <Sos onClose={() => setSosOpen(false)} />}

      {themeOpen && <ThemePicker onClose={() => setThemeOpen(false)} />}

      {articlesOpen && <ArticlesModal onClose={() => setArticlesOpen(false)} />}
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <StoreProvider>
        <I18nBridge />
      </StoreProvider>
    </ThemeProvider>
  )
}

// I18nProvider needs the persisted language, which lives in the store — bridge it.
function I18nBridge() {
  const { state, ready, setLang } = useStore()
  if (!ready) return <div className="boot">🌙</div>
  return (
    <AuthProvider localNickname={state.profile?.nickname}>
      <I18nProvider lang={state.profile?.lang ?? detectLang()} setLang={setLang}>
        <Shell />
      </I18nProvider>
    </AuthProvider>
  )
}
