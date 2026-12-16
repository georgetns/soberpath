import { useI18n } from '../i18n'
import { useTheme } from '../lib/theme'
import { THEMES } from '../data/themes'

/** Theme swatch grid — shared by the picker, first-run and post-auth onboarding. */
export default function ThemeGrid() {
  const { lang } = useI18n()
  const { theme, setTheme } = useTheme()

  return (
    <div className="theme-grid">
      {THEMES.map((th) => (
        <button
          key={th.id}
          className={`theme-swatch ${theme === th.id ? 'active' : ''}`}
          onClick={() => setTheme(th.id)}
        >
          <span className="theme-dots">
            <i style={{ background: th.vars['--bg'] }} />
            <i style={{ background: th.vars['--card'] }} />
            <i style={{ background: th.vars['--accent'] }} />
          </span>
          <span className="theme-name">
            {th.emoji} {lang === 'ro' ? th.ro : th.en}
          </span>
          {theme === th.id && <span className="theme-check">✓</span>}
        </button>
      ))}
    </div>
  )
}
