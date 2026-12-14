import { useI18n } from '../i18n'
import { PREAMBLE } from '../data/preamble'

/** The A.A. Preamble modal — opened from Profile. */
export default function PreambleModal({ onClose }: { onClose: () => void }) {
  const { t, lang } = useI18n()
  const paragraphs = PREAMBLE[lang]

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal preamble-modal" onClick={(e) => e.stopPropagation()}>
        <div className="row-between">
          <h3>📜 {t('prof.preamble')}</h3>
          <button className="link" onClick={onClose}>
            ✕
          </button>
        </div>
        {paragraphs.map((p, i) => (
          <p key={i} className="preamble-text">
            {p}
          </p>
        ))}
        <p className="dim small">Sursa: Alcoolicilor Anonimi — „Preambulul" (alcooliciianonimi.ro)</p>
        <button className="btn primary full" onClick={onClose}>
          {t('misc.ok')}
        </button>
      </div>
    </div>
  )
}
