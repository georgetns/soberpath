import { useI18n } from '../i18n'
import StepsList from './StepsList'

/** 12 Steps modal — opened from Home. */
export default function StepsModal({ onClose }: { onClose: () => void }) {
  const { t } = useI18n()
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal steps-modal" onClick={(e) => e.stopPropagation()}>
        <div className="row-between">
          <h3>📖 {t('res.steps')}</h3>
          <button className="link" onClick={onClose}>
            ✕
          </button>
        </div>
        <p className="dim small">—{t('res.stepsBody')}</p>
        <StepsList />
      </div>
    </div>
  )
}
