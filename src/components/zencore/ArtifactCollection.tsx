// changed by Cursor: Collection screen for locked/unlocked artifacts
import { artifacts, funFacts } from '../../data/zencore/feed'
import { SubjectIcon } from './StudyArt'
import { subjectTabs } from '../../data/zencore/subjects'
import type { Artifact } from '../../data/zencore/types'

export function ArtifactCollection({
  unlockedIds,
  savedFactIds,
}: {
  unlockedIds: string[]
  savedFactIds: string[]
}) {
  const unlocked = new Set(unlockedIds)

  return (
    <section className="zc-collection-page">
      <header className="zc-page-header">
        <h1>Koleksi</h1>
        <span>{unlockedIds.length} dari {artifacts.length} artefak terbuka</span>
      </header>
      <div className="zc-artifact-grid">
        {artifacts.map((artifact: Artifact) => {
          const isOpen = unlocked.has(artifact.id)
          const relatedSaved = artifact.relatedFactIds.filter(id => savedFactIds.includes(id))
          return (
            <article key={artifact.id} className={`zc-artifact-tile ${isOpen ? 'is-open' : 'is-locked'}`}>
              <header>
                <SubjectIcon subject={artifact.subject} />
                <span>{subjectTabs.find(t => t.id === artifact.subject)?.label}</span>
                {!isOpen && <svg aria-label="Terkunci" width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" fill="none">
                  <rect x="5" y="10" width="14" height="11" rx="2" />
                  <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                </svg>}
              </header>
              <h2>{artifact.name}</h2>
              <p>{isOpen ? artifact.historicalContext : artifact.unlockCondition}</p>
              {isOpen && <small>{artifact.era}</small>}
              {isOpen && relatedSaved.length > 0 && (
                <div className="zc-related-facts">
                  <span>Fakta terkait</span>
                  {relatedSaved.map(id => {
                    const fact = funFacts.find(f => f.id === id)
                    if (!fact) return null
                    return (
                      <details key={id}>
                        <summary>{fact.headline}</summary>
                        <p>{fact.body}</p>
                      </details>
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
