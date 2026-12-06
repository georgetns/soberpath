import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../../i18n'
import { useStore } from '../../lib/store'
import { timeAgo } from '../../lib/time'

export default function Chat() {
  const { t, lang } = useI18n()
  const { state, sendChat, backendKind } = useStore()
  const [text, setText] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [state.chat.length])

  const submit = () => {
    sendChat(text)
    setText('')
  }

  const profileId = state.profile?.id

  return (
    <div className="screen chat-screen">
      <h2 className="screen-title">{t('chat.title')}</h2>
      {backendKind === 'local' && <div className="notice">ℹ️ {t('chat.sampleNote')}</div>}

      <div className="chat-list">
        {state.chat.map((m) => {
          const mine = m.authorId === profileId
          return (
            <div key={m.id} className={`chat-msg ${mine ? 'mine' : ''}`}>
              {!mine && <div className="chat-author">{m.authorNickname}</div>}
              <div className="chat-bubble">{m.text}</div>
              <div className="dim small chat-time">{timeAgo(m.createdAt, lang)}</div>
            </div>
          )
        })}
        <div ref={bottomRef} />
      </div>

      <div className="chat-input-row">
        <input
          className="input"
          placeholder={t('chat.placeholder')}
          value={text}
          maxLength={300}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
        />
        <button className="btn primary" disabled={!text.trim()} onClick={submit}>
          {t('chat.send')}
        </button>
      </div>
    </div>
  )
}
