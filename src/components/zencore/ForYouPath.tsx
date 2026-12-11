// changed by Cursor: For You = sequential Brilliant-style path, review only (not direct learn)
import { useState } from 'react'
import { lessonProgress, pathSubjects, subjectPaths } from '../../data/zencore/lessons'
import { subjectTabs } from '../../data/zencore/subjects'
import type { SubjectId } from '../../data/zencore/types'
import { useZenCore } from '../../store/zencoreStore'

export function ForYouPath({
  onReviewLesson,
}: {
  onReviewLesson: (lessonId: string) => void
}) {
  const answers = useZenCore(s => s.answers)
  const [pathSubject, setPathSubject] = useState<Exclude<SubjectId, 'for-you'>>('matematis')
  const lessons = subjectPaths[pathSubject]

  return (
    <section className="zc-foryou-path">
      <header className="zc-page-header">
        <p className="zc-kicker">For You</p>
        <h1>Your path</h1>
        <p className="zc-lede">
          Sequential learning across 5 subjects. Open a lesson to <strong>review</strong> with the same
          practice cards — this tab is not a free scroll feed.
        </p>
      </header>

      <div className="zc-path-subjects" role="tablist" aria-label="Path subjects">
        {pathSubjects.map(id => {
          const label = subjectTabs.find(t => t.id === id)?.label ?? id
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={pathSubject === id}
              className={pathSubject === id ? 'is-active' : undefined}
              onClick={() => setPathSubject(id)}
            >
              {label}
            </button>
          )
        })}
      </div>

      <ol className="zc-lesson-path">
        {lessons.map((lesson, i) => {
          const progress = lessonProgress(lesson, answers)
          const prev = i === 0 ? null : lessons[i - 1]
          const prevDone = prev ? lessonProgress(prev, answers).pct >= 60 : true
          const unlocked = prevDone
          const reviewed = progress.pct > 0
          return (
            <li key={lesson.id} className={`${unlocked ? 'is-unlocked' : 'is-locked'} ${reviewed ? 'is-reviewed' : ''}`}>
              <button
                type="button"
                className="zc-lesson-node"
                disabled={!unlocked}
                onClick={() => unlocked && onReviewLesson(lesson.id)}
                aria-label={`${lesson.index}. ${lesson.title}`}
              >
                <span className="zc-lesson-node__circle">{lesson.index}</span>
              </button>
              <div className="zc-lesson-node__meta">
                <strong>{lesson.title}</strong>
                <span>
                  {unlocked
                    ? reviewed
                      ? `Review · ${progress.pct}%`
                      : 'Ready to review'
                    : 'Locked · finish previous lesson first'}
                </span>
                <div className="zc-lesson-segments" aria-hidden="true">
                  {Array.from({ length: 10 }, (_, s) => (
                    <i key={s} className={s < Math.round(progress.pct / 10) ? 'is-on' : undefined} />
                  ))}
                </div>
              </div>
              {unlocked && (
                <button
                  type="button"
                  className="zc-lesson-review"
                  onClick={() => onReviewLesson(lesson.id)}
                  aria-label={`Review ${lesson.title}`}
                >
                  ↻
                </button>
              )}
            </li>
          )
        })}
      </ol>

      <p className="zc-muted zc-foryou-note">
        Switch to a subject tab to learn in the Brain Feed. For You stays a path map.
      </p>
    </section>
  )
}
