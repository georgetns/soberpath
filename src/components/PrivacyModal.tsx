import { useI18n } from '../i18n'
import { PRIVACY_RO, PRIVACY_EN, PRIVACY_UPDATED } from '../data/privacy'

/** Privacy policy modal — opened from Profile and from the sign-up form. */
export default function PrivacyModal({ onClose }: { onClose: () => void }) {
  const { lang } = useI18n()
  const paras = lang === 'ro' ? PRIVACY_RO : PRIVACY_EN

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal preamble-modal" onClick={(e) => e.stopPropagation()}>
        <div className="row-between">
          <h3>🔒 {lang === 'ro' ? 'Politică de confidențialitate' : 'Privacy policy'}</h3>
          <button className="link" onClick={onClose}>
            ✕
          </button>
        </div>
        <div className="dim small">
          {lang === 'ro' ? 'Actualizată:' : 'Updated:'} {PRIVACY_UPDATED}
        </div>
        {paras.map((p, i) => (
          <p key={i} className="preamble-text">
            {p}
          </p>
        ))}
        <button className="btn primary full" onClick={onClose}>
          {lang === 'ro' ? 'Am înțeles' : 'Got it'}
        </button>
      </div>
    </div>
  )
}
