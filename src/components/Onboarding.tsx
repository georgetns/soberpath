import { useState } from 'react'
import { useI18n } from '../i18n'
import { useStore } from '../lib/store'
import { todayIso } from '../lib/time'

type Step = 'welcome' | 'name' | 'start' | 'spend'

const ADJ = ['Curajos', 'Liniștit', 'Nou', 'Răsărit', 'Stea', 'Zorile', 'Vulcan', 'Must']
const SUF = ['2026', '_TZ', '_01', '_MX', '_BV', '_CJ', '_IS', '_TM']

export default function Onboarding() {
  const { t, lang } = useI18n()
  const { createProfile } = useStore()
  const [step, setStep] = useState<Step>('welcome')
  const [nickname, setNickname] = useState('')
  const [mode, setMode] = useState<'today' | 'earlier' | 'later'>('today')
  const [date, setDate] = useState(todayIso())
  const [spend, setSpend] = useState(30)

  const finish = () => {
    createProfile({
      nickname: nickname.trim() || 'Anonim',
      sobrietyStart: mode === 'later' ? null : mode === 'today' ? todayIso() : date,
      dailySpend: Math.max(0, Math.round(spend) || 0),
      currency: 'RON',
      lang,
    })
  }

  return (
    <div className="onboarding">
      {step === 'welcome' && (
        <>
          <div className="ob-logo">🌙</div>
          <h1>{t('app.name')}</h1>
          <p className="tagline">{t('app.tagline')}</p>
          <p className="ob-body">{t('onb.welcome.body')}</p>
          <div className="ob-disclaimer">{t('onb.welcome.disclaimer')}</div>
          <button className="btn primary" onClick={() => setStep('name')}>
            {t('onb.cta.next')}
          </button>
        </>
      )}

      {step === 'name' && (
        <>
          <h2>{t('onb.name.title')}</h2>
          <p className="ob-body">{t('onb.name.body')}</p>
          <input
            className="input"
            value={nickname}
            placeholder={t('onb.name.placeholder')}
            maxLength={24}
            onChange={(e) => setNickname(e.target.value)}
          />
          <button
            className="btn ghost"
            onClick={() => setNickname(ADJ[Math.floor(Math.random() * ADJ.length)] + SUF[Math.floor(Math.random() * SUF.length)])}
          >
            🎲 {t('onb.name.random')}
          </button>
          <button className="btn primary" onClick={() => setStep('start')}>
            {t('onb.cta.next')}
          </button>
        </>
      )}

      {step === 'start' && (
        <>
          <h2>{t('onb.start.title')}</h2>
          <p className="ob-body">{t('onb.start.body')}</p>
          <div className="choice-list">
            <button className={`choice ${mode === 'today' ? 'active' : ''}`} onClick={() => setMode('today')}>
              {t('onb.start.today')}
            </button>
            <button className={`choice ${mode === 'earlier' ? 'active' : ''}`} onClick={() => setMode('earlier')}>
              {t('onb.start.earlier')}
            </button>
            <button className={`choice ${mode === 'later' ? 'active' : ''}`} onClick={() => setMode('later')}>
              {t('onb.start.later')}
            </button>
          </div>
          {mode === 'earlier' && (
            <label className="field">
              <span>{t('onb.start.dateLabel')}</span>
              <input type="date" className="input" value={date} max={todayIso()} onChange={(e) => setDate(e.target.value)} />
            </label>
          )}
          <button className="btn primary" onClick={() => (mode === 'later' ? finish() : setStep('spend'))}>
            {mode === 'later' ? t('onb.cta.finish') : t('onb.cta.next')}
          </button>
        </>
      )}

      {step === 'spend' && (
        <>
          <h2>{t('onb.spend.title')}</h2>
          <p className="ob-body">{t('onb.spend.body')}</p>
          <label className="field">
            <span>{t('onb.spend.label')}</span>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              className="input"
              value={spend}
              onChange={(e) => setSpend(Number(e.target.value))}
            />
          </label>
          <button className="btn primary" onClick={finish}>
            {t('onb.cta.finish')}
          </button>
        </>
      )}

      {step !== 'welcome' && (
        <button className="ob-back" onClick={() => setStep(step === 'spend' ? 'start' : step === 'start' ? 'name' : 'welcome')}>
          ←
        </button>
      )}
    </div>
  )
}
