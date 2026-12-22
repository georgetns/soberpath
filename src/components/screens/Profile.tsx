import { useState, useRef, useEffect } from 'react'
import { useI18n } from '../../i18n'
import { useStore } from '../../lib/store'
import { isoToHuman } from '../../lib/time'
import { ensurePermission, notificationsSupported } from '../../lib/notify'
import AccountCard from '../AccountCard'
import PreambleModal from '../PreambleModal'
import PrivacyModal from '../PrivacyModal'
import BugReportModal from '../BugReportModal'
import ArticlesModal from '../ArticlesModal'
import { triggerInstall, isStandalone, isAppInstalled } from '../../lib/install'
import type { ScreenId } from '../BottomNav'

export default function Profile({ onNavigate }: { onNavigate: (s: ScreenId) => void }) {
  const { t, lang, setLang } = useI18n()
  const { state, updateProfile, exportData, importData, resetAll, backendKind } = useStore()
  const profile = state.profile
  const [saved, setSaved] = useState(false)
  const [preambleOpen, setPreambleOpen] = useState(false)
  const [privacyOpen, setPrivacyOpen] = useState(false)
  const [reportOpen, setReportOpen] = useState(false)
  const [articlesOpen, setArticlesOpen] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const [imported, setImported] = useState(false)
  const [alreadyInstalled, setAlreadyInstalled] = useState(false)
  const [showAndroidManual, setShowAndroidManual] = useState(false)
  const [cName, setCName] = useState('')
  const [cPhone, setCPhone] = useState('')

  // dacă PWA-ul e deja instalat pe telefon (Android), ascundem cardul — promptul nu mai există
  useEffect(() => {
    void isAppInstalled().then(setAlreadyInstalled)
  }, [])

  const doAndroidInstall = async () => {
    const outcome = await triggerInstall()
    if (outcome === 'unavailable') setShowAndroidManual(true)
  }

  const doImport = async (f: File) => {
    try {
      await importData(await f.text())
      setImported(true)
      window.setTimeout(() => setImported(false), 4000)
    } catch {
      window.alert(t('prof.importError'))
    }
  }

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

      <AccountCard />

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

      <div className="profile-actions-grid">
        <button className="btn ghost full" onClick={() => onNavigate('resources')}>
          📚 {t('prof.resources')}
        </button>
        <button className="btn ghost full" onClick={() => setPreambleOpen(true)}>
          📜 {t('prof.preamble')}
        </button>
        <button className="btn ghost full" onClick={() => setPrivacyOpen(true)}>
          🔒 {t('prof.privacy')}
        </button>
        <button className="btn ghost full" onClick={() => setReportOpen(true)}>
          🐛 {t('prof.report')}
        </button>
      </div>

      <button className="btn ghost full" onClick={() => setArticlesOpen(true)}>
        📰 {t('prof.articles')}
      </button>

      {!isStandalone() && !alreadyInstalled && (
        <div className="card">
          <div className="card-title">📲 {t('install.title')}</div>
          <button className="btn primary full" onClick={() => void doAndroidInstall()}>
            {t('install.android')}
          </button>
          <p className={`dim small ${showAndroidManual ? 'install-fallback-hot' : ''}`}>
            Android / Chrome: {t('install.androidFallback')}
          </p>
          <p className="dim small">Android / Chrome: {t('install.androidFallback')}</p>
          <div className="dim small">
            <strong>iOS / iPhone:</strong>
            <br />
            1. {t('install.ios1')}
            <br />
            2. {t('install.ios2')}
            <br />
            3. {t('install.ios3')}
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-title">👥 {t('prof.contacts')}</div>
        <p className="dim small">{t('prof.contactsBody')}</p>
        {(profile.emergencyContacts ?? []).map((c, i) => (
          <div key={i} className="row-between" style={{ marginBottom: 6 }}>
            <span className="small">👤 {c.name} · {c.phone}</span>
            <button
              className="link danger"
              onClick={() =>
                updateProfile({
                  emergencyContacts: (profile.emergencyContacts ?? []).filter((_, j) => j !== i),
                })
              }
            >
              ✕
            </button>
          </div>
        ))}
        <div className="field-row">
          <input
            className="input grow"
            placeholder={t('prof.contactName')}
            maxLength={30}
            value={cName}
            onChange={(e) => setCName(e.target.value)}
          />
          <input
            className="input grow"
            type="tel"
            placeholder={t('prof.contactPhone')}
            value={cPhone}
            onChange={(e) => setCPhone(e.target.value)}
          />
        </div>
        <button
          className="btn ghost full"
          disabled={!cName.trim() || !cPhone.trim()}
          onClick={() => {
            updateProfile({
              emergencyContacts: [
                ...(profile.emergencyContacts ?? []),
                { name: cName.trim(), phone: cPhone.trim() },
              ],
            })
            setCName('')
            setCPhone('')
          }}
        >
          {t('prof.contactAdd')}
        </button>
      </div>

      <div className="card">
        <div className="card-title">{t('prof.cravings')}</div>
        <p className="dim small">{t('prof.cravingsBody')}</p>
        <div className="stat">
          <div className="stat-value">{state.cravings.length}</div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">🔔 {t('prof.notif')}</div>
        <p className="dim small">{t('prof.notifBody')}</p>
        {notificationsSupported() ? (
          <>
            <div className="choice-list horizontal">
              <button
                className={`choice ${profile.notifEnabled ? 'active' : ''}`}
                onClick={async () => {
                  if (!profile.notifEnabled) {
                    const ok = await ensurePermission()
                    if (!ok) {
                      window.alert(t('prof.notifDenied'))
                      return
                    }
                  }
                  updateProfile({ notifEnabled: !profile.notifEnabled })
                  flash()
                }}
              >
                {profile.notifEnabled ? `🔔 ${t('misc.on')}` : `🔕 ${t('misc.off')}`}
              </button>
            </div>
            {profile.notifEnabled && (
              <label className="field">
                <span>{t('prof.notifTime')}</span>
                <input
                  type="time"
                  className="input"
                  value={profile.notifTime ?? '21:00'}
                  onChange={(e) => updateProfile({ notifTime: e.target.value })}
                  onBlur={flash}
                />
              </label>
            )}
          </>
        ) : (
          <div className="dim small">{t('prof.notifDenied')}</div>
        )}
      </div>

      <div className="action-row">
        <button className="btn ghost grow" onClick={exportData}>
          ⬇️ {t('prof.export')}
        </button>
        <button className="btn ghost grow" onClick={() => fileRef.current?.click()}>
          ⬆️ {t('prof.import')}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".json,application/json"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) void doImport(f)
            e.target.value = ''
          }}
        />
      </div>
      {imported && <div className="auth-notice">{t('prof.imported')}</div>}
      <button className="link danger" onClick={() => void confirmReset()}>
        {t('prof.resetAll')}
      </button>

      {preambleOpen && <PreambleModal onClose={() => setPreambleOpen(false)} />}

      {privacyOpen && <PrivacyModal onClose={() => setPrivacyOpen(false)} />}

      {reportOpen && <BugReportModal onClose={() => setReportOpen(false)} />}

      {articlesOpen && <ArticlesModal onClose={() => setArticlesOpen(false)} />}

      <p className="dim small disclaimer">{t('app.localMode')} · backend: {backendKind}</p>
    </div>
  )
}
