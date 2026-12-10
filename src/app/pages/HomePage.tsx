// changed by Cursor: Home page matching ZenLEAP retail Continue Learning + Rekomendasi
import practiceMock from '../../data/zencore/practiceMock.json'
import { COURSE_COPY, type AppView } from '../nav'

const continueCards = [
  { id: 'penalaran-verbal', lesson: 'Lesson 1 · Materi 2 dari 6', level: 36 },
  { id: 'penalaran-matematis', lesson: 'Lesson 11 · Materi 5 dari 6', level: 53 },
  { id: 'pengetahuan-umum', lesson: 'Lesson 1 · Materi 1 dari 4', level: 12 },
]

export function HomePage({ onNavigate }: { onNavigate: (view: AppView) => void }) {
  const courses = practiceMock.fundamentalsCatalog

  return (
    <div className="zl-home">
      <section className="zl-section">
        <div className="zl-section-head">
          <h2>Continue Learning</h2>
          <div className="zl-carousel-nav">
            <button type="button" aria-label="Prev">‹</button>
            <button type="button" aria-label="Next">›</button>
          </div>
        </div>
        <div className="zl-continue-row">
          {continueCards.map(card => {
            const copy = COURSE_COPY[card.id]
            return (
              <article key={card.id} className="zl-continue-card">
                <div className="zl-continue-icon" data-course={card.id} aria-hidden />
                <div className="zl-continue-body">
                  <h3>{copy?.short ?? copy?.title ?? card.id}</h3>
                  <p>{card.lesson}</p>
                  <div className="zl-seg-bar" aria-hidden>
                    {Array.from({ length: 10 }, (_, i) => <i key={i} className={i < Math.max(1, Math.round(card.level / 10)) ? 'is-on' : ''} />)}
                  </div>
                  <span>Level {card.level}/100</span>
                  <div className="zl-card-actions">
                    <button type="button" className="zl-btn zl-btn-primary" onClick={() => onNavigate({ name: 'course', courseId: card.id })}>Continue</button>
                    <button type="button" className="zl-btn zl-btn-fast" onClick={() => onNavigate({ name: 'practice', courseId: card.id })}>Fast Track</button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      <section className="zl-section">
        <div className="zl-section-head">
          <h2>Rekomendasi</h2>
          <button type="button" className="zl-linkish">Lihat semua</button>
        </div>
        <div className="zl-reco-grid">
          {courses.map(course => {
            const copy = COURSE_COPY[course.id]
            return (
              <button key={course.id} type="button" className="zl-reco-card" onClick={() => onNavigate({ name: 'course', courseId: course.id })}>
                <div className="zl-reco-art" data-course={course.id} aria-hidden />
                <div className="zl-reco-body">
                  <h3>{copy?.title ?? course.name}</h3>
                  <p>{copy?.blurb ?? course.pitch}</p>
                  <div className="zl-tags">
                    {(course.levels ?? [copy?.tag]).filter(Boolean).map(tag => <span key={tag}>{tag}</span>)}
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}
