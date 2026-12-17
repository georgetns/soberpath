import { useCallback, useEffect, useMemo, useState } from 'react'
import { useI18n } from '../../i18n'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../lib/auth'
import { fetchVotes, voteCenter, unvoteCenter } from '../../lib/votes'
import { AA_SITE, allMeetings, meetingCities, mapsQuery, phonesOf, type Meeting } from '../../data/meetings'
import { CENTERS_SOURCE, mapsQuery as centerMaps, RECOVERY_CENTERS, type RecoveryCenter } from '../../data/recovery-centers'
import { startOfToday } from '../../lib/time'
import type { ScreenId } from '../BottomNav'

const DAY_NAMES_RO = ['Duminică', 'Luni', 'Marți', 'Miercuri', 'Joi', 'Vineri', 'Sâmbătă']
const DAY_NAMES_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export default function Meetings({ onNavigate }: { onNavigate?: (s: ScreenId) => void }) {
  const { t, lang } = useI18n()
  const [tab, setTab] = useState<'aa' | 'centers'>('aa')
  const [city, setCity] = useState('all')
  const [todayOnly, setTodayOnly] = useState(false)
  const [onlineOnly, setOnlineOnly] = useState(false)

  const meetings = useMemo(() => allMeetings(), [])
  const cities = useMemo(() => meetingCities(), [])

  const filtered = useMemo(() => {
    const todayDow = new Date(startOfToday()).getDay()
    return meetings
      .filter((m) => (city === 'all' ? true : m.city === city))
      .filter((m) => (todayOnly ? m.slot.day === todayDow : true))
      .filter((m) => (onlineOnly ? m.online : true))
  }, [meetings, city, todayOnly, onlineOnly])

  const dayName = (wd: number) => (lang === 'ro' ? DAY_NAMES_RO : DAY_NAMES_EN)[wd]
  const onlineCount = meetings.filter((m) => m.online).length

  return (
    <div className="screen">
      <h2 className="screen-title">{t('meet.title')}</h2>

      <div className="choice-list horizontal">
        <button className={`choice ${tab === 'aa' ? 'active' : ''}`} onClick={() => setTab('aa')}>
          📍 {t('meet.tabAA')}
        </button>
        <button className={`choice ${tab === 'centers' ? 'active' : ''}`} onClick={() => setTab('centers')}>
          🏥 {t('meet.tabCenters')}
        </button>
      </div>

      {tab === 'aa' ? (
        <>
          <div className="notice">
            ⚠️ {t('meet.sourceNote')} · {meetings.length} {t('meet.countWeekly')} · {onlineCount} {t('meet.countOnline')}
          </div>

          <div className="filter-row">
            <select className="input" value={city} onChange={(e) => setCity(e.target.value)}>
              <option value="all">
                {t('meet.city')}: {t('meet.all')}
              </option>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <button className={`btn ghost ${todayOnly ? 'active' : ''}`} onClick={() => setTodayOnly((v) => !v)}>
              {t('meet.today')}
            </button>
            <button className={`btn ghost ${onlineOnly ? 'active' : ''}`} onClick={() => setOnlineOnly((v) => !v)}>
              💻 {t('meet.online')}
            </button>
          </div>

          {filtered.length === 0 ? (
            <div className="empty">{t('meet.none')}</div>
          ) : (
            <div className="meeting-list">
              {filtered.map((m) => (
                <MeetingCard key={`${m.id}-${m.slot.day}-${m.slot.time}`} m={m} dayName={dayName} />
              ))}
            </div>
          )}

          <a className="btn ghost full" href={AA_SITE} target="_blank" rel="noreferrer">
            {t('meet.aaSite')} ↗
          </a>
        </>
      ) : (
        <CentersTab onNavigate={onNavigate} />
      )}
    </div>
  )
}

