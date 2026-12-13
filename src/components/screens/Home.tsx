import { useMemo, useState } from 'react'
import { useI18n } from '../../i18n'
import { useStore } from '../../lib/store'
import { MILESTONES, milestoneFor, nextMilestone } from '../../data/milestones'
import { MEDITATION_SOURCES, meditationFor, meditationSource } from '../../data/meditations'
import { daysSince, todayIso } from '../../lib/time'

export default function Home({ onSos }: { onSos: () => void }) {
  const { t, lang } = useI18n()
  const { state, relapse, logCraving } = useStore()
  const profile = state.profile
  const [relapseOpen, setRelapseOpen] = useState(false)
  const [relapseDate, setRelapseDate] = useState(todayIso())
  const [toast, setToast] = useState<string | null>(null)
  const [sourceId, setSourceId] = useState(MEDITATION_SOURCES[0].id)
  const [showReflection, setShowReflection] = useState(false)

  const src = meditationSource(sourceId)
  const med = useMemo(() => meditationFor(sourceId, new Date()), [sourceId])

  if (!profile) return null

  const counting = profile.sobrietyStart !== null
  const days = counting ? daysSince(profile.sobrietyStart!) : 0
  const best = Math.max(profile.bestStreakDays, days)
  const next = nextMilestone(days)
  const current = milestoneFor(days)
  const progress = counting ? Math.min(100, Math.round((days / next.days) * 100)) : 0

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

  return (
    <div className="screen home">
      {counting ? (
        <div className="counter-card">
          <div className="counter-days">{days}</div>
          <div className="counter-label">
            {days === 1 ? (lang === 'ro' ? 'zi sobru' : 'day sober') : t('home.days')}
          </div>
          {current && (
            <div className="counter-badge">
              {current.emoji} {current.days} {t('misc.days')}
            </div>
          )}
        </div>
      ) : (
        <div className="counter-card muted">
          <div className="counter-label big">{t('home.notCounting')}</div>
          <p className="ob-body">{t('home.notCountingBody')}</p>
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
        </>
      )}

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

      <div className="row-between subtle-actions">
        {counting && (
          <button className="link danger" onClick={() => setRelapseOpen(true)}>
            {t('home.relapse')}
          </button>
        )}
      </div>

      {toast && <div className="toast">{toast}</div>}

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
