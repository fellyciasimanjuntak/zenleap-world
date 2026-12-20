import { navigate, openSubject } from '../../navigation'
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import {
  funFacts,
  getQuestion,
} from '../../data/zencore/feed'
import { allSkills, getLesson, getSkill, skillAnswerKey } from '../../data/zencore/lessons'
import { subjectTabs } from '../../data/zencore/subjects'
import { useZenCore } from '../../store/zencoreStore'
import { CuriosityCarousel } from './CuriosityCarousel'
import { Home } from './Home'
import { SubjectPath } from './SubjectPath'
import { ProgressBar } from './ProgressBar'
import { QuestionCard } from './QuestionCard'
import { SubjectTabs } from './SubjectTabs'

const subjectOrder = subjectTabs.map(t => t.id)

export function BrainFeed() {
  const activeSubject = useZenCore(s => s.activeSubject)
  const feedIndex = useZenCore(s => s.feedIndex[activeSubject] ?? 0)
  const setFeedIndex = useZenCore(s => s.setFeedIndex)
  const globalAnswers = useZenCore(s => s.answers)
  const skillAnswers = useZenCore(s => s.skillAnswers)
  const submitAnswer = useZenCore(s => s.submitAnswer)
  const skipQuestion = useZenCore(s => s.skipQuestion)
  const savedFactIds = useZenCore(s => s.savedFactIds)
  const toggleSaveFact = useZenCore(s => s.toggleSaveFact)
  const markFactViewed = useZenCore(s => s.markFactViewed)
  const settings = useZenCore(s => s.settings)
  const combo = useZenCore(s => s.stats.streak)
  const activeLessonId = useZenCore(s => s.activeLessonId)
  const lessonFeed = useZenCore(s => s.lessonFeed)

  const showPath = !activeLessonId
  const answers = useMemo(() => {
    if (!lessonFeed) return globalAnswers
    const records: typeof globalAnswers = {}
    for (const item of lessonFeed) {
      if (item.kind === 'question' && item.skillId) {
        records[item.questionId] = skillAnswers[skillAnswerKey(item.skillId, item.questionId)]
      }
    }
    return records
  }, [lessonFeed, globalAnswers, skillAnswers])
  const skill = activeLessonId ? getSkill(activeLessonId) : undefined
  const lesson = activeLessonId
    ? getLesson(activeLessonId) ?? (skill ? getLesson(skill.lessonId) : undefined)
    : undefined
  const practiceTitle = skill?.title ?? lesson?.title

  const scrollerRef = useRef<HTMLDivElement>(null)
  const [slide, setSlide] = useState('')
  const gesture = useRef<{ x: number; y: number; axis: 'x' | 'y' | null } | null>(null)

  const questions = (lessonFeed ?? []).filter(item => item.kind === 'question')
  const records = questions.map(item => answers[item.questionId])
  const answered = records.filter(record => record && !record.skipped).length
  const correct = records.filter(record => record?.correct).length
  const firstPending = records.findIndex(record => !record)
  const complete = questions.length > 0 && firstPending < 0
  const resultIndex = questions.length * 2
  const insightIndex = resultIndex + 1
  const lastPage = complete ? insightIndex : firstPending * 2
  const questionLocked = feedIndex === firstPending * 2
  const pool = funFacts.filter(fact => fact.subject === activeSubject)
  const offset = lesson ? allSkills(lesson.subject).findIndex(entry => entry.id === (skill ?? lesson.skills[0]).id) : 0
  const facts = pool.length ? [0, 1, 2].map(i => pool[(offset + i) % pool.length]) : []

  function finish() {
    useZenCore.getState().collectPracticeRewards()
    navigate({ mode: undefined, letter: undefined }, true)
  }

  useEffect(() => {
    const el = scrollerRef.current
    if (!el || showPath) return
    const child = el.children[feedIndex] as HTMLElement | undefined
    if (child) child.scrollIntoView({ behavior: 'instant', block: 'start' })
  }, [activeSubject, activeLessonId, lessonFeed]) // eslint-disable-line react-hooks/exhaustive-deps

  function scrollToIndex(index: number) {
    const next = Math.max(0, Math.min(lastPage, index))
    ;(scrollerRef.current?.children[next] as HTMLElement | undefined)?.scrollIntoView({
      behavior: settings.reducedMotion ? 'auto' : 'smooth',
      block: 'start',
    })
  }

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
    if (next) {
      setSlide(delta > 0 ? 'from-right' : 'from-left')
      openSubject(next)
    }
  }

  function onPointerDown(e: PointerEvent) {
    if (!e.isPrimary) return
    gesture.current = { x: e.clientX, y: e.clientY, axis: null }
  }
  function onPointerMove(e: PointerEvent) {
    const g = gesture.current
    if (!g) return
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
    if (!g || g.axis !== 'x') return
    const dx = e.clientX - g.x
    if (Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(e.clientY - g.y) * 1.4) return
    switchSubjectByDelta(dx < 0 ? 1 : -1)
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return
    if (e.key === 'ArrowRight') switchSubjectByDelta(1)
    if (e.key === 'ArrowLeft') switchSubjectByDelta(-1)
    if (showPath) return
    if (['ArrowDown', 'PageDown', 'ArrowUp', 'PageUp'].includes(e.key)) {
      e.preventDefault()
      scrollToIndex(feedIndex + (e.key.endsWith('Down') ? 1 : -1))
    }
  }

  return (
    <section className="zc-brain-feed" onKeyDown={onKeyDown} tabIndex={-1} aria-label="Belajar">
      {showPath && <div className="zc-feed-topbar">
        <SubjectTabs
          active={activeSubject}
          onChange={id => {
            setSlide(subjectOrder.indexOf(id) > subjectOrder.indexOf(activeSubject) ? 'from-right' : 'from-left')
            openSubject(id)
          }}
        />
      </div>}

      {showPath ? (
        <div
          className={`zc-path-swipe ${activeSubject === 'for-you' ? '' : 'has-course'} ${slide}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={() => { gesture.current = null }}
          onAnimationEnd={() => setSlide('')}
        >
          {activeSubject === 'for-you'
            ? <Home onSelect={id => switchSubjectByDelta(subjectOrder.indexOf(id))} />
            : <SubjectPath key={activeSubject} subject={activeSubject} />}
        </div>
      ) : (
        <>
          {practiceTitle && (
            <div className="zc-lesson-banner">
              <button type="button" className="zc-btn zc-btn--ghost" onClick={complete ? finish : () => navigate({ mode: undefined }, true)}>
                Kembali
              </button>
              <span>
                {skill ? 'Latihan' : 'Ulasan'} · {practiceTitle}
              </span>
              <small>{feedIndex === insightIndex ? 'Insight' : feedIndex === resultIndex ? 'Hasil' : `${Math.floor(feedIndex / 2) + 1} / ${questions.length}`}</small>
              <ProgressBar label="Progres latihan" done={answered} total={questions.length} />
            </div>
          )}
          <div
            className={`zc-feed-scroller ${questionLocked ? 'is-answer-locked' : ''}`}
            ref={scrollerRef}
            onScroll={({ currentTarget }) => {
              const page = Math.round(currentTarget.scrollTop / (currentTarget.clientHeight || 1))
              const index = Math.max(0, Math.min(lastPage, page))
              if (index !== feedIndex) setFeedIndex(activeSubject, index)
            }}
          >
            {questions.slice(0, Math.floor(lastPage / 2) + 1).map((item, index) => {
              const question = getQuestion(item.questionId)!
              return (
                <QuestionCard
                  key={item.id}
                  question={question}
                  onNext={() => scrollToIndex(index * 2 + 2)}
                  onReview={() => scrollToIndex(index * 2 + 1)}
                  reducedMotion={settings.reducedMotion}
                  last={index === questions.length - 1}
                  answer={answers[question.id]}
                  combo={combo}
                  onSkip={() => handleSkip(question.id)}
                  onSubmit={input => handleSubmit(question.id, input)}
                />
              )
            })}
            {complete && (
              <div className="zc-feed-item">
                <section className="zc-practice-result zc-panel">
                  <p className="zc-kicker">Hasil latihan</p>
                  <h2>{correct === questions.length ? 'Semua jawaban benar!' : 'Latihan selesai'}</h2>
                  <strong>{correct} / {questions.length}</strong>
                  <p>{correct} benar · {answered - correct} salah · {questions.length - answered} dilewati</p>
                  <div className="zc-result-answers">
                    {records.map((record, index) => (
                      <button type="button" key={questions[index].id}
                        className={record.skipped ? '' : record.correct ? 'is-correct' : 'is-wrong'}
                        aria-label={`Soal ${index + 1}, ${record.skipped ? 'dilewati' : record.correct ? 'benar' : 'salah'}`}
                        onClick={() => scrollToIndex(index * 2)}>
                        {index + 1} {record.skipped ? '–' : record.correct ? '✓' : '×'}
                      </button>
                    ))}
                  </div>
                  <button type="button" className="zc-btn zc-btn--primary" onClick={() => scrollToIndex(insightIndex)}>
                    Lihat Insight ↓
                  </button>
                </section>
              </div>
            )}
            {complete && (
              <div className="zc-feed-item">
                <CuriosityCarousel
                  facts={facts}
                  savedFactIds={savedFactIds}
                  onToggleSave={toggleSaveFact}
                  active={feedIndex === insightIndex}
                  onView={markFactViewed}
                  onFinish={finish}
                />
              </div>
            )}
          </div>
        </>
      )}
    </section>
  )
}
