import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { DEFAULT_THEME, getTheme, THEMES, type ThemeDef } from '../data/themes'

const KEY = 'aa-theme'

export function getStoredTheme(): string {
  try {
    return localStorage.getItem(KEY) ?? DEFAULT_THEME
  } catch {
    return DEFAULT_THEME
  }
}

/** Apply theme vars to <html>. Called before first render (no flash) and on change. */
export function applyTheme(id: string): void {
  const t = getTheme(id)
  for (const [k, v] of Object.entries(t.vars)) {
    document.documentElement.style.setProperty(k, v)
  }
  // theme-color follows the app background (PWA status bar on mobile)
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', t.vars['--bg'])
}

interface ThemeValue {
  theme: string
  setTheme: (id: string) => void
  themes: ThemeDef[]
}

const ThemeContext = createContext<ThemeValue | null>(null)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<string>(() => getStoredTheme())

  useEffect(() => {
    applyTheme(theme)
    try {
      localStorage.setItem(KEY, theme)
    } catch {
      /* private mode */
    }
  }, [theme])

  const value = useMemo<ThemeValue>(
    () => ({ theme, setTheme: setThemeState, themes: THEMES }),
    [theme],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme(): ThemeValue {
  const v = useContext(ThemeContext)
  if (!v) throw new Error('useTheme outside provider')
  return v
}
