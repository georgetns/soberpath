import { useEffect, useMemo, useState } from 'react'
import { useI18n } from '../../i18n'
import { useStore } from '../../lib/store'
import { useAuth } from '../../lib/auth'
import { MILESTONES, milestoneFor, nextMilestone } from '../../data/milestones'
import { MEDITATION_SOURCES, meditationFor, meditationSource } from '../../data/meditations'
import { daysSince, todayIso } from '../../lib/time'
import Celebration from './Celebration'
import StepsModal from '../StepsModal'
import PreambleModal from '../PreambleModal'

const CHECKIN_MOODS = ['😀', '🙂', '😐', '😔', '😢']

/** consecutive check-in days, counting today (or yesterday if today isn't done yet) */
function checkInStreak(checkins: { date: string }[]): number {
  const set = new Set(checkins.map((c) => c.date))
  const d = new Date()
  if (!set.has(d.toISOString().slice(0, 10))) d.setDate(d.getDate() - 1) // grace: streak alive if yesterday done
  let n = 0
  for (;;) {
    const iso = d.toISOString().slice(0, 10)
    if (!set.has(iso)) break
    n++
    d.setDate(d.getDate() - 1)
  }
  return n
}

export default function Home({ onSos, onNavigate }: { onSos: () => void; onNavigate?: (s: 'profile') => void }) {
  const { t, lang } = useI18n()
  const { state, relapse, logCraving, addCheckIn, markCelebrated } = useStore()
  const auth = useAuth()
  const profile = state.profile
  const [relapseOpen, setRelapseOpen] = useState(false)
  const [relapseDate, setRelapseDate] = useState(todayIso())
  const [toast, setToast] = useState<string | null>(null)
  const [sourceId, setSourceId] = useState(MEDITATION_SOURCES[0].id)
  const [showReflection, setShowReflection] = useState(false)
  const [celebDays, setCelebDays] = useState<number | null>(null)
  const [stepsOpen, setStepsOpen] = useState(false)
  const [preambleOpen, setPreambleOpen] = useState(false)

  const src = meditationSource(sourceId)
  const med = useMemo(() => meditationFor(sourceId, new Date()), [sourceId])

  if (!profile) return null

  const counting = profile.sobrietyStart !== null
  const days = counting ? daysSince(profile.sobrietyStart!) : 0
  const best = Math.max(profile.bestStreakDays, days)
  const next = useMemo(() => {
    const maxM = MILESTONES[MILESTONES.length - 1].days // 1000
    if (counting && days >= maxM) {
      // peste 1000: următoarea bornă dinamică, la fiecare +250 de zile — niciodată „încă -X”
      return { emoji: '🚀', days: maxM + 250 * (Math.floor((days - maxM) / 250) + 1) }
    }
    return nextMilestone(days)
  }, [counting, days])
  const current = milestoneFor(days)
  const progress = counting ? Math.min(100, Math.round((days / next.days) * 100)) : 0

  const today = todayIso()
  const todayCheck = state.checkins.find((c) => c.date === today)
  const streak = checkInStreak(state.checkins)

  // celebrate any newly reached milestone — even if the app wasn't opened on that day.
  // ALL missed milestones are marked at once (otherwise each refresh would
  // re-celebrate the next-lower one); only the highest one gets the party.
  useEffect(() => {
    if (!counting) return
    const missed = MILESTONES.filter(
      (m) => m.days <= days && !(profile.celebrated ?? []).includes(m.days),
    )
    if (missed.length > 0) {
      markCelebrated(missed.map((m) => m.days))
      setCelebDays(missed[missed.length - 1].days)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [days])

  const doRelapse = () => {
    relapse(relapseDate)
    setRelapseOpen(false)
    setToast(t('home.checkinDone'))
    window.setTimeout(() => setToast(null), 2500)
  }

  const doLog = () => {
    logCraving()
    setToast(t('sos.logDone'))
    window.setTimeout(() => setToast(null), 2500)
  }

  const multiSource = MEDITATION_SOURCES.filter((s) => s.items.length > 0).length > 1
  const [nudgeHidden, setNudgeHidden] = useState(() => {
    try {
      return localStorage.getItem('aa-nudge-hidden') === '1'
    } catch {
      return false
    }
  })
  const showNudge = auth.enabled && !auth.user && state.journal.length > 0 && !nudgeHidden

  return (
    <div className="screen home">
      <div className="home-grid">
        <div className="home-col">
          {counting ? (            <div className="counter-card">
              <div className="counter-days">{days}</div>
              <div className="counter-label">
                {days === 1 ? (lang === 'ro' ? 'zi sobru' : 'day sober') : t('home.days')}
              </div>
              {current && (
                <div className="counter-badge">
                  {current.emoji} {current.days} {t(current.days === 1 ? 'misc.day' : 'misc.days')}
                </div>
              )}
            </div>
          ) : (
            <div className="counter-card muted">
              <div className="counter-label big">{t('home.notCounting')}</div>
              <p className="ob-body">{t('home.notCountingBody')}</p>
            </div>
          )}

          {showNudge && (
            <div className="card backup-nudge">
              <div className="row-between">
                <div className="card-title" style={{ margin: 0 }}>
                  💾 {t('nudge.title')}
                </div>
                <button
                  className="link"
                  onClick={() => {
                    try {
                      localStorage.setItem('aa-nudge-hidden', '1')
                    } catch {
                      /* ignore */
                    }
                    setNudgeHidden(true)
                  }}
                >
                  ✕
                </button>
              </div>
              <p className="dim small">{t('nudge.body')}</p>
              <button className="btn primary full" onClick={() => onNavigate?.('profile')}>
                {t('nudge.cta')}
              </button>
            </div>
          )}

          {counting && (
            <>
              <div className="stats-grid single">
                <div className="stat">
                  <div className="stat-value">{best}</div>
                  <div className="stat-label">{t('home.bestStreak')}</div>
                </div>
              </div>

              <div className="milestone-progress card">
                <div className="row-between">
                  <span>
                    {next.emoji} {t('home.nextMilestone')} — {next.days} {t(next.days === 1 ? 'misc.day' : 'misc.days')}
                  </span>
                  <span className="dim">
                    {next.days - days === 1 ? t('home.dayToGo') : t('home.daysToGo', { n: next.days - days })}
                  </span>
                </div>
                <div className="progress">
                  <div className="progress-fill" style={{ width: `${progress}%` }} />
                </div>
              </div>

              <div className="card checkin">
                <div className="card-title">{t('home.checkin.title')}</div>
                {todayCheck ? (
                  <div className="checkin-done">
                    {t('home.checkin.done')} · {todayCheck.mood}
                    {streak >= 2 && <span className="checkin-streak"> 🔥 {streak} {t('home.checkin.streak')}</span>}
                  </div>
                ) : (
                  <>
                    <p className="dim small">{t('home.checkin.body')}</p>
                    <div className="mood-row">
                      {CHECKIN_MOODS.map((m) => (
                        <button
                          key={m}
                          className="mood"
                          onClick={() => {
                            addCheckIn(m)
                            setToast(t('home.checkin.thanks'))
                            window.setTimeout(() => setToast(null), 2500)
                          }}
                          aria-label={m}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </>
          )}
        </div>

        <div className="home-col">
          {med && (
            <div className="card meditation">
              <div className="row-between">
                <span className="dim small">{t('journ.meditation.title')} · {med.source}</span>
                <a className="link" href={src.link} target="_blank" rel="noreferrer">
                  ↗
                </a>
              </div>
              <div className="med-title">{med.title}</div>
              <blockquote className="med-quote">„{med.quote}”</blockquote>
              {showReflection && <p className="med-text">{med.text}</p>}
              <div className="row-between">
                {med.text ? (
                  <button className="link" onClick={() => setShowReflection((v) => !v)}>
                    {showReflection ? '— cugetarea' : '+ cugetarea'}
                  </button>
                ) : (
                  <span />
                )}
              </div>
              {multiSource && (
                <div className="choice-list horizontal">
                  {MEDITATION_SOURCES.filter((s) => s.items.length > 0).map((s) => (
                    <button
                      key={s.id}
                      className={`choice ${sourceId === s.id ? 'active' : ''}`}
                      onClick={() => {
                        setSourceId(s.id)
                        setShowReflection(false)
                      }}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="action-row">
            <button className="btn sos" onClick={onSos}>
              🚨 {t('home.sos')}
            </button>
            <button className="btn ghost" onClick={doLog}>
              ✍️ {t('sos.logCraving')}
            </button>
          </div>

          <div className="badge-grid card">
            <div className="card-title">{t('home.badges')}</div>
            <div className="badges">
              {MILESTONES.map((m) => {
                const unlocked = counting && days >= m.days
                return (
                  <div key={m.days} className={`badge ${unlocked ? 'unlocked' : 'locked'}`} title={`${m.days} ${t('misc.days')}`}>
                    <span className="badge-emoji">{unlocked ? m.emoji : '🔒'}</span>
                    <span className="badge-days">{m.days}</span>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="action-row">
            <button className="btn ghost" onClick={() => setStepsOpen(true)}>
              📖 {t('res.steps')}
            </button>
            <button className="btn ghost" onClick={() => setPreambleOpen(true)}>
              📜 {t('prof.preamble')}
            </button>
          </div>
        </div>
      </div>

      <div className="row-between subtle-actions">
        {counting && (
          <button className="link danger" onClick={() => setRelapseOpen(true)}>
            {t('home.relapse')}
          </button>
        )}
      </div>

      {toast && <div className="toast">{toast}</div>}

      {stepsOpen && <StepsModal onClose={() => setStepsOpen(false)} />}

      {preambleOpen && <PreambleModal onClose={() => setPreambleOpen(false)} />}

      {celebDays !== null && (
        <Celebration
          days={celebDays}
          emoji={MILESTONES.find((m) => m.days === celebDays)?.emoji ?? '🏆'}
          onClose={() => setCelebDays(null)}
          onSaved={() => {
            setCelebDays(null)
            setToast(t('celeb.saved'))
            window.setTimeout(() => setToast(null), 2500)
          }}
        />
      )}

      {relapseOpen && (
        <div className="modal-overlay" onClick={() => setRelapseOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>{t('home.relapse')}</h3>
            <p className="ob-body">{t('home.relapseConfirm')}</p>
            <label className="field">
              <span>{t('home.relapsePick')}</span>
              <input type="date" className="input" value={relapseDate} max={todayIso()} onChange={(e) => setRelapseDate(e.target.value)} />
            </label>
            <div className="modal-actions">
              <button className="btn ghost" onClick={() => setRelapseOpen(false)}>
                {t('home.relapseCancel')}
              </button>
              <button className="btn primary" onClick={doRelapse}>
                {t('home.relapseOk')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
