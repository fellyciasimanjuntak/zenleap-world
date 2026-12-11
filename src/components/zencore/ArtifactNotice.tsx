// changed by Cursor: floating world-artifact notification (non-blocking)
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
    const t = window.setTimeout(onDismiss, 3000)
    return () => window.clearTimeout(t)
  }, [notice.id, onDismiss])

  if (!discovery) return null

  return (
    <button
      type="button"
      className={`zc-artifact-notice ${notice.mode === 'unlock' ? 'is-unlock' : 'is-inspect'}`}
      onClick={() => onInspect(discovery.id)}
      aria-live="polite"
    >
      <span className="zc-artifact-notice__thumb" style={{ color: discovery.accent }} aria-hidden="true">
        {discovery.glyph}
      </span>
      <span className="zc-artifact-notice__copy">
        <strong>{notice.title}</strong>
        <b>{discovery.name}</b>
        <em>{notice.mode === 'unlock' ? 'Added to your collection' : 'Tap to inspect'}</em>
      </span>
    </button>
  )
}
