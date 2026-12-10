// changed by Cursor: ZenLEAP dashboard shell matching retail home/course chrome
import type { ReactNode } from 'react'
import type { AppView } from '../nav'

export function AppShell({
  view,
  onNavigate,
  breadcrumb,
  children,
}: {
  view: AppView
  onNavigate: (view: AppView) => void
  breadcrumb?: string
  children: ReactNode
}) {
  const active = view.name === 'home' ? 'home' : view.name === 'course' || view.name === 'notes' || view.name === 'practice' || view.name === 'result' ? 'courses' : view.name === 'map' ? 'map' : 'home'

  return (
    <div className="zl-app">
      <aside className="zl-sidebar">
        <div className="zl-sidebar-top">
          <div className="zl-logo">Zen<span>LEAP</span></div>
          <button type="button" className="zl-sidebar-collapse" aria-label="Collapse sidebar">⋯</button>
        </div>
        <nav className="zl-nav">
          <button type="button" className={active === 'home' ? 'is-active' : ''} onClick={() => onNavigate({ name: 'home' })}>
            <i aria-hidden>⌂</i> Home
          </button>
          <button type="button" className="is-muted" disabled>
            <i aria-hidden>◎</i> Affiliator
          </button>
          <p className="zl-nav-label">Learn</p>
          <button type="button" className={active === 'courses' ? 'is-active' : ''} onClick={() => onNavigate({ name: 'course', courseId: 'penalaran-matematis' })}>
            <i aria-hidden>▤</i> Courses
          </button>
          <button type="button" className="is-muted" disabled>
            <i aria-hidden>★</i> Premium
          </button>
          <p className="zl-nav-label">Explore</p>
          <button type="button" className={active === 'map' ? 'is-active' : ''} onClick={() => onNavigate({ name: 'map' })}>
            <i aria-hidden>◈</i> Your Map of Reality
          </button>
          <p className="zl-nav-label">Group</p>
          <button type="button" className="is-muted" disabled><i aria-hidden>▦</i> Rombel</button>
          <button type="button" className="is-muted" disabled><i aria-hidden>◔</i> Team</button>
          <button type="button" className="is-muted" disabled><i aria-hidden>◈</i> Group Wallet</button>
        </nav>
        <div className="zl-sidebar-bottom">
          <p className="zl-nav-label">Lainnya</p>
          <button type="button" className="is-muted" disabled><i aria-hidden>✎</i> Feedback</button>
          <button type="button" className="is-muted" disabled><i aria-hidden>⎋</i> Keluar</button>
          <div className="zl-theme-toggle" aria-label="Theme">
            <span className="is-on">☀</span>
            <span>☾</span>
          </div>
        </div>
      </aside>

      <div className="zl-main">
        <header className="zl-topbar">
          <div className="zl-topbar-left">
            {breadcrumb ? (
              <p className="zl-breadcrumb">{breadcrumb}</p>
            ) : (
              <>
                <span className="zl-avatar" aria-hidden>F</span>
                <p>Hi, Fellycia Simanjuntak!</p>
              </>
            )}
          </div>
          <div className="zl-topbar-right">
            <button type="button" className="zl-chip zl-chip-learn">Cara belajar</button>
            <button type="button" className="zl-chip zl-chip-streak">1 ⚡</button>
            <button type="button" className="zl-chip zl-chip-premium">✦ Premium</button>
          </div>
        </header>
        <div className="zl-content">{children}</div>
      </div>
    </div>
  )
}
