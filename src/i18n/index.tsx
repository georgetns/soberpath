import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { ro, en, type TranslationKey } from './dicts'
import type { Lang } from '../lib/types'

const DICTS = { ro, en } as const

export function detectLang(): Lang {
  if (typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('ro')) {
    return 'ro'
  }
  return 'ro' // Romania-first: Romanian is the default even for unknown locales
}

interface I18nValue {
  lang: Lang
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string
  setLang: (l: Lang) => void
}

const I18nContext = createContext<I18nValue | null>(null)

export function I18nProvider({ lang, setLang, children }: { lang: Lang; setLang: (l: Lang) => void; children: ReactNode }) {
  const value = useMemo<I18nValue>(() => {
    const t = (key: TranslationKey, vars?: Record<string, string | number>) => {
      let s = DICTS[lang][key] ?? DICTS.ro[key] ?? key
      if (vars) {
        for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v))
      }
      return s
    }
    return { lang, t, setLang }
  }, [lang, setLang])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n(): I18nValue {
  const v = useContext(I18nContext)
  if (!v) throw new Error('useI18n outside provider')
  return v
}

export type { TranslationKey }
