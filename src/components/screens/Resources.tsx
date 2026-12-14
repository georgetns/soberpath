import { useI18n } from '../../i18n'
import { HELPLINES } from '../../data/helplines'
import StepsList from '../StepsList'
import type { TranslationKey } from '../../i18n'

export default function Resources() {
  const { t } = useI18n()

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
        <StepsList />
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
