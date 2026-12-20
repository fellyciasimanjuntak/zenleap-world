import { WORLD_ENABLED } from '../../features'
import { openSubject } from '../../navigation'
import { useZenCore } from '../../store/zencoreStore'

export type AppTab = 'feed' | 'world' | 'collection' | 'profile'

const outlines: Record<AppTab, string> = {
  feed: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  world: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2q-8 10 0 20 8-10 0-20Z',
  collection: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  profile: 'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21v-2a8 6 0 0 1 16 0v2',
}

const tabs: { id: AppTab; label: string }[] = [
  { id: 'feed', label: 'Belajar' },
  { id: 'world', label: 'World' },
  { id: 'collection', label: 'Koleksi' },
  { id: 'profile', label: 'Profil' },
]

type ChangeTab = (tab: AppTab) => void

export function AppHeader({ focused, onChange }: { focused: boolean; onChange: ChangeTab }) {
  const { level, xp } = useZenCore(s => s.stats)
  return (
    <header className="zc-header">
      <div className="zc-header-inner">
        <button type="button" className="zc-brand" disabled={focused} onClick={() => openSubject('for-you')}>
          <img src="/zenmax.svg" alt="" width="34" height="34" />ZenMax
        </button>
        <button className="zc-account" type="button" disabled={focused} onClick={() => onChange('profile')}>
          Level {level}
          <strong>
            <svg width="17" height="19" viewBox="0 0 18 20" aria-hidden="true">
              <path fill="#ffb329" stroke="#db8313" strokeLinejoin="round" d="M11 1 2 12h6l-1 7 9-11h-6z" />
            </svg>
            {xp} XP
          </strong>
        </button>
      </div>
    </header>
  )
}

export function BottomNavigation({ active, onChange }: { active: AppTab; onChange: ChangeTab }) {
  return (
    <nav className="zc-bottom-nav" aria-label="Menu utama">
      {tabs.filter(tab => WORLD_ENABLED || tab.id !== 'world').map(tab => (
        <button
          key={tab.id}
          type="button"
          className={active === tab.id ? 'is-active' : undefined}
          aria-current={active === tab.id ? 'page' : undefined}
          onClick={() => tab.id === 'feed' && active === 'feed' ? openSubject('for-you') : onChange(tab.id)}
        >
          <svg className="zc-nav-outline" aria-hidden="true" width="21" height="21" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
            <path d={outlines[tab.id]} />
          </svg>
          <span>{tab.label}</span>
        </button>
      ))}
    </nav>
  )
}
