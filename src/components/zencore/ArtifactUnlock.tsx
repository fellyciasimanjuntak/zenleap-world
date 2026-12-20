import { getArtifact } from '../../data/zencore/feed'
import { getWorldDiscovery } from '../../data/zencore/worldArtifacts'

export function ArtifactUnlock({ id, onDismiss }: { id: string; onDismiss: () => void }) {
  const artifact = getArtifact(id)
  const discovery = getWorldDiscovery(id)

  return (
    <section className="zc-artifact-unlock">
      <p className="zc-kicker">Artefak terbuka</p>
      <div className="zc-artifact-unlock__glyph" style={{ color: discovery?.accent }} aria-hidden="true">
        {discovery?.glyph}
      </div>
      <h2>{discovery?.name}</h2>
      <p>{discovery?.description}</p>
      <p className="zc-muted">
        {artifact ? `${artifact.era} · ${artifact.subject.replace(/-/g, ' ')}` : discovery?.domainName}
      </p>
      <button type="button" className="zc-btn zc-btn--primary" onClick={onDismiss}>
        Lanjut
      </button>
    </section>
  )
}
