import { useEffect, useState } from 'react'
import PrivacyModal from './PrivacyModal'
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
  const [resendIn, setResendIn] = useState(0)
  const [forgotOpen, setForgotOpen] = useState(false)
  const [forgotEmail, setForgotEmail] = useState('')
  const [changeOpen, setChangeOpen] = useState(false)
  const [newPw, setNewPw] = useState('')
  const [pwChanged, setPwChanged] = useState(false)
  const [privacyOpen, setPrivacyOpen] = useState(false)

  // resend cooldown — no unlimited spamming
  useEffect(() => {
    if (resendIn <= 0) return
    const id = window.setInterval(() => setResendIn((s) => s - 1), 1000)
    return () => window.clearInterval(id)
  }, [resendIn])

  const doChangePw = async () => {
    setBusy(true)
    await auth.updatePassword(newPw)
    setBusy(false)
    setNewPw('')
    setChangeOpen(false)
    setPwChanged(true)
  }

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

        {changeOpen ? (
          <>
            <label className="field">
              <span>{t('auth.newPw')}</span>
              <input
                className="input"
                type="password"
                autoComplete="new-password"
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
              />
            </label>
            <button className="btn primary full" disabled={newPw.length < 6 || busy} onClick={() => void doChangePw()}>
              {t('misc.save')}
            </button>
            {pwChanged && <div className="auth-notice">{t('auth.pwChanged')}</div>}
          </>
        ) : (
          <button className="btn ghost full" onClick={() => { setPwChanged(false); setChangeOpen(true) }}>
            {t('auth.changePw')}
          </button>
        )}
        <button className="btn danger full" style={{ marginTop: 8 }} onClick={() => void auth.signOut()}>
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
            {mode === 'signin' && (
              <button className="link" style={{ margin: '10px 0' }} onClick={() => { setForgotEmail(email); setForgotOpen(true) }}>
                {t('auth.forgot')}
              </button>
            )}
            <button className="btn primary full" disabled={busy || !email || !password} onClick={() => void submit()}>
              {busy ? '…' : mode === 'signin' ? t('auth.signIn') : t('auth.signUp')}
            </button>
            <div className="auth-or">{t('auth.or')}</div>
            <button className="btn ghost full" disabled={busy} onClick={() => void auth.signInWithGoogle()}>
              {t('auth.google')}
            </button>
            {mode === 'signup' && (
              <p className="dim small" style={{ marginTop: 12 }}>
                {t('auth.privacyNote')}{' '}
                <button className="link" onClick={() => setPrivacyOpen(true)}>
                  {t('prof.privacy')}
                </button>
              </p>
            )}
            <div className="modal-actions">
              <button className="btn ghost" onClick={() => setOpen(false)}>
                {t('misc.close')}
              </button>
            </div>
          </div>
        </div>
      )}
      {forgotOpen && (
        <div className="modal-overlay" onClick={() => setForgotOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>🔑 {t('auth.forgotTitle')}</h3>
            <p className="ob-body">{t('auth.forgotBody')}</p>
            <input
              className="input"
              type="email"
              autoComplete="email"
              value={forgotEmail}
              onChange={(e) => setForgotEmail(e.target.value)}
            />
            <button
              className="btn primary full"
              disabled={!forgotEmail.includes('@') || busy}
              onClick={async () => {
                setBusy(true)
                await auth.resetPassword(forgotEmail)
                setBusy(false)
                setForgotOpen(false)
                setNotice(t('auth.forgotSent'))
              }}
            >
              {t('auth.sendLink')}
            </button>
          </div>
        </div>
      )}

      {privacyOpen && <PrivacyModal onClose={() => setPrivacyOpen(false)} />}

      {checkEmail && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>📬 {t('auth.checkEmailTitle')}</h3>
            <p className="ob-body">{t('auth.checkEmailBody')}</p>
            <div className="auth-email">{checkEmail}</div>
            <button
              className="btn primary full"
              disabled={resendIn > 0}
              onClick={async () => {
                await auth.resendConfirmation(checkEmail)
                setResendIn(60)
              }}
            >
              {resendIn > 0 ? t('auth.resendIn', { n: resendIn }) : t('auth.resend')}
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
