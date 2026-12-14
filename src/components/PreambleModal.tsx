import { useI18n } from '../i18n'
import { PREAMBLE } from '../data/preamble'

/** The A.A. Preamble modal — opened from Profile. */
export default function PreambleModal({ onClose }: { onClose: () => void }) {
  const { t, lang } = useI18n()
  const doc = PREAMBLE[lang]

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal preamble-modal" onClick={(e) => e.stopPropagation()}>
        <div className="row-between">
          <h3>📜 {t('prof.preamble')}</h3>
          <button className="link" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="preamble-heading">{doc.preambleTitle}</div>
        {doc.preamble.map((p, i) => (
          <p key={i} className="preamble-text">
            {p}
          </p>
        ))}

        {doc.howTitle && (
          <>
            <div className="preamble-heading">{doc.howTitle}</div>
            {doc.howParas.map((p, i) => (
              <p key={i} className="preamble-text">
                {p}
              </p>
            ))}
            <ol className="preamble-steps">
              {doc.howSteps.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ol>
            {doc.howAfter.map((p, i) => (
              <p key={i} className="preamble-text">
                {p}
              </p>
            ))}
          </>
        )}

        <p className="dim small">Sursa: Alcoolicilor Anonimi — alcooliciianonimi.ro</p>
        <button className="btn primary full" onClick={onClose}>
          {t('misc.ok')}
        </button>
      </div>
    </div>
  )
}
