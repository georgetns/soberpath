import { useI18n } from '../i18n'
import type { TranslationKey } from '../i18n'

export type ScreenId = 'home' | 'journal' | 'community' | 'meetings' | 'resources' | 'profile'

const TABS: { id: ScreenId; icon: string; key: TranslationKey }[] = [
  { id: 'home', icon: '🏠', key: 'nav.home' },
  { id: 'journal', icon: '📖', key: 'nav.journal' },
  { id: 'community', icon: '🫂', key: 'nav.community' },
  { id: 'meetings', icon: '📍', key: 'nav.meetings' },
  { id: 'profile', icon: '⚙️', key: 'nav.profile' },
]

export default function BottomNav({ screen, onNavigate }: { screen: ScreenId; onNavigate: (s: ScreenId) => void }) {
  const { t } = useI18n()
  return (
    <nav className="bottom-nav">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          className={`tab ${screen === tab.id ? 'active' : ''}`}
          onClick={() => onNavigate(tab.id)}
        >
          <span className="tab-icon">{tab.icon}</span>
          <span className="tab-label">{t(tab.key)}</span>
        </button>
      ))}
    </nav>
  )
}
