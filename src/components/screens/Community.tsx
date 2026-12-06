import { useState } from 'react'
import { useI18n } from '../../i18n'
import { useStore } from '../../lib/store'
import { timeAgo } from '../../lib/time'

export default function Community() {
  const { t, lang } = useI18n()
  const { state, addPost, reactToPost, backendKind } = useStore()
  const [text, setText] = useState('')

  const submit = () => {
    addPost(text)
    setText('')
  }

  return (
    <div className="screen">
      <h2 className="screen-title">{t('com.title')}</h2>

      {backendKind === 'local' && <div className="notice">ℹ️ {t('com.sampleNote')}</div>}

      <div className="composer card">
        <textarea
          className="composer-input"
          placeholder={t('com.composer.placeholder')}
          value={text}
          maxLength={500}
          rows={3}
          onChange={(e) => setText(e.target.value)}
        />
        <div className="row-between">
          <span className="dim small">{text.length}/500</span>
          <button className="btn primary" disabled={!text.trim()} onClick={submit}>
            {t('com.composer.post')}
          </button>
        </div>
      </div>

      {state.posts.length === 0 ? (
        <div className="empty">{t('com.empty')}</div>
      ) : (
        <div className="feed">
          {state.posts.map((p) => (
            <div key={p.id} className="post card">
              <div className="post-head">
                <span className="avatar">{p.authorNickname.slice(0, 2).toUpperCase()}</span>
                <span className="post-author">{p.authorNickname}</span>
                <span className="dim small">{timeAgo(p.createdAt, lang)}</span>
              </div>
              <p className="post-text">{p.text}</p>
              <button
                className={`react-btn ${p.reacted ? 'reacted' : ''}`}
                disabled={p.seed}
                onClick={() => reactToPost(p.id)}
              >
                👏 {p.reactions} · {t('com.solidarity')}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
