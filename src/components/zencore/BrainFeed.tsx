// changed by Cursor: NAILED IT checkpoint every 7 answers, then scroll straight to next question
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import {
  getArtifact,
  getCuriosityBreak,
  getFact,
  getQuestion,
} from '../../data/zencore/feed'
import { getLesson, getSkill } from '../../data/zencore/lessons'
import { getWorldDiscovery } from '../../data/zencore/worldArtifacts'
import { subjectTabs } from '../../data/zencore/subjects'
import { useZenCore } from '../../store/zencoreStore'
import { ArtifactUnlock } from './ArtifactUnlock'
import { CheckpointResult } from './CheckpointResult'
import { CuriosityCarousel } from './CuriosityCarousel'
import { ForYouPath } from './ForYouPath'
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
  const pendingCheckpointId = useZenCore(s => s.pendingCheckpointId)
  const clearPendingCheckpoint = useZenCore(s => s.clearPendingCheckpoint)
  const activeLessonId = useZenCore(s => s.activeLessonId)
  const lessonFeed = useZenCore(s => s.lessonFeed)
  const startLessonReview = useZenCore(s => s.startLessonReview)
  const startSkillPractice = useZenCore(s => s.startSkillPractice)
  const exitLessonReview = useZenCore(s => s.exitLessonReview)

  const feedFromStore = useZenCore(s => s.feeds[activeSubject])
  const [localFeed, setLocalFeed] = useState(() =>
    activeSubject === 'for-you' ? [] : ensureFeed(activeSubject),
  )
  useEffect(() => {
    if (activeSubject === 'for-you' && !activeLessonId) {
      setLocalFeed([])
      return
    }
    if (activeLessonId && lessonFeed) {
      setLocalFeed(lessonFeed)
      return
    }
    setLocalFeed(ensureFeed(activeSubject))
  }, [
    activeSubject,
    activeLessonId,
    lessonFeed,
    ensureFeed,
    settings.curiosityEveryMin,
    settings.curiosityEveryMax,
  ])

  const feed =
    activeLessonId && lessonFeed
      ? lessonFeed
      : activeSubject === 'for-you'
        ? []
        : (feedFromStore ?? localFeed)

  const showPath = activeSubject === 'for-you' && !activeLessonId
  const skill = activeLessonId ? getSkill(activeLessonId) : undefined
  const lesson = activeLessonId
    ? getLesson(activeLessonId) ?? (skill ? getLesson(skill.lessonId) : undefined)
    : undefined
  const practiceTitle = skill?.title ?? lesson?.title

  const scrollerRef = useRef<HTMLDivElement>(null)
  const [carouselLocked, setCarouselLocked] = useState(false)
  const gesture = useRef<{ x: number; y: number; axis: 'x' | 'y' | null } | null>(null)
  const lastIndexRef = useRef(feedIndex)

  const current = feed[feedIndex]
  const questionLocked = current?.kind === 'question' && !answers[current.questionId]

  useEffect(() => {
    lastIndexRef.current = feedIndex
  }, [feedIndex, activeSubject, activeLessonId])

  useEffect(() => {
    const el = scrollerRef.current
    if (!el || showPath) return
    const child = el.children[feedIndex] as HTMLElement | undefined
    if (child) child.scrollIntoView({ behavior: settings.reducedMotion ? 'auto' : 'smooth', block: 'start' })
  }, [activeSubject, activeLessonId]) // eslint-disable-line react-hooks/exhaustive-deps

  function scrollToIndex(index: number) {
    const next = Math.max(0, Math.min(feed.length - 1, index))
    setFeedIndex(activeSubject, next)
    lastIndexRef.current = next
    ;(scrollerRef.current?.children[next] as HTMLElement | undefined)?.scrollIntoView({
      behavior: settings.reducedMotion ? 'auto' : 'smooth',
      block: 'start',
    })
  }

  function nextQuestionIndex(fromIndex: number) {
    for (let i = fromIndex + 1; i < feed.length; i++) {
      if (feed[i]?.kind === 'question') return i
    }
    return Math.min(fromIndex + 1, feed.length - 1)
  }

  // From NAILED IT: scroll/CTA jumps straight into the next question.
  function continueFromCheckpoint(fromIndex = feedIndex) {
    scrollToIndex(nextQuestionIndex(fromIndex))
  }

  useEffect(() => {
    const el = scrollerRef.current
    if (!el || showPath) return

    function clampToAnswerGate(nextIndex: number) {
      const item = feed[feedIndex]
      if (item?.kind === 'question' && !answers[item.questionId] && nextIndex > feedIndex) {
        return feedIndex
      }
      // Leaving a checkpoint always lands on the next question.
      if (item?.kind === 'checkpoint-result' && nextIndex > feedIndex) {
        return nextQuestionIndex(feedIndex)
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
        lastIndexRef.current = index
        if (index !== feedIndex) setFeedIndex(activeSubject, index)
      }
    }

    function onWheel(e: WheelEvent) {
      if (!questionLocked) return
      if (e.deltaY > 0) e.preventDefault()
    }

    el.addEventListener('scroll', onScroll, { passive: true })
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      el.removeEventListener('scroll', onScroll)
      el.removeEventListener('wheel', onWheel)
    }
  }, [
    activeSubject,
    answers,
    feed,
    feedIndex,
    questionLocked,
    setFeedIndex,
    showPath,
  ])

  // After the 7th answer, jump to the inserted NAILED IT card.
  useEffect(() => {
    if (!pendingCheckpointId || showPath) return
    const idx = feed.findIndex(item => item.id === pendingCheckpointId)
    if (idx < 0) return
    clearPendingCheckpoint()
    requestAnimationFrame(() => scrollToIndex(idx))
  }, [pendingCheckpointId, feed, showPath]) // eslint-disable-line react-hooks/exhaustive-deps

  function handleSubmit(questionId: string, input: { selectedOptionIds?: string[]; numericAnswer?: number }) {
    submitAnswer({ questionId, ...input })
  }

  function handleSkip(questionId: string) {
    skipQuestion(questionId)
  }

  function switchSubjectByDelta(delta: number) {
    if (activeLessonId) return
    const idx = subjectOrder.indexOf(activeSubject)
    const next = subjectOrder[idx + delta]
    if (next) setSubject(next)
  }

  function onPointerDown(e: PointerEvent) {
    if (carouselLocked || showPath) return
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
    if (showPath) return
    if (e.key === 'ArrowRight') switchSubjectByDelta(1)
    if (e.key === 'ArrowLeft') switchSubjectByDelta(-1)
    if (e.key === 'ArrowDown' || e.key === 'PageDown') {
      if (questionLocked) return
      if (feed[feedIndex]?.kind === 'checkpoint-result') {
        continueFromCheckpoint(feedIndex)
        return
      }
      scrollToIndex(feedIndex + 1)
    }
    if (e.key === 'ArrowUp' || e.key === 'PageUp') scrollToIndex(feedIndex - 1)
  }

  function skipCuriosity(breakId: string) {
    const idx = feed.findIndex(item => item.kind === 'curiosity' && item.breakId === breakId)
    if (idx < 0) return
    scrollToIndex(idx + 1)
  }

  return (
    <section className="zc-brain-feed" onKeyDown={onKeyDown} tabIndex={0} aria-label="Brain Feed">
      <div className="zc-feed-topbar">
        <SubjectTabs
          active={activeSubject}
          onChange={id => {
            if (activeLessonId) exitLessonReview()
            setSubject(id)
          }}
        />
        <div className="zc-feed-status">
          <span className="zc-combo-chip">Combo ×{combo}</span>
          {activeLessonId ? (
            <button type="button" className="zc-btn zc-btn--ghost zc-end-session" onClick={exitLessonReview}>
              Path
            </button>
          ) : (
            onEndSession && (
              <button type="button" className="zc-btn zc-btn--ghost zc-end-session" onClick={onEndSession}>
                End
              </button>
            )
          )}
        </div>
      </div>

      {showPath ? (
        <div className="zc-path-scroll">
          <ForYouPath onReviewLesson={startLessonReview} onPracticeSkill={startSkillPractice} />
        </div>
      ) : (
        <>
          {practiceTitle && (
            <div className="zc-lesson-banner">
              <span>
                {skill ? 'Skill practice' : 'Lesson review'} · {practiceTitle}
              </span>
            </div>
          )}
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
                      combo={combo}
                      onSkip={() => handleSkip(question.id)}
                      onSubmit={input => handleSubmit(question.id, input)}
                    />
                  )
                })()}
                {item.kind === 'checkpoint-result' && (
                  <CheckpointResult
                    combo={item.combo}
                    xp={item.xp}
                    onNext={() => {
                      const idx = feed.findIndex(f => f.id === item.id)
                      continueFromCheckpoint(idx >= 0 ? idx : feedIndex)
                    }}
                  />
                )}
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
                  const catalog = getArtifact(item.artifactId)
                  const discovery = getWorldDiscovery(item.artifactId)
                  const artifact =
                    catalog ??
                    (discovery
                      ? {
                          id: discovery.id,
                          name: discovery.name,
                          subject: 'penalaran-realita' as const,
                          era: discovery.domainName,
                          historicalContext: discovery.description,
                          unlockCondition: 'Unlocked from practice',
                          relatedFactIds: [] as string[],
                          glyph: discovery.glyph,
                          accent: discovery.accent,
                        }
                      : null)
                  if (!artifact) return null
                  return (
                    <ArtifactUnlock
                      artifact={artifact}
                      unlocked={
                        unlockedArtifactIds.includes(artifact.id) ||
                        Boolean(discovery)
                      }
                    />
                  )
                })()}
                {item.kind === 'world-milestone' && (
                  <section className="zc-world-milestone">
                    <p className="zc-kicker">World preview</p>
                    <h2>{item.title}</h2>
                    <p>{item.detail}</p>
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
        </>
      )}
    </section>
  )
}
