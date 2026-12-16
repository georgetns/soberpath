import { useI18n } from '../i18n'
import ThemeGrid from './ThemeGrid'

/** Theme picker — opened from the 🎨 header button; live preview on tap. */
export default function ThemePicker({ onClose }: { onClose: () => void }) {
  const { t } = useI18n()

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>🎨 {t('theme.title')}</h3>
        <p className="ob-body">{t('theme.hint')}</p>
        <ThemeGrid />
        <div className="modal-actions">
          <button className="btn primary" onClick={onClose}>
            {t('misc.ok')}
          </button>
        </div>
      </div>
    </div>
  )
}
