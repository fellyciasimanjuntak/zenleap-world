// changed by Cursor: exactly three image slides; horizontal ownership inside carousel
import { useRef } from 'react'
import type { FunFact } from '../../data/zencore/types'
import { FunFactCard } from './FunFactCard'

export function CuriosityCarousel({
  facts,
  savedFactIds,
  onToggleSave,
  onSkip,
  onView,
  onHorizontalLock,
}: {
  facts: FunFact[]
  savedFactIds: string[]
  onToggleSave: (factId: string) => void
  onSkip: () => void
  onView?: (factId: string) => void
  onHorizontalLock?: (locked: boolean) => void
}) {
  const scroller = useRef<HTMLDivElement>(null)
  const slides = facts.slice(0, 3)

  return (
    <section className="zc-curiosity zc-curiosity--photo">
      <div className="zc-curiosity__header">
        <div>
          <p className="zc-kicker">Curiosity Break</p>
          <h2>Photo Mode</h2>
        </div>
        <button type="button" className="zc-btn zc-btn--ghost" onClick={onSkip}>
          Skip
        </button>
      </div>
      <div
        className="zc-curiosity__track"
        ref={scroller}
        onScroll={() => {
          const el = scroller.current
          if (!el || !onView) return
          const i = Math.round(el.scrollLeft / Math.max(el.clientWidth, 1))
          const fact = slides[Math.min(slides.length - 1, Math.max(0, i))]
          if (fact) onView(fact.id)
        }}
        onPointerDown={() => onHorizontalLock?.(true)}
        onPointerUp={() => onHorizontalLock?.(false)}
        onPointerCancel={() => onHorizontalLock?.(false)}
        onPointerLeave={() => onHorizontalLock?.(false)}
      >
        {slides.map((fact, i) => (
          <div className="zc-curiosity__slide" key={fact.id}>
            <FunFactCard
              fact={fact}
              saved={savedFactIds.includes(fact.id)}
              onToggleSave={() => onToggleSave(fact.id)}
              index={i}
              total={3}
            />
          </div>
        ))}
      </div>
      <p className="zc-curiosity__hint">Swipe sideways · 3 slides · swipe up to continue</p>
    </section>
  )
}
