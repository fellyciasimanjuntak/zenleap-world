// changed by Cursor: TikTok Photo Mode style fact slide with dominant visual
import type { FunFact } from '../../data/zencore/types'

const artClass: Record<string, string> = {
  tablet: 'art-tablet',
  zero: 'art-zero',
  scroll: 'art-scroll',
  circle: 'art-circle',
  compass: 'art-compass',
  columns: 'art-columns',
  debate: 'art-debate',
  letters: 'art-letters',
  telescope: 'art-telescope',
  city: 'art-city',
  flask: 'art-flask',
  stone: 'art-stone',
  apple: 'art-apple',
  gears: 'art-gears',
  trade: 'art-trade',
  books: 'art-books',
  quill: 'art-quill',
  ink: 'art-ink',
}

const formatLabel = {
  historical: 'Historical',
  diagram: 'Diagram',
  artifact: 'Artifact',
}

export function FunFactCard({
  fact,
  saved,
  onToggleSave,
  index,
  total = 3,
}: {
  fact: FunFact
  saved: boolean
  onToggleSave: () => void
  index: number
  total?: number
}) {
  return (
    <article className={`zc-fact-card zc-fact-card--photo format-${fact.visualFormat}`}>
      <div
        className={`zc-fact-art ${artClass[fact.illustration] ?? 'art-default'}`}
        role="img"
        aria-label={`${formatLabel[fact.visualFormat]} visual for ${fact.headline}`}
      >
        <span className="zc-fact-art__badge">{formatLabel[fact.visualFormat]}</span>
        <span className="zc-fact-art__motif" aria-hidden="true">
          {fact.visualFormat === 'diagram' ? '▦' : fact.visualFormat === 'artifact' ? '◎' : '◈'}
        </span>
      </div>
      <div className="zc-fact-card__body">
        <div className="zc-fact-card__top">
          <span className="zc-pill">{fact.subject.replace(/-/g, ' ')}</span>
          <button
            type="button"
            className={`zc-bookmark ${saved ? 'is-saved' : ''}`}
            aria-pressed={saved}
            aria-label={saved ? 'Remove bookmark' : 'Save fun fact'}
            onClick={e => {
              e.stopPropagation()
              onToggleSave()
            }}
          >
            {saved ? '★' : '☆'}
          </button>
        </div>
        <h2>{fact.headline}</h2>
        <p>{fact.body}</p>
        <div className="zc-fact-card__meta">
          <span>{fact.topic}</span>
          <span>{fact.source}</span>
        </div>
        <div className="zc-carousel-dots" aria-label={`Slide ${index + 1} of ${total}`}>
          {Array.from({ length: total }, (_, i) => (
            <i key={i} className={i === index ? 'is-active' : undefined} />
          ))}
        </div>
      </div>
    </article>
  )
}
