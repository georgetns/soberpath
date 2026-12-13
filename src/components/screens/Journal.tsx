import { useMemo, useState } from 'react'
import { useI18n, type TranslationKey } from '../../i18n'
import { useStore } from '../../lib/store'
import type { JournalType } from '../../lib/types'

const MOODS = ['🙂', '😊', '😐', '😔', '😠', '😢', '🤯', '🌙']

const TYPES: { id: JournalType; icon: string; labelKey: TranslationKey; promptKey: TranslationKey }[] = [
  { id: 'free', icon: '✍️', labelKey: 'journ.type.free', promptKey: 'journ.placeholder' },
  { id: 'gratitude', icon: '🙏', labelKey: 'journ.type.gratitude', promptKey: 'journ.prompt.gratitude' },
  { id: 'intent', icon: '🎯', labelKey: 'journ.type.intent', promptKey: 'journ.prompt.intent' },
  { id: 'evening', icon: '🌆', labelKey: 'journ.type.evening', promptKey: 'journ.prompt.evening' },
]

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

  const [type, setType] = useState<JournalType>('free')
  const [mood, setMood] = useState('🙂')
  const [text, setText] = useState('')
  const [filter, setFilter] = useState<'all' | JournalType>('all')
  const [wave, setWave] = useState(false)

  const activeType = TYPES.find((x) => x.id === type)!

  const save = () => {
    addJournal(mood, text, type)
    setText('')
    if (type === 'gratitude') {
      setWave(true)
      window.setTimeout(() => setWave(false), 2600)
    }
  }

  const entries = useMemo(
    () =>
      [...state.journal]
        .filter((e) => (filter === 'all' ? true : e.type === filter))
        .sort((a, b) => b.createdAt - a.createdAt),
    [state.journal, filter],
  )

  return (
    <div className="screen">
      <h2 className="screen-title">{t('journ.title')}</h2>

      <div className="card">
        <div className="choice-list horizontal wrap">
          {TYPES.map((ty) => (
            <button
              key={ty.id}
              className={`choice ${type === ty.id ? 'active' : ''}`}
              onClick={() => setType(ty.id)}
            >
              {ty.icon} {t(ty.labelKey)}
            </button>
          ))}
        </div>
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
          placeholder={t(activeType.promptKey)}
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

      <div className="choice-list horizontal wrap">
        <button className={`choice ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>
          {t('journ.filter.all')}
        </button>
        {TYPES.map((ty) => (
          <button
            key={ty.id}
            className={`choice ${filter === ty.id ? 'active' : ''}`}
            onClick={() => setFilter(ty.id)}
          >
            {ty.icon} {t(ty.labelKey)}
          </button>
        ))}
      </div>

      {wave && (
        <div className="wave-overlay" aria-hidden>
          <div className="wave-items">
            {['🙏', '✨', '💛', '🌙', '🙏', '✨'].map((e, i) => (
              <span key={i} style={{ left: `${12 + i * 14}%`, animationDelay: `${i * 0.18}s` }}>
                {e}
              </span>
            ))}
          </div>
          <div className="wave-text">{t('journ.wave')}</div>
        </div>
      )}

      {entries.length === 0 ? (
        <div className="empty">{state.journal.length === 0 ? t('journ.empty') : t('journ.filterEmpty')}</div>
      ) : (
        <div className="journal-list">
          {entries.map((e) => {
            const ty = TYPES.find((x) => x.id === e.type) ?? TYPES[0]
            return (
              <div key={e.id} className="card journal-entry">
                <div className="row-between">
                  <span className="dim small">{DateKey(e.date, lang)}</span>
                  <div className="row-gap">
                    <span className={`journal-type-tag ${e.type !== 'free' ? 'accent' : ''}`}>
                      {ty.icon} {t(ty.labelKey)}
                    </span>
                    <span className="mood-display">{e.mood}</span>
                    <button className="link danger" onClick={() => deleteJournal(e.id)}>
                      ✕
                    </button>
                  </div>
                </div>
                <p className="post-text">{e.text}</p>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
