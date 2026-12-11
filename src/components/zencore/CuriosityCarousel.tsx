// changed by Cursor: one materi = exactly 3 visible slides with clear scroll chrome
import { useRef, useState } from 'react'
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
  const [index, setIndex] = useState(0)

  function go(to: number) {
    const el = scroller.current
    if (!el) return
    const next = Math.max(0, Math.min(2, to))
    el.scrollTo({ left: next * el.clientWidth, behavior: 'smooth' })
    setIndex(next)
    const fact = slides[next]
    if (fact) onView?.(fact.id)
  }

  return (
    <section className="zc-curiosity zc-curiosity--photo">
      <div className="zc-curiosity__header">
        <div>
          <p className="zc-kicker">Curiosity Break</p>
          <h2>1 materi · 3 slides</h2>
        </div>
        <button type="button" className="zc-btn zc-btn--ghost" onClick={onSkip}>
          Skip
        </button>
      </div>

      <div className="zc-curiosity__progress" aria-live="polite">
        <span>
          Slide {index + 1} / 3
        </span>
        <div className="zc-carousel-dots zc-carousel-dots--lg">
          {[0, 1, 2].map(i => (
            <button
              key={i}
              type="button"
              className={i === index ? 'is-active' : undefined}
              aria-label={`Go to slide ${i + 1}`}
              onClick={() => go(i)}
            />
          ))}
        </div>
      </div>

      <div
        className="zc-curiosity__track"
        ref={scroller}
        onScroll={() => {
          const el = scroller.current
          if (!el) return
          const i = Math.round(el.scrollLeft / Math.max(el.clientWidth, 1))
          const clamped = Math.min(2, Math.max(0, i))
          setIndex(clamped)
          const fact = slides[clamped]
          if (fact) onView?.(fact.id)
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

      <div className="zc-curiosity__nav">
        <button type="button" className="zc-btn zc-btn--ghost" disabled={index === 0} onClick={() => go(index - 1)}>
          ‹ Prev
        </button>
        <p className="zc-curiosity__hint">Swipe sideways · 3 slides · swipe up to continue</p>
        <button type="button" className="zc-btn zc-btn--ghost" disabled={index === 2} onClick={() => go(index + 1)}>
          Next ›
        </button>
      </div>
    </section>
  )
}
