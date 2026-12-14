import { useState } from 'react'
import { useI18n } from '../i18n'
import { STEPS } from '../data/steps'

/** The 12 Steps accordion — shared by the Resources screen and the Home modal. */
export default function StepsList() {
  const { lang } = useI18n()
  const [openStep, setOpenStep] = useState<number | null>(null)

  return (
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
  )
}
