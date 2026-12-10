// changed by Cursor: Result page matching ZenLEAP retail lesson-completed screen
import practiceMock from '../../data/zencore/practiceMock.json'
import { COURSE_COPY, type AppView } from '../nav'

export function ResultPage({
  courseId,
  onNavigate,
  onClose,
}: {
  courseId: string
  onNavigate: (view: AppView) => void
  onClose: () => void
}) {
  const copy = COURSE_COPY[courseId]
  const result = practiceMock.sessionResult
  // changed by Cursor: present result chrome close to retail screenshot layout
  const level = 54
  const progress = 18
  const xp = result['delta-progress'] && result['delta-progress'] > 40 ? result['delta-progress'] : 58
  const accuracy = result['session-accuracy'] ?? 75
  const filled = Math.max(1, Math.round(progress / 10))

  return (
    <div className="zl-focus zl-result-page">
      <header className="zl-focus-head">
        <div className="zl-focus-brand">
          <div className="zl-logo">Zen<span>LEAP</span></div>
          <span className="zl-course-chip">{copy?.title.replace(/^PENALARAN |^PENGETAHUAN /, '') ?? 'Course'}</span>
        </div>
        <div className="zl-practice-right">
          <span className="zl-avatar sm" aria-hidden>F</span>
          <button type="button" className="zl-gear" aria-label="Settings">⚙</button>
        </div>
      </header>

      <div className="zl-result-center">
        <h1>Lesson completed!</h1>
        <div className="zl-level-block">
          <span>Level</span>
          <b>{level}</b>
        </div>

        <div className="zl-result-progress">
          <div className="zl-progress-label">
            <span>Progress in level</span>
            <span>{progress} / 100</span>
          </div>
          <div className="zl-seg-bar zl-seg-bar-result" aria-hidden>
            {Array.from({ length: 10 }, (_, i) => <i key={i} className={i < filled ? 'is-on' : ''} />)}
          </div>
        </div>

        <div className="zl-result-stats">
          <div className="zl-stat is-xp">
            <div className="zl-stat-value"><b>{xp}</b><span aria-hidden>✦</span></div>
            <span>Total XP</span>
          </div>
          <div className="zl-stat is-acc">
            <div className="zl-stat-value"><b>{accuracy}</b></div>
            <span>Accuracy</span>
          </div>
        </div>

        <div className="zl-result-actions">
          <button type="button" className="zl-btn zl-btn-outline-wide" onClick={() => onNavigate({ name: 'practice', courseId })}>
            👁 Cek Pembahasan
          </button>
          <button type="button" className="zl-btn zl-btn-primary zl-btn-wide" onClick={() => onNavigate({ name: 'course', courseId })}>
            Continue
          </button>
        </div>
      </div>

      <button type="button" className="zl-fab-close" onClick={onClose} aria-label="Tutup">×</button>
    </div>
  )
}
