// changed by Cursor: Course page matching ZenLEAP retail course syllabus layout
import { COURSE_COPY, MATH_LESSONS, type AppView } from '../nav'

export function CoursePage({
  courseId,
  onNavigate,
}: {
  courseId: string
  onNavigate: (view: AppView) => void
}) {
  const copy = COURSE_COPY[courseId] ?? COURSE_COPY['penalaran-matematis']
  const lessons = courseId === 'penalaran-matematis'
    ? MATH_LESSONS
    : [
        { id: 1, title: 'Pembuka skill', pct: 100 },
        { id: 2, title: copy.title, pct: 40, open: true, skill: 'Latihan sesi mock' },
      ]

  return (
    <div className="zl-course">
      <aside className="zl-course-summary">
        <div className="zl-stamp" data-course={courseId} aria-hidden />
        <h1>{copy.title}</h1>
        <p className="zl-subcourses">{copy.subcourses} SUBCOURSES</p>
        <div className="zl-course-select">
          <span>🎓 {copy.tag}</span>
          <button type="button" aria-label="Bookmark">🔖</button>
        </div>
        <div className="zl-rank-card">
          <div className="zl-rank-top">
            <span className="zl-trophy" aria-hidden>🏆</span>
            <b>Peringkat #7 ›</b>
          </div>
          <div className="zl-rank-level">
            <span>Level <strong>53</strong> / 100</span>
            <div className="zl-seg-bar zl-seg-bar-dense" aria-hidden>
              {Array.from({ length: 12 }, (_, i) => <i key={i} className={i < 6 ? 'is-on' : ''} />)}
            </div>
          </div>
        </div>
        <div className="zl-card-actions zl-card-actions-stack">
          <button type="button" className="zl-btn zl-btn-primary" onClick={() => onNavigate({ name: 'notes', courseId })}>✦ Continue</button>
          <button type="button" className="zl-btn zl-btn-fast" onClick={() => onNavigate({ name: 'practice', courseId })}>⚡ Fast Track</button>
        </div>
      </aside>

      <section className="zl-syllabus">
        <div className="zl-syllabus-head">
          <h2>Daftar Materi</h2>
          <span>Lesson {lessons.length} · Materi 5/6</span>
        </div>
        <ol className="zl-lesson-list">
          {lessons.map(lesson => (
            <li key={lesson.id} className={lesson.open ? 'is-open' : ''}>
              <div className="zl-lesson-row">
                <span className="zl-lesson-num">{lesson.id}</span>
                <div className="zl-lesson-main">
                  <div className="zl-lesson-title-row">
                    <h3>{lesson.id}. {lesson.title}</h3>
                    <strong>{lesson.pct}%</strong>
                    <button type="button" className="zl-redo" aria-label="Ulangi">↻</button>
                    <button type="button" className="zl-expand" aria-label="Expand">▾</button>
                  </div>
                  <div className="zl-heat-bar" aria-hidden>
                    {Array.from({ length: 16 }, (_, i) => <i key={i} style={{ opacity: i < Math.round(lesson.pct / 6.25) ? 1 : 0.18 }} />)}
                  </div>
                  {lesson.open && lesson.skill && (
                    <button type="button" className="zl-skill-row" onClick={() => onNavigate({ name: 'notes', courseId })}>
                      <span className="zl-skill-letter">a</span>
                      <span>{lesson.skill}</span>
                      <span aria-hidden>📖</span>
                    </button>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
