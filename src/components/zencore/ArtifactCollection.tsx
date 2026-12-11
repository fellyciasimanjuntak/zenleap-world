// changed by Cursor: Collection screen for locked/unlocked artifacts
import { artifacts, funFacts } from '../../data/zencore/feed'
import type { Artifact } from '../../data/zencore/types'

export function ArtifactCollection({
  unlockedIds,
  savedFactIds,
  onOpenFact,
}: {
  unlockedIds: string[]
  savedFactIds: string[]
  onOpenFact?: (factId: string) => void
}) {
  const unlocked = new Set(unlockedIds)

  return (
    <section className="zc-collection-page">
      <header className="zc-page-header">
        <p className="zc-kicker">Knowledge Artifacts</p>
        <h1>Collection</h1>
        <p className="zc-lede">
          Intellectual discoveries and milestones. Saved facts stay separate from ownership.
        </p>
        <p className="zc-muted">
          {unlockedIds.length} / {artifacts.length} unlocked
        </p>
      </header>
      <div className="zc-artifact-grid">
        {artifacts.map((artifact: Artifact) => {
          const isOpen = unlocked.has(artifact.id)
          const relatedSaved = artifact.relatedFactIds.filter(id => savedFactIds.includes(id))
          return (
            <article key={artifact.id} className={`zc-artifact-tile ${isOpen ? 'is-open' : 'is-locked'}`}>
              <div className="zc-artifact-tile__glyph" style={{ color: isOpen ? artifact.accent : undefined }}>
                {isOpen ? artifact.glyph : '?'}
              </div>
              <h2>{isOpen ? artifact.name : 'Locked artifact'}</h2>
              <p>{isOpen ? artifact.historicalContext : artifact.unlockCondition}</p>
              <p className="zc-muted">
                {artifact.subject.replace(/-/g, ' ')}
                {isOpen ? ` · ${artifact.era}` : ''}
              </p>
              {isOpen && relatedSaved.length > 0 && (
                <div className="zc-related-facts">
                  <span>Related saved facts</span>
                  {relatedSaved.map(id => {
                    const fact = funFacts.find(f => f.id === id)
                    if (!fact) return null
                    return (
                      <button key={id} type="button" onClick={() => onOpenFact?.(id)}>
                        {fact.headline}
                      </button>
                    )
                  })}
                </div>
              )}
            </article>
          )
        })}
      </div>
    </section>
  )
}
