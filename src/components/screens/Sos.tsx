import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../../i18n'
import { useStore } from '../../lib/store'

const PHASES = [
  { key: 'sos.breatheIn', secs: 4, cls: 'in' },
  { key: 'sos.breatheHold', secs: 7, cls: 'hold' },
  { key: 'sos.breatheOut', secs: 8, cls: 'out' },
] as const

const GROUND_STEPS = [
  { n: 5, ro: 'lucruri pe care le vezi în jurul tău', en: 'things you can see around you' },
  { n: 4, ro: 'sunete pe care le auzi', en: 'sounds you can hear' },
  { n: 3, ro: 'lucruri pe care le poți atinge', en: 'things you can touch' },
  { n: 2, ro: 'mirosuri pe care le simți', en: 'smells you can sense' },
  { n: 1, ro: 'lucru bun despre tine', en: 'good thing about yourself' },
]

export default function Sos({ onClose }: { onClose: () => void }) {
  const { t, lang } = useI18n()
  const { state, logCraving, updateProfile } = useStore()
  const profile = state.profile

  const [breathing, setBreathing] = useState(false)
  const [phaseIdx, setPhaseIdx] = useState(0)
  const [secondsLeft, setSecondsLeft] = useState(4)
  const [cycles, setCycles] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [groundIdx, setGroundIdx] = useState(0)
  const [reasons, setReasons] = useState<string[]>([])
  const [reasonInput, setReasonInput] = useState('')
  const [logged, setLogged] = useState(false)
  const startedAt = useRef<number | null>(null)

  // persist reasons in profile meta
  useEffect(() => {
    if (profile?.reasons) setReasons(profile.reasons)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const addReason = () => {
    const r = reasonInput.trim()
    if (!r) return
    const next = [...reasons, r]
    setReasons(next)
    setReasonInput('')
    updateProfile({ reasons: next })
  }

  // breathing loop: one second per tick, phase advances when the countdown hits zero
  useEffect(() => {
    if (!breathing) return
    startedAt.current ??= Date.now()
    const tick = window.setTimeout(() => {
      if (secondsLeft > 1) {
        setSecondsLeft(secondsLeft - 1)
      } else {
        const np = (phaseIdx + 1) % PHASES.length
        setPhaseIdx(np)
        setSecondsLeft(PHASES[np].secs)
        if (np === 0) setCycles((c) => c + 1)
      }
    }, 1000)
    return () => window.clearTimeout(tick)
  }, [breathing, secondsLeft, phaseIdx])

  // elapsed timer
  useEffect(() => {
    if (!breathing) return
    startedAt.current ??= Date.now()
    const el = window.setInterval(() => {
      if (startedAt.current) setElapsed(Math.floor((Date.now() - startedAt.current) / 1000))
    }, 1000)
    return () => window.clearInterval(el)
  }, [breathing])

  // keep the screen awake while the breathing exercise runs
  useEffect(() => {
    if (!breathing) return
    let sentinel: { release: () => Promise<void> } | null = null
    ;(async () => {
      try {
        sentinel = await navigator.wakeLock?.request('screen')
      } catch {
        /* unsupported or denied — silently fine */
      }
    })()
    return () => {
      void sentinel?.release?.().catch(() => {})
    }
  }, [breathing])

  const phase = PHASES[phaseIdx]
  const currentReasons = profile?.reasons ?? reasons

  return (
    <div className="sos-screen">
      <div className="sos-head">
        <button className="btn ghost" onClick={onClose}>
          ✕
        </button>
      </div>
      <h2 className="sos-title">{t('sos.title')}</h2>
      <p className="ob-body">{t('sos.subtitle')}</p>

      <div className="card">
        <div className="card-title">{t('sos.breathe')}</div>
        {breathing ? (
          <>
            <div className={`breath-circle ${phase.cls}`}>
              <div className="breath-inner">
                <div className="breath-label">{t(phase.key as 'sos.breatheIn')}</div>
                <div className="breath-count">{secondsLeft}</div>
              </div>
            </div>
            <div className="row-between dim">
              <span>
                {cycles} {t('sos.breatheCycles')} · {t('sos.timer', { n: elapsed })}
              </span>
              <button className="link" onClick={() => setBreathing(false)}>
                {t('sos.breatheStop')}
              </button>
            </div>
          </>
        ) : (
          <button className="btn primary full" onClick={() => setBreathing(true)}>
            🫁 {t('sos.breatheStart')}
          </button>
        )}
      </div>

      <div className="card">
        <div className="card-title">{t('sos.ground')}</div>
        {groundIdx < GROUND_STEPS.length ? (
          <>
            <div className="ground-step">
              {GROUND_STEPS[groundIdx].n} {lang === 'ro' ? GROUND_STEPS[groundIdx].ro : GROUND_STEPS[groundIdx].en}
            </div>
            <button className="btn primary full" onClick={() => setGroundIdx((g) => g + 1)}>
              ✓
            </button>
          </>
        ) : (
          <div className="ground-done">✅ {t('sos.groundDone')}</div>
        )}
      </div>

      <div className="card">
        <div className="card-title">{t('sos.reasons')}</div>
        <p className="dim small">{t('sos.reasonsBody')}</p>
        <div className="reason-list">
          {currentReasons.map((r, i) => (
            <div key={i} className="reason">
              🌙 {r}
            </div>
          ))}
        </div>
        <div className="reason-form">
          <input
            className="input"
            placeholder={t('sos.reasonsPlaceholder')}
            value={reasonInput}
            onChange={(e) => setReasonInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addReason()}
          />
          <button className="btn ghost" onClick={addReason}>
            +
          </button>
        </div>
      </div>

      <div className="card">
        <div className="card-title">👥 {t('sos.people')}</div>
        {(profile?.emergencyContacts ?? []).length > 0 ? (
          <div className="reason-list">
            {(profile?.emergencyContacts ?? []).map((c, i) => (
              <a key={i} className="btn ghost full" href={`tel:${c.phone.replace(/\s/g, '')}`}>
                📞 {c.name} — {c.phone}
              </a>
            ))}
          </div>
        ) : (
          <p className="dim small">{t('sos.peopleEmpty')}</p>
        )}
      </div>

      <div className="action-row">
        <button
          className="btn sos"
          onClick={() => {
            logCraving()
            setLogged(true)
          }}
        >
          {logged ? `✅ ${t('sos.logDone')}` : `📝 ${t('sos.logCraving')}`}
        </button>
        <a className="btn danger" href="tel:112">
          📞 {t('sos.call')}
        </a>
      </div>
    </div>
  )
}
