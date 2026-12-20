import { WORLD_ENABLED } from '../../features'
// changed by Cursor: artifacts-gained card using 3D-world discovery snapshot (not constellation)
import { useEffect } from 'react'
import type { ArtifactNotice as Notice } from '../../data/zencore/types'
import { getWorldDiscovery } from '../../data/zencore/worldArtifacts'

export function ArtifactNoticeToast({
  notice,
  onDismiss,
  onInspect,
}: {
  notice: Notice
  onDismiss: () => void
  onInspect: (discoveryId: string) => void
}) {
  const discovery = getWorldDiscovery(notice.discoveryId)

  useEffect(() => {
    const t = window.setTimeout(onDismiss, 4200)
    return () => window.clearTimeout(t)
  }, [notice.id, onDismiss])

  if (!discovery) return null

  return (
    <div className={`zc-artifact-gained ${notice.mode}`} role="status" aria-live="polite">
      <button type="button" className="zc-artifact-gained__card" onClick={() => onInspect(discovery.id)}>
        <p className="zc-kicker">{notice.mode === 'unlock' ? 'Artefak baru' : 'Discovery'}</p>
        <h2>{discovery.name}</h2>
        <div
          className={`zc-world-snapshot kind-${discovery.kind}`}
          style={{ ['--snap-accent' as string]: discovery.accent }}
          aria-hidden="true"
        >
          <div className="zc-world-snapshot__island" />
          <div className="zc-world-snapshot__object">{discovery.glyph}</div>
          {WORLD_ENABLED && <span className="zc-world-snapshot__tag">3D world snapshot</span>}
        </div>
        <p className="zc-artifact-gained__caption">{discovery.description}</p>
        <div className="zc-artifact-gained__meta">
          <span>{discovery.domainName}</span>
          <strong>{notice.mode === 'unlock' ? 'Masuk koleksi' : 'Lihat detail'}</strong>
        </div>
      </button>
      <button type="button" className="zc-artifact-gained__dismiss" onClick={onDismiss}>
        Close
      </button>
    </div>
  )
}
