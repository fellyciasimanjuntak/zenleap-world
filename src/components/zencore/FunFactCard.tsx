import { Bookmark, SubjectIcon } from './StudyArt'
import type { FunFact } from '../../data/zencore/types'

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
      <div className="zc-fact-card__body">
        <div className="zc-fact-card__top">
          <SubjectIcon subject={fact.subject} />
          <button
            type="button"
            className={`zc-bookmark ${saved ? 'is-saved' : ''}`}
            aria-pressed={saved}
            aria-label={saved ? 'Hapus dari simpanan' : 'Simpan fakta'}
            onClick={e => {
              e.stopPropagation()
              onToggleSave()
            }}
          >
            <Bookmark saved={saved} />
          </button>
        </div>
        <h2>{fact.headline}</h2>
        <p>{fact.body}</p>
        <div className="zc-fact-card__meta">
          <span>{fact.topic}</span>
          <span>{fact.source}</span>
        </div>
        {total > 1 && <div className="zc-carousel-dots" aria-label={`Slide ${index + 1} of ${total}`}>
          {Array.from({ length: total }, (_, i) => (
            <i key={i} className={i === index ? 'is-active' : undefined} />
          ))}
        </div>}
      </div>
    </article>
  )
}
