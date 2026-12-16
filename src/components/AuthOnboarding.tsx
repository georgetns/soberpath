import { useState } from 'react'
import { useI18n } from '../i18n'
import { useStore } from '../lib/store'
import { todayIso } from '../lib/time'

/**
 * Shown once after a successful sign-in (auth.user && !flag): confirm nickname
 * and sobriety date, and create the local profile if the user signed in on a
 * fresh device. Theme picking lives in the first-run onboarding + 🎨 header.
 */
export default function AuthOnboarding({ onDone }: { onDone: () => void }) {
  const { t, lang } = useI18n()
  const { state, createProfile, updateProfile } = useStore()
  const profile = state.profile
  const [step, setStep] = useState<'welcome' | 'profile'>('welcome')
  const [nickname, setNickname] = useState(profile?.nickname ?? '')
  const [mode, setMode] = useState<'keep' | 'today' | 'earlier'>('today')
  const [date, setDate] = useState(profile?.sobrietyStart ?? todayIso())

  const finish = () => {
    if (!profile) {
      createProfile({
        nickname: nickname.trim() || 'Anonim',
        sobrietyStart: mode === 'earlier' ? date : mode === 'today' ? todayIso() : null,
        lang,
      })
    } else {
      updateProfile({
        nickname: nickname.trim() || profile.nickname,
        sobrietyStart: mode === 'keep' ? profile.sobrietyStart : mode === 'today' ? todayIso() : date,
      })
    }
    onDone()
  }

  return (
    <div className="onboarding">
      {step === 'welcome' && (
        <>
          <div className="ob-logo">✅</div>
          <h1>{t('authonb.welcome.title')}</h1>
          <p className="ob-body">{t('authonb.welcome.body')}</p>
          <button className="btn primary" onClick={() => setStep('profile')}>
            {t('onb.cta.next')}
          </button>
        </>
      )}

      {step === 'profile' && (
        <>
          <h2>{t('authonb.profileTitle')}</h2>
          {profile ? (
            <label className="choice">
              <input type="checkbox" checked={mode !== 'keep'} onChange={(e) => setMode(e.target.checked ? 'today' : 'keep')} />
              {' '}{t('authonb.resetCounter')}
            </label>
          ) : (
            <input
              className="input"
              value={nickname}
              placeholder={t('onb.name.placeholder')}
              maxLength={24}
              onChange={(e) => setNickname(e.target.value)}
            />
          )}
          <label className="field">
            <span>{t('onb.start.dateLabel')}</span>
            <input
              type="date"
              className="input"
              value={mode === 'keep' ? (date ?? '') : date}
              max={todayIso()}
              disabled={profile ? mode === 'keep' : false}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>
          <button className="btn primary" onClick={finish}>
            {t('authonb.finish')}
          </button>
        </>
      )}

      {step !== 'welcome' && (
        <button className="ob-back" onClick={() => setStep('welcome')}>
          ←
        </button>
      )}
    </div>
  )
}
