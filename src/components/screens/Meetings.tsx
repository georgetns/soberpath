import { useMemo, useState } from 'react'
import { useI18n } from '../../i18n'
import { getBackend } from '../../lib/backend'
import { SEED_MEETINGS, mapsUrl, type Meeting } from '../../data/meetings'
import { startOfToday } from '../../lib/time'

const DAY_NAMES_RO = ['Duminică', 'Luni', 'Marți', 'Miercuri', 'Joi', 'Vineri', 'Sâmbătă']
const DAY_NAMES_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export default function Meetings() {
  const { t, lang } = useI18n()
  const [city, setCity] = useState('all')
  const [todayOnly, setTodayOnly] = useState(false)

  // v0.1: static seed data. When a remote backend is connected, this comes from
  // getBackend().getMeetings() instead.
  const all = useMemo<Meeting[]>(() => {
    void getBackend
    return SEED_MEETINGS
  }, [])

  const cities = useMemo(() => [...new Set(all.map((m) => m.city))].sort(), [all])

  const filtered = useMemo(() => {
    const todayDow = new Date(startOfToday()).getDay()
    return all
      .filter((m) => (city === 'all' ? true : m.city === city))
      .filter((m) => (todayOnly ? m.weekday === todayDow : true))
      .sort((a, b) => a.weekday - b.weekday || a.time.localeCompare(b.time))
  }, [all, city, todayOnly])

  const dayName = (wd: number) => (lang === 'ro' ? DAY_NAMES_RO : DAY_NAMES_EN)[wd]

  return (
    <div className="screen">
      <h2 className="screen-title">{t('meet.title')}</h2>
      <div className="notice">⚠️ {t('meet.verifyNote')}</div>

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
      </div>

      {filtered.length === 0 ? (
        <div className="empty">{t('meet.none')}</div>
      ) : (
        <div className="meeting-list">
          {filtered.map((m) => (
            <div key={m.id} className="meeting card">
              <div className="meeting-when">
                <div className="meeting-day">{dayName(m.weekday)}</div>
                <div className="meeting-time">{m.time}</div>
              </div>
              <div className="meeting-info">
                <div className="meeting-name">
                  {m.name} {m.online && <span className="tag">{t('meet.online')}</span>}
                </div>
                <div className="dim">
                  {m.city} · {m.address} · {m.lang.toUpperCase()}
                </div>
                <a className="link" href={mapsUrl(m)} target="_blank" rel="noreferrer">
                  🗺️ {t('meet.openMaps')}
                </a>
              </div>
            </div>
          ))}
        </div>
      )}

      <a className="btn ghost full" href="https://aa-romania.ro" target="_blank" rel="noreferrer">
        {t('meet.aaSite')} ↗
      </a>
    </div>
  )
}
