import { useMemo } from 'react'
import { useI18n } from '../../i18n'
import { useStore } from '../../lib/store'

function Confetti() {
  const pieces = useMemo(
    () =>
      Array.from({ length: 42 }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.9,
        dur: 2.2 + Math.random() * 1.4,
        color: ['#ffc857', '#6ee7a8', '#ff8a5c', '#c4a5ff', '#5fd4e0'][i % 5],
        rot: Math.random() * 360,
      })),
    [],
  )
  return (
    <div className="confetti" aria-hidden>
      {pieces.map((p, i) => (
        <i
          key={i}
          style={{
            left: `${p.left}%`,
            background: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.dur}s`,
            transform: `rotate(${p.rot}deg)`,
          }}
        />
      ))}
    </div>
  )
}

/** Shared-card image generated on canvas: moon, day count, app name. */
async function buildCard(days: number): Promise<Blob | null> {
  const W = 1200
  const H = 630
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  const css = getComputedStyle(document.documentElement)
  const v = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback

  const bg = v('--bg', '#0b1220')
  const card = v('--card', '#16233c')
  const accent = v('--accent', '#ffc857')
  const text = v('--text', '#e8eefc')
  const dim = v('--dim', '#8ba0c4')

  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)
  // card panel
  const pad = 44
  ctx.fillStyle = card
  if (ctx.roundRect) {
    ctx.beginPath()
    ctx.roundRect(pad, pad, W - pad * 2, H - pad * 2, 36)
    ctx.fill()
  } else {
    ctx.fillRect(pad, pad, W - pad * 2, H - pad * 2)
  }
  // moon
  ctx.beginPath()
  ctx.arc(W / 2, 170, 62, 0, Math.PI * 2)
  ctx.fillStyle = accent
  ctx.fill()
  ctx.beginPath()
  ctx.arc(W / 2 + 26, 154, 52, 0, Math.PI * 2)
  ctx.fillStyle = card
  ctx.fill()
  // number + label
  ctx.textAlign = 'center'
  ctx.fillStyle = accent
  ctx.font = '900 190px system-ui, sans-serif'
  ctx.fillText(String(days), W / 2, 400)
  ctx.fillStyle = dim
  ctx.font = '600 40px system-ui, sans-serif'
  ctx.fillText('zile sobru · days sober', W / 2, 470)
  ctx.fillStyle = text
  ctx.font = '800 44px system-ui, sans-serif'
  ctx.fillText('🌙 Sober Path', W / 2, 550)

  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
}

export default function Celebration({ days, emoji, onClose, onSaved }: { days: number; emoji: string; onClose: () => void; onSaved: () => void }) {
  const { t, lang } = useI18n()
  const { addJournal } = useStore()

  const share = async () => {
    const blob = await buildCard(days)
    if (!blob) return
    const file = new File([blob], `sober-path-${days}-zile.png`, { type: 'image/png' })
    try {
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: t('celeb.days', { n: days }),
          text: t('celeb.body'),
        })
        return
      }
      // fallback: download
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = file.name
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      /* user cancelled share — fine */
    }
  }

  return (
    <div className="celebration">
      <Confetti />
      <div className="celeb-card">
        <button className="celeb-close" onClick={onClose} aria-label="close">
          ✕
        </button>
        <div className="celeb-emoji">{emoji}</div>
        <h1>{t('celeb.days', { n: days })}</h1>
        <p className="ob-body">{t('celeb.body')}</p>
        <div className="action-row">
          <button
            className="btn ghost"
            onClick={() => {
              addJournal('🎉', `${emoji} ${days} ${lang === 'ro' ? 'zile sobru' : 'days sober'}!`, 'free')
              onSaved()
            }}
          >
            {t('celeb.saveJournal')}
          </button>
          <button className="btn primary" onClick={() => void share()}>
            {t('celeb.share')} 🎉
          </button>
        </div>
      </div>
    </div>
  )
}
