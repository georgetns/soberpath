import { useState } from 'react'
import { useI18n } from '../../i18n'
import { STEPS } from '../../data/steps'
import { HELPLINES } from '../../data/helplines'
import type { TranslationKey } from '../../i18n'

export default function Resources() {
  const { t, lang } = useI18n()
  const [openStep, setOpenStep] = useState<number | null>(null)

  return (
    <div className="screen">
      <h2 className="screen-title">{t('res.title')}</h2>

      <div className="card medical">
        <div className="card-title">{t('res.medical')}</div>
        <p>{t('res.medicalBody')}</p>
        <a className="btn danger full" href="tel:112">
          📞 112
        </a>
      </div>

      <div className="card">
        <div className="card-title">
          {t('res.steps')} <span className="dim small">—{t('res.stepsBody')}</span>
        </div>
        <div className="steps-list">
          {STEPS.map((s) => {
            const full = lang === 'ro' ? s.ro : s.en
            const open = openStep === s.n
            return (
              <button key={s.n} className={`step-item ${open ? 'open' : ''}`} onClick={() => setOpenStep(open ? null : s.n)}>
                <span className="step-n">{s.n}</span>
                <span className="step-text">{open ? full : full.slice(0, 90) + (full.length > 90 ? '…' : '')}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="card">
        <div className="card-title">{t('res.help')}</div>
        <div className="helpline-list">
          {HELPLINES.map((h) => (
            <div key={h.labelKey} className="helpline">
              <div className="helpline-label">{t(h.labelKey as TranslationKey)}</div>
              <div className="dim small">{t(h.detailKey as TranslationKey)}</div>
              {h.tel && (
                <a className="btn danger" href={`tel:${h.tel}`}>
                  📞 {h.tel}
                </a>
              )}
              {h.href && (
                <a className="btn ghost" href={h.href} target="_blank" rel="noreferrer">
                  ↗ {h.href.replace('https://', '')}
                </a>
              )}
            </div>
          ))}
        </div>
      </div>

      <p className="dim small disclaimer">{t('res.disclaimer')}</p>
    </div>
  )
}
