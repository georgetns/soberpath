import { useState } from 'react'
import { useI18n } from '../i18n'
import { sendBugReport } from '../lib/reports'

/** „Raportează o problemă" — modal din Profil. */
export default function BugReportModal({ onClose }: { onClose: () => void }) {
  const { t } = useI18n()
  const [email, setEmail] = useState('')
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async () => {
    setBusy(true)
    setError(null)
    try {
      await sendBugReport({ email: email.trim() || null, description: text })
      onClose()
    } catch {
      setError(t('report.error'))
    }
    setBusy(false)
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal preamble-modal" onClick={(e) => e.stopPropagation()}>
        <div className="row-between">
          <h3>🐛 {t('report.title')}</h3>
          <button className="link" onClick={onClose}>
            ✕
          </button>
        </div>
        <p className="dim small">{t('report.body')}</p>
        <textarea
          className="composer-input"
          rows={5}
          maxLength={2000}
          placeholder={t('report.placeholder')}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <label className="field">
          <span>{t('report.email')}</span>
          <input
            className="input"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        {error && <div className="auth-error">{error}</div>}
        <button
          className="btn primary full"
          disabled={busy || text.trim().length < 3}
          onClick={() => void submit()}
        >
          {busy ? '…' : t('report.send')}
        </button>
      </div>
    </div>
  )
}
