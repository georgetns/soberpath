import { useState } from 'react'
import { useI18n } from '../i18n'
import { useStore } from '../lib/store'
import { todayIso } from '../lib/time'
import ThemeGrid from './ThemeGrid'

type Step = 'welcome' | 'features' | 'name' | 'start' | 'theme'

const FEATURE_SLIDES = [
  {
    titleKey: 'onb.feat1.title',
    items: [
      { emoji: '🏠', key: 'onb.feat1.a' },
      { emoji: '📖', key: 'onb.feat1.b' },
      { emoji: '✍️', key: 'onb.feat1.c' },
    ],
  },
  {
    titleKey: 'onb.feat2.title',
    items: [
      { emoji: '🚨', key: 'onb.feat2.a' },
      { emoji: '📍', key: 'onb.feat2.b' },
      { emoji: '🔒', key: 'onb.feat2.c' },
      { emoji: '📖', key: 'onb.feat2.d' },
      { emoji: '📲', key: 'onb.feat2.e' },
    ],
  },
] as const

const ADJ = ['Curajos', 'Liniștit', 'Nou', 'Răsărit', 'Stea', 'Zorile', 'Vulcan', 'Must']
const SUF = ['2026', '_TZ', '_01', '_MX', '_BV', '_CJ', '_IS', '_TM']

export default function Onboarding() {
  const { t, lang } = useI18n()
  const { createProfile } = useStore()
  const [step, setStep] = useState<Step>('welcome')
  const [slide, setSlide] = useState(0)
  const [nickname, setNickname] = useState('')
  const [mode, setMode] = useState<'today' | 'earlier' | 'later'>('today')
  const [date, setDate] = useState(todayIso())

  const finish = () => {
    createProfile({
      nickname: nickname.trim() || 'Anonim',
      sobrietyStart: mode === 'later' ? null : mode === 'today' ? todayIso() : date,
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
          <button className="btn primary" onClick={() => setStep('features')}>
            {t('onb.cta.next')}
          </button>
        </>
      )}

      {step === 'features' && (
        <>
          <h2>{t(FEATURE_SLIDES[slide].titleKey)}</h2>
          <div className="feat-list">
            {FEATURE_SLIDES[slide].items.map((it) => (
              <div key={it.key} className="feat-item">
                <span className="feat-emoji">{it.emoji}</span>
                <span>{t(it.key)}</span>
              </div>
            ))}
          </div>
          <div className="ob-dots">
            {FEATURE_SLIDES.map((_, i) => (
              <i key={i} className={i === slide ? 'on' : ''} />
            ))}
          </div>
          <button
            className="btn primary"
            onClick={() => (slide < FEATURE_SLIDES.length - 1 ? setSlide(slide + 1) : setStep('name'))}
          >
            {slide < FEATURE_SLIDES.length - 1 ? t('onb.feat.more') : t('onb.cta.next')}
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
          <button className="btn primary" onClick={() => setStep('theme')}>
            {t('onb.cta.next')}
          </button>
        </>
      )}

      {step === 'theme' && (
        <>
          <h2>🎨 {t('theme.title')}</h2>
          <p className="ob-body">{t('theme.hint')}</p>
          <ThemeGrid />
          <button className="btn primary" onClick={finish}>
            {t('onb.cta.finish')}
          </button>
        </>
      )}

      {step !== 'welcome' && (
        <button
          className="ob-back"
          onClick={() => {
            if (step === 'features' && slide > 0) {
              setSlide(slide - 1)
              return
            }
            setStep(step === 'start' ? 'name' : step === 'name' ? 'features' : step === 'theme' ? 'start' : 'welcome')
          }}
        >
          ←
        </button>
      )}
    </div>
  )
}
