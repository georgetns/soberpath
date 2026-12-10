import { useMemo, useState } from 'react'
import { useI18n } from '../../i18n'
import { useStore } from '../../lib/store'
import { MEDITATION_SOURCES, meditationFor, meditationSource } from '../../data/meditations'

const MOODS = ['🙂', '😊', '😐', '😔', '😠', '😢', '🤯', '🌙']

function DateKey(iso: string, lang: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString(lang === 'ro' ? 'ro-RO' : 'en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
}

export default function Journal() {
  const { t, lang } = useI18n()
  const { state, addJournal, deleteJournal } = useStore()
  const [sourceId, setSourceId] = useState(MEDITATION_SOURCES[0].id)
  const src = meditationSource(sourceId)
  const med = useMemo(() => meditationFor(sourceId, new Date()), [sourceId])

  const [mood, setMood] = useState('🙂')
  const [text, setText] = useState('')
  const [showReflection, setShowReflection] = useState(false)

  const save = () => {
    addJournal(mood, text)
    setText('')
  }

  const entries = useMemo(
    () => [...state.journal].sort((a, b) => b.createdAt - a.createdAt),
    [state.journal],
  )

  return (
    <div className="screen">
      <h2 className="screen-title">{t('journ.title')}</h2>

      {MEDITATION_SOURCES.filter((s) => s.items.length > 0).length > 1 && (
        <div className="choice-list horizontal">
          {MEDITATION_SOURCES.map((s) => (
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

      <div className="card meditation">
        {med ? (
          <>
            <div className="dim small">{t('journ.meditation.title')} · {med.source}</div>
            <div className="med-title">{med.title}</div>
            <blockquote className="med-quote">„{med.quote}”</blockquote>
            {showReflection && <p className="med-text">{med.text}</p>}
            {med.text && (
              <button className="link" onClick={() => setShowReflection((v) => !v)}>
                {showReflection ? '— cugetarea' : '+ cugetarea'}
              </button>
            )}
            <div className="row-between">
              <a className="link" href={src.link} target="_blank" rel="noreferrer">
                {t('journ.meditation.open')} ↗
              </a>
            </div>
          </>
        ) : (
          <div className="dim small">
            {t('journ.meditation.unavailable')} (<a className="link" href={src.link} target="_blank" rel="noreferrer">{src.link.replace('https://', '')}</a>)
          </div>
        )}
      </div>

      <div className="card">
        <div className="card-title">{t('journ.write')}</div>
        <div className="mood-row">
          {MOODS.map((m) => (
            <button
              key={m}
              className={`mood ${mood === m ? 'active' : ''}`}
              onClick={() => setMood(m)}
              aria-label={m}
            >
              {m}
            </button>
          ))}
        </div>
        <textarea
          className="composer-input"
          rows={4}
          maxLength={2000}
          placeholder={t('journ.placeholder')}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <div className="row-between">
          <span className="dim small">{text.length}/2000</span>
          <button className="btn primary" disabled={!text.trim()} onClick={save}>
            {t('journ.save')}
          </button>
        </div>
      </div>

      {entries.length === 0 ? (
        <div className="empty">{t('journ.empty')}</div>
      ) : (
        <div className="journal-list">
          {entries.map((e) => (
            <div key={e.id} className="card journal-entry">
              <div className="row-between">
                <span className="dim small">{DateKey(e.date, lang)}</span>
                <div className="row-gap">
                  <span className="mood-display">{e.mood}</span>
                  <button className="link danger" onClick={() => deleteJournal(e.id)}>
                    ✕
                  </button>
                </div>
              </div>
              <p className="post-text">{e.text}</p>
            </div>
          ))}
        </div>
      )}

      <p className="dim small disclaimer">{t('journ.sourceNote')} AA România: alcooliciianonimi.ro · Sf. Dimitrie: sfdimitrie.ro</p>
    </div>
  )
}
