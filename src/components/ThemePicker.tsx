import { useI18n } from '../i18n'
import { useTheme } from '../lib/theme'
import { THEMES } from '../data/themes'

/** Theme picker — opened from the 🎨 header button; live preview on tap. */
export default function ThemePicker({ onClose }: { onClose: () => void }) {
  const { t, lang } = useI18n()
  const { theme, setTheme } = useTheme()

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>🎨 {t('theme.title')}</h3>
        <p className="ob-body">{t('theme.hint')}</p>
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
        <div className="modal-actions">
          <button className="btn primary" onClick={onClose}>
            {t('misc.ok')}
          </button>
        </div>
      </div>
    </div>
  )
}
