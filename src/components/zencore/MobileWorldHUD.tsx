// changed by Cursor: redesigned mobile-first overlays around preserved 3D world
import { accuracyPercent, useZenCore } from '../../store/zencoreStore'
import { artifacts } from '../../data/zencore/feed'
import { useWorld } from '../../store/worldStore'

export function MobileWorldHUD({
  onOverview,
  onFullscreen,
  onOpenDeveloper,
}: {
  onOverview: () => void
  onFullscreen: () => void
  onOpenDeveloper: () => void
}) {
  const stats = useZenCore(s => s.stats)
  const unlocked = useZenCore(s => s.unlockedArtifactIds.length)
  const domains = useWorld(s => s.domains)
  const avgIsland = Math.round(domains.reduce((n, d) => n + d.level, 0) / Math.max(domains.length, 1))

  return (
    <div className="zc-mobile-world-hud">
      <header className="zc-world-top">
        <div>
          <p className="zc-kicker">ZenLeap World</p>
          <h1>Dunia Bila</h1>
        </div>
        <div className="zc-world-top__actions">
          <button type="button" onClick={onOverview}>Overview</button>
          <button type="button" aria-label="Toggle fullscreen" onClick={onFullscreen}>
            ⛶
          </button>
        </div>
      </header>

      <aside className="zc-world-stats" aria-label="World progress">
        <div><span>Level</span><strong>{stats.level}</strong></div>
        <div><span>Accuracy</span><strong>{accuracyPercent(stats)}%</strong></div>
        <div><span>Artifacts</span><strong>{unlocked}/{artifacts.length}</strong></div>
        <div><span>Islands avg</span><strong>Lv {avgIsland}</strong></div>
      </aside>

      <footer className="zc-world-footer">
        <button type="button" onClick={onOpenDeveloper}>Developer</button>
        <span>Drag to orbit · Pinch/scroll to zoom</span>
      </footer>
    </div>
  )
}
