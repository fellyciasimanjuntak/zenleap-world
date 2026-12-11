// changed by Cursor: lock scroll until answered; explanation on next page; result every 7
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import {
  getArtifact,
  getCuriosityBreak,
  getFact,
  getQuestion,
} from '../../data/zencore/feed'
import { subjectTabs } from '../../data/zencore/subjects'
import { useZenCore } from '../../store/zencoreStore'
import { AnswerResultCard } from './AnswerResultCard'
import { ArtifactUnlock } from './ArtifactUnlock'
import { CuriosityCarousel } from './CuriosityCarousel'
import { QuestionCard } from './QuestionCard'
import { SubjectTabs } from './SubjectTabs'

const subjectOrder = subjectTabs.map(t => t.id)

export function BrainFeed({ onEndSession }: { onEndSession?: () => void }) {
  const activeSubject = useZenCore(s => s.activeSubject)
  const setSubject = useZenCore(s => s.setSubject)
  const ensureFeed = useZenCore(s => s.ensureFeed)
  const feedIndex = useZenCore(s => s.feedIndex[activeSubject] ?? 0)
  const setFeedIndex = useZenCore(s => s.setFeedIndex)
  const answers = useZenCore(s => s.answers)
  const submitAnswer = useZenCore(s => s.submitAnswer)
  const skipQuestion = useZenCore(s => s.skipQuestion)
  const savedFactIds = useZenCore(s => s.savedFactIds)
  const toggleSaveFact = useZenCore(s => s.toggleSaveFact)
  const markFactViewed = useZenCore(s => s.markFactViewed)
  const unlockedArtifactIds = useZenCore(s => s.unlockedArtifactIds)
  const settings = useZenCore(s => s.settings)
  const combo = useZenCore(s => s.stats.streak)
  const pendingSessionResult = useZenCore(s => s.pendingSessionResult)
  const openSessionResult = useZenCore(s => s.openSessionResult)

  const feedFromStore = useZenCore(s => s.feeds[activeSubject])
  const [localFeed, setLocalFeed] = useState(() => ensureFeed(activeSubject))
  useEffect(() => {
    const next = ensureFeed(activeSubject)
    setLocalFeed(next)
  }, [activeSubject, ensureFeed, settings.curiosityEveryMin, settings.curiosityEveryMax])
  const feed = feedFromStore ?? localFeed
  const scrollerRef = useRef<HTMLDivElement>(null)
  const [carouselLocked, setCarouselLocked] = useState(false)
  const gesture = useRef<{ x: number; y: number; axis: 'x' | 'y' | null } | null>(null)
  const lastIndexRef = useRef(feedIndex)

  const current = feed[feedIndex]
  const questionLocked =
    current?.kind === 'question' && !answers[current.questionId]

  useEffect(() => {
    const el = scrollerRef.current
    if (!el) return
    const child = el.children[feedIndex] as HTMLElement | undefined
    if (child) child.scrollIntoView({ behavior: settings.reducedMotion ? 'auto' : 'smooth', block: 'start' })
  }, [activeSubject]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const el = scrollerRef.current
    if (!el) return

    function clampToAnswerGate(nextIndex: number) {
      const item = feed[feedIndex]
      if (item?.kind === 'question' && !answers[item.questionId] && nextIndex > feedIndex) {
        return feedIndex
      }
      // Cannot open unanswered result page by jumping ahead of its question.
      const target = feed[nextIndex]
      if (target?.kind === 'answer-result' && !answers[target.questionId] && nextIndex > feedIndex) {
        return feedIndex
      }
      return nextIndex
    }

    function onScroll() {
      const node = scrollerRef.current
      if (!node) return
      const height = node.clientHeight || 1
      let index = Math.round(node.scrollTop / height)
      index = clampToAnswerGate(index)
      if (index !== Math.round(node.scrollTop / height)) {
        const child = node.children[index] as HTMLElement | undefined
        child?.scrollIntoView({ behavior: 'auto', block: 'start' })
      }

      if (index !== lastIndexRef.current) {
        // Leaving an explanation page with a pending 7-question checkpoint.
        const prev = feed[lastIndexRef.current]
        if (pendingSessionResult && prev?.kind === 'answer-result' && index > lastIndexRef.current) {
          lastIndexRef.current = index
          setFeedIndex(activeSubject, index)
          openSessionResult()
          return
        }
        lastIndexRef.current = index
        if (index !== feedIndex) setFeedIndex(activeSubject, index)
      }
    }

    function onWheel(e: WheelEvent) {
      if (!questionLocked) return
      if (e.deltaY > 0) {
        e.preventDefault()
      }
    }

    function onTouchMove(e: TouchEvent) {
      if (!questionLocked) return
      // Allow slight movement but snap back via scroll handler.
      void e
    }

    el.addEventListener('scroll', onScroll, { passive: true })
    el.addEventListener('wheel', onWheel, { passive: false })
    el.addEventListener('touchmove', onTouchMove, { passive: true })
    return () => {
      el.removeEventListener('scroll', onScroll)
      el.removeEventListener('wheel', onWheel)
      el.removeEventListener('touchmove', onTouchMove)
    }
  }, [
    activeSubject,
    answers,
    feed,
    feedIndex,
    openSessionResult,
    pendingSessionResult,
    questionLocked,
    setFeedIndex,
  ])

  function scrollToIndex(index: number) {
    const next = Math.max(0, Math.min(feed.length - 1, index))
    setFeedIndex(activeSubject, next)
    lastIndexRef.current = next
    ;(scrollerRef.current?.children[next] as HTMLElement | undefined)?.scrollIntoView({
      behavior: settings.reducedMotion ? 'auto' : 'smooth',
      block: 'start',
    })
  }

  function afterAnswer(questionId: string) {
    const idx = feed.findIndex(item => item.kind === 'answer-result' && item.questionId === questionId)
    if (idx >= 0) {
      // Next page = explanation.
      requestAnimationFrame(() => scrollToIndex(idx))
    }
  }

  function handleSubmit(questionId: string, input: { selectedOptionIds?: string[]; numericAnswer?: number }) {
    submitAnswer({ questionId, ...input })
    afterAnswer(questionId)
  }

  function handleSkip(questionId: string) {
    skipQuestion(questionId)
    afterAnswer(questionId)
  }

  function switchSubjectByDelta(delta: number) {
    const idx = subjectOrder.indexOf(activeSubject)
    const next = subjectOrder[idx + delta]
    if (next) setSubject(next)
  }

  function onPointerDown(e: PointerEvent) {
    if (carouselLocked) return
    gesture.current = { x: e.clientX, y: e.clientY, axis: null }
  }

  function onPointerMove(e: PointerEvent) {
    const g = gesture.current
    if (!g || carouselLocked) return
    const dx = e.clientX - g.x
    const dy = e.clientY - g.y
    if (!g.axis) {
      if (Math.abs(dx) < 12 && Math.abs(dy) < 12) return
      g.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
    }
  }

  function onPointerUp(e: PointerEvent) {
    const g = gesture.current
    gesture.current = null
    if (!g || carouselLocked || g.axis !== 'x') return
    const dx = e.clientX - g.x
    if (Math.abs(dx) < 64) return
    switchSubjectByDelta(dx < 0 ? 1 : -1)
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === 'ArrowRight') switchSubjectByDelta(1)
    if (e.key === 'ArrowLeft') switchSubjectByDelta(-1)
    if (e.key === 'ArrowDown' || e.key === 'PageDown') {
      if (questionLocked) return
      const next = feedIndex + 1
      const prevItem = feed[feedIndex]
      if (pendingSessionResult && prevItem?.kind === 'answer-result') {
        openSessionResult()
        return
      }
      scrollToIndex(next)
    }
    if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      scrollToIndex(feedIndex - 1)
    }
  }

  function skipCuriosity(breakId: string) {
    const idx = feed.findIndex(item => item.kind === 'curiosity' && item.breakId === breakId)
    if (idx < 0) return
    scrollToIndex(idx + 1)
  }

  return (
    <section className="zc-brain-feed" onKeyDown={onKeyDown} tabIndex={0} aria-label="Brain Feed">
      <div className="zc-feed-topbar">
        <SubjectTabs active={activeSubject} onChange={setSubject} />
        <div className="zc-feed-status">
          <span className="zc-combo-chip">Combo ×{combo}</span>
          {onEndSession && (
            <button type="button" className="zc-btn zc-btn--ghost zc-end-session" onClick={onEndSession}>
              End
            </button>
          )}
        </div>
      </div>
      <div
        className={`zc-feed-scroller ${questionLocked ? 'is-answer-locked' : ''}`}
        ref={scrollerRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          gesture.current = null
        }}
      >
        {feed.map(item => (
          <div className="zc-feed-item" key={item.id}>
            {item.kind === 'question' && (() => {
              const question = getQuestion(item.questionId)
              if (!question) return null
              return (
                <QuestionCard
                  question={question}
                  answer={answers[question.id]}
                  onSkip={() => handleSkip(question.id)}
                  onSubmit={input => handleSubmit(question.id, input)}
                />
              )
            })()}
            {item.kind === 'answer-result' && (() => {
              const question = getQuestion(item.questionId)
              if (!question) return null
              return (
                <AnswerResultCard
                  question={question}
                  answer={answers[question.id]}
                  combo={combo}
                />
              )
            })()}
            {item.kind === 'curiosity' && (() => {
              const br = getCuriosityBreak(item.breakId)
              if (!br) return null
              const facts = br.factIds.map(getFact).filter(Boolean)
              return (
                <CuriosityCarousel
                  facts={facts as NonNullable<(typeof facts)[number]>[]}
                  savedFactIds={savedFactIds}
                  onToggleSave={toggleSaveFact}
                  onView={markFactViewed}
                  onSkip={() => skipCuriosity(br.id)}
                  onHorizontalLock={setCarouselLocked}
                />
              )
            })()}
            {item.kind === 'artifact-unlock' && (() => {
              const artifact = getArtifact(item.artifactId)
              if (!artifact) return null
              return (
                <ArtifactUnlock
                  artifact={artifact}
                  unlocked={unlockedArtifactIds.includes(artifact.id)}
                />
              )
            })()}
            {item.kind === 'world-milestone' && (
              <section className="zc-world-milestone">
                <p className="zc-kicker">World preview</p>
                <h2>{item.title}</h2>
                <p>{item.detail}</p>
                <p className="zc-muted">Open the World tab to explore Dunia Bila.</p>
              </section>
            )}
          </div>
        ))}
      </div>
      {questionLocked && (
        <p className="zc-lock-hint" role="status">
          Answer to unlock the next card
        </p>
      )}
    </section>
  )
}
