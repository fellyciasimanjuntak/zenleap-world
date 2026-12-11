// changed by Cursor: persistent ZenCore bottom navigation
export type AppTab = 'feed' | 'world' | 'collection' | 'profile'

const tabs: { id: AppTab; label: string; icon: string }[] = [
  { id: 'feed', label: 'Feed', icon: '◈' },
  { id: 'world', label: 'World', icon: '◎' },
  { id: 'collection', label: 'Collection', icon: '▦' },
  { id: 'profile', label: 'Profile', icon: '◉' },
]

export function BottomNavigation({
  active,
  onChange,
}: {
  active: AppTab
  onChange: (tab: AppTab) => void
}) {
  return (
    <nav className="zc-bottom-nav" aria-label="Main">
      {tabs.map(tab => (
        <button
          key={tab.id}
          type="button"
          className={active === tab.id ? 'is-active' : undefined}
          aria-current={active === tab.id ? 'page' : undefined}
          onClick={() => onChange(tab.id)}
        >
          <span className="zc-bottom-nav__icon" aria-hidden="true">{tab.icon}</span>
          <span>{tab.label}</span>
        </button>
      ))}
    </nav>
  )
}