function CentersTab({ onNavigate }: { onNavigate?: (s: ScreenId) => void }) {
  const { t, lang } = useI18n()
  const auth = useAuth()
  const user = auth.user
  const centers = useMemo(() => RECOVERY_CENTERS, [])
  const [votes, setVotes] = useState<{ counts: Record<string, number>; mine: Set<string> }>({
    counts: {},
    mine: new Set(),
  })

  const refreshVotes = useCallback(async () => {
    try {
      setVotes(await fetchVotes(user?.id ?? null))
    } catch {
      /* transient */
    }
  }, [user])

  useEffect(() => {
    void refreshVotes()
    const sb = supabase
    if (!sb) return
    // voturile apar/se schimbă live la toți
    const channel = sb
      .channel('center-votes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'center_votes' }, () => void refreshVotes())
      .subscribe()
    return () => {
      void sb.removeChannel(channel)
    }
  }, [refreshVotes])

  const toggleVote = async (c: RecoveryCenter) => {
    if (!user) {
      onNavigate?.('profile')
      return
    }
    const voted = votes.mine.has(c.id)
    // optimist
    setVotes((v) => {
      const counts = { ...v.counts }
      const mine = new Set(v.mine)
      if (voted) {
        counts[c.id] = Math.max(0, (counts[c.id] ?? 1) - 1)
        mine.delete(c.id)
      } else {
        counts[c.id] = (counts[c.id] ?? 0) + 1
        mine.add(c.id)
      }
      return { counts, mine }
    })
    try {
      if (voted) await unvoteCenter(c.id, user.id)
      else await voteCenter(c.id, user.id)
    } catch {
      await refreshVotes()
    }
  }

  return (
    <>
      <div className="notice">
        ℹ️ {t('cent.sourceNote')} · {centers.length} {lang === 'ro' ? 'centre' : 'centers'}
      </div>

      <div className="meeting-list">
        {centers.map((c) => (
          <CenterCard
            key={c.id}
            c={c}
            count={votes.counts[c.id] ?? 0}
            voted={votes.mine.has(c.id)}
            onToggle={() => void toggleVote(c)}
          />
        ))}
      </div>

      <a className="btn ghost full" href={CENTERS_SOURCE} target="_blank" rel="noreferrer">
        {t('cent.sourceLink')} ↗
      </a>
    </>
  )
}

const KIND_LABEL: Record<RecoveryCenter['kind'], { ro: string; en: string }> = {
  rezidential: { ro: 'Rezidențial', en: 'Residential' },
  ambulatoriu: { ro: 'Ambulatoriu', en: 'Outpatient' },
  postcura: { ro: 'Post-cură', en: 'Aftercare' },
  preventie: { ro: 'Prevenție', en: 'Prevention' },
}

function CenterCard({
  c,
  count,
  voted,
  onToggle,
}: {
  c: RecoveryCenter
  count: number
  voted: boolean
  onToggle: () => void
}) {
  const { t, lang } = useI18n()
  return (
    <div className="meeting card">
      <div className="meeting-info">
        <div className="meeting-name">{c.name}</div>
        <div className="tags-row">
          <span className="tag">{KIND_LABEL[c.kind][lang]}</span>
          <span className="tag">{c.audience}</span>
        </div>
        <div className="dim">
          {c.city}
          {c.address ? ` · ${c.address}` : ''}
        </div>
        <div className="dim small">{c.description}</div>
        <button className={`react-btn ${voted ? 'reacted' : ''}`} onClick={onToggle} title={t('cent.vote')}>
          👍 {count} · {t('cent.vote')}
        </button>
        {c.phones.length > 0 && (
          <div className="meeting-phones">
            {c.phones.map((p) => (
              <a key={p} className="link" href={`tel:${p.replace(/\s/g, '')}`}>
                📞 {p}
              </a>
            ))}
          </div>
        )}
        <div className="meeting-phones">
          <a className="link" href={centerMaps(c)} target="_blank" rel="noreferrer">
            🗺️ {t('meet.openMaps')}
          </a>
          {c.website && (
            <a className="link" href={c.website} target="_blank" rel="noreferrer">
              🌐 {t('cent.website')}
            </a>
          )}
          {c.email && (
            <a className="link" href={`mailto:${c.email}`}>
              ✉️ {t('cent.email')}
            </a>
          )}
        </div>
      </div>
    </div>
  )
}

function MeetingCard({ m, dayName }: { m: Meeting; dayName: (d: number) => string }) {
  const { t, lang } = useI18n()
  const phones = phonesOf(m)
  // "18:00" — fixed hour; anything else ("sunați...", "17:00 (iarna) / 18:00 (vara)") is variable
  const isFixedTime = /^\d{1,2}[:.]\d{2}$/.test(m.slot.time)
  // for variable hours with times inside ("17:00 (iarna) / 18:00 (vara)") show the first one
  const firstTime = m.slot.time.match(/(\d{1,2}[:.]\d{2})/)?.[1]
  return (
    <div className="meeting card">
      <div className="meeting-when">
        <div className="meeting-day">{dayName(m.slot.day)}</div>
        {isFixedTime ? (
          <div className="meeting-time">{m.slot.time}</div>
        ) : firstTime ? (
          <div className="meeting-time" title={m.slot.time}>
            {firstTime}
            <span className="time-star">*</span>
          </div>
        ) : (
          <div className="meeting-time textual" title={m.slot.time}>
            📞 sună
          </div>
        )}
      </div>
      <div className="meeting-info">
        <div className="meeting-name">
          {m.name} {m.online && <span className="tag">{t('meet.online')}</span>}
        </div>
        {m.city !== 'Online' && (
          <div className="dim">
            {m.city} · {m.address}
          </div>
        )}
        {!isFixedTime && <div className="dim small meeting-time-note">* {m.slot.time}</div>}
        {m.note && <div className="dim small">ℹ️ {m.note}</div>}
        {m.online && m.link && (
          <div className="meeting-online">
            <a className="link" href={m.link} target="_blank" rel="noreferrer">
              🔗 {lang === 'ro' ? 'Intră în ședință (Zoom)' : 'Join the meeting (Zoom)'}
            </a>
            {m.password && <span className="tag">🔑 {lang === 'ro' ? 'parolă' : 'password'}: {m.password}</span>}
          </div>
        )}
        {phones.length > 0 && (
          <div className="meeting-phones">
            {phones.map((p) => (
              <a key={p} className="link" href={`tel:${p.replace(/\s/g, '')}`}>
                📞 {p}
              </a>
            ))}
          </div>
        )}
        {m.address && m.city !== 'Online' && (
          <a className="link" href={mapsQuery(m)} target="_blank" rel="noreferrer">
            🗺️ {t('meet.openMaps')}
          </a>
        )}
      </div>
    </div>
  )
}
