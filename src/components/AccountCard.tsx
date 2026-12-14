import { useState } from 'react'
import { useI18n, type TranslationKey } from '../i18n'
import { useAuth } from '../lib/auth'

/** Sign-in / sign-up card shown in the Profile screen. Falls back gracefully
 *  to "local mode" when Supabase env vars are absent. */
export default function AccountCard() {
  const { t } = useI18n()
  const auth = useAuth()
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [checkEmail, setCheckEmail] = useState<string | null>(null) // email awaiting confirmation
  const [busy, setBusy] = useState(false)

  if (!auth.enabled) {
    return (
      <div className="card">
        <div className="card-title">{t('prof.account')}</div>
        <p className="dim small">{t('prof.accountLocal')}</p>
      </div>
    )
  }

  if (auth.loading) {
    return (
      <div className="card">
        <div className="card-title">{t('prof.account')}</div>
        <div className="dim small">…</div>
      </div>
    )
  }

  if (auth.user) {
    return (
      <div className="card">
        <div className="card-title">{t('prof.account')}</div>
        <div className="dim small">{t('auth.signedInAs')}</div>
        <div className="auth-email">{auth.user.email}</div>
        <button className="btn ghost full" onClick={() => void auth.signOut()}>
          {t('auth.signOut')}
        </button>
      </div>
    )
  }

  const submit = async () => {
    setBusy(true)
    setError(null)
    setNotice(null)
    const err = await (mode === 'signin' ? auth.signIn(email, password) : auth.signUp(email, password))
    setBusy(false)
    if (err) {
      if (err === 'auth.checkEmail') {
        // unmissable: dedicated screen telling them to open their inbox
        setCheckEmail(email)
        setOpen(false)
        setEmail('')
        setPassword('')
      } else {
        setError(t(err as TranslationKey))
      }
    } else {
      setOpen(false)
      setEmail('')
      setPassword('')
    }
  }

  return (
    <>
      <div className="card">
        <div className="card-title">{t('prof.account')}</div>
        <p className="dim small">{t('prof.accountWhy')}</p>
        {notice && <div className="auth-notice">{notice}</div>}        <div className="action-row">
          <button className="btn primary grow" onClick={() => { setMode('signin'); setOpen(true); setError(null) }}>
            {t('auth.signIn')}
          </button>
          <button className="btn ghost grow" onClick={() => { setMode('signup'); setOpen(true); setError(null) }}>
            {t('auth.signUp')}
          </button>
        </div>
      </div>

      {open && (
        <div className="modal-overlay" onClick={() => setOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>{mode === 'signin' ? t('auth.signIn') : t('auth.signUp')}</h3>
            <label className="field">
              <span>{t('auth.email')}</span>
              <input
                className="input"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label className="field">
              <span>{t('auth.password')}</span>
              <input
                className="input"
                type="password"
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            {error && <div className="auth-error">{error}</div>}
            <button className="btn primary full" disabled={busy || !email || !password} onClick={() => void submit()}>
              {busy ? '…' : mode === 'signin' ? t('auth.signIn') : t('auth.signUp')}
            </button>
            <div className="auth-or">{t('auth.or')}</div>
            <button className="btn ghost full" disabled={busy} onClick={() => void auth.signInWithGoogle()}>
              {t('auth.google')}
            </button>
            <div className="modal-actions">
              <button className="btn ghost" onClick={() => setOpen(false)}>
                {t('misc.close')}
              </button>
            </div>
          </div>
        </div>
      )}
      {checkEmail && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>📬 {t('auth.checkEmailTitle')}</h3>
            <p className="ob-body">{t('auth.checkEmailBody')}</p>
            <div className="auth-email">{checkEmail}</div>
            <button
              className="btn primary full"
              onClick={async () => {
                await auth.resendConfirmation(checkEmail)
              }}
            >
              {t('auth.resend')}
            </button>
            <button
              className="btn ghost full"
              onClick={() => {
                setCheckEmail(null)
                setMode('signin')
                setOpen(true)
              }}
            >
              {t('auth.iConfirmed')}
            </button>
          </div>
        </div>
      )}
    </>
  )
}
