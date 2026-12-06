import { useState } from 'react'
import { useI18n } from '../../i18n'
import { useStore } from '../../lib/store'
import { isoToHuman } from '../../lib/time'

export default function Profile() {
  const { t, lang, setLang } = useI18n()
  const { state, updateProfile, exportData, resetAll, backendKind } = useStore()
  const profile = state.profile
  const [saved, setSaved] = useState(false)

  if (!profile) return null

  const flash = () => {
    setSaved(true)
    window.setTimeout(() => setSaved(false), 1500)
  }

  const confirmReset = async () => {
    if (window.confirm(t('prof.resetConfirm'))) {
      await resetAll()
    }
  }

  return (
    <div className="screen">
      <h2 className="screen-title">{t('prof.title')}</h2>

      <div className="card">
        <div className="dim small">
          {t('prof.memberSince')} {isoToHuman(new Date(profile.createdAt).toISOString().slice(0, 10), lang)} ·{' '}
          {profile.id.slice(0, 8)}…
        </div>
        <label className="field">
          <span>{t('prof.nickname')}</span>
          <input
            className="input"
            value={profile.nickname}
            maxLength={24}
            onChange={(e) => updateProfile({ nickname: e.target.value })}
            onBlur={flash}
          />
        </label>

        <label className="field">
          <span>{t('prof.sobrietyStart')}</span>
          <input
            type="date"
            className="input"
            value={profile.sobrietyStart ?? ''}
            onChange={(e) => updateProfile({ sobrietyStart: e.target.value || null })}
            onBlur={flash}
          />
        </label>

        <div className="field-row">
          <label className="field grow">
            <span>{t('prof.dailySpend')}</span>
            <input
              type="number"
              min={0}
              className="input"
              value={profile.dailySpend}
              onChange={(e) => updateProfile({ dailySpend: Math.max(0, Number(e.target.value) || 0) })}
              onBlur={flash}
            />
          </label>
          <label className="field">
            <span>{t('prof.currency')}</span>
            <select className="input" value={profile.currency} onChange={(e) => updateProfile({ currency: e.target.value as 'RON' })}>
              <option value="RON">RON</option>
              <option value="EUR">EUR</option>
              <option value="USD">USD</option>
            </select>
          </label>
        </div>

        <div className="field">
          <span>{t('prof.language')}</span>
          <div className="choice-list horizontal">
            <button className={`choice ${lang === 'ro' ? 'active' : ''}`} onClick={() => setLang('ro')}>
              🇷🇴 Română
            </button>
            <button className={`choice ${lang === 'en' ? 'active' : ''}`} onClick={() => setLang('en')}>
              🇬🇧 English
            </button>
          </div>
        </div>

        {saved && <div className="dim small">✅ {t('prof.saved')}</div>}
      </div>

      <div className="card">
        <div className="card-title">{t('prof.cravings')}</div>
        <p className="dim small">{t('prof.cravingsBody')}</p>
        <div className="stat">
          <div className="stat-value">{state.cravings.length}</div>
        </div>
      </div>

      <div className="action-row">
        <button className="btn ghost grow" onClick={exportData}>
          ⬇️ {t('prof.export')}
        </button>
      </div>
      <button className="link danger" onClick={() => void confirmReset()}>
        {t('prof.resetAll')}
      </button>

      <p className="dim small disclaimer">{t('app.localMode')} · backend: {backendKind}</p>
    </div>
  )
}
