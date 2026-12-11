// changed by Cursor: compact artifact unlock celebration
import type { Artifact } from '../../data/zencore/types'

export function ArtifactUnlock({
  artifact,
  unlocked,
  onDismiss,
}: {
  artifact: Artifact
  unlocked: boolean
  onDismiss?: () => void
}) {
  return (
    <section className="zc-artifact-unlock">
      <p className="zc-kicker">{unlocked ? 'Artifact unlocked' : 'Artifact preview'}</p>
      <div className="zc-artifact-unlock__glyph" style={{ color: artifact.accent }} aria-hidden="true">
        {artifact.glyph}
      </div>
      <h2>{artifact.name}</h2>
      <p>{artifact.historicalContext}</p>
      <p className="zc-muted">{artifact.era} · {artifact.subject.replace(/-/g, ' ')}</p>
      {!unlocked && <p className="zc-muted">Unlock condition: {artifact.unlockCondition}</p>}
      {onDismiss && (
        <button type="button" className="zc-btn zc-btn--primary" onClick={onDismiss}>
          Continue
        </button>
      )}
    </section>
  )
}
