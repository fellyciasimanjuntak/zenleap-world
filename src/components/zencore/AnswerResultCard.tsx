// changed by Cursor: celebration result + occasional TikTok clip after answer
import { pickAnswerVideo } from '../../data/zencore/videos'
import type { AnswerRecord, Question } from '../../data/zencore/types'
import { AnswerTikTokVideo } from './AnswerTikTokVideo'

export function AnswerResultCard({
  question,
  answer,
  combo,
  onNext,
  nextLabel = 'NEXT QUESTION',
}: {
  question: Question
  answer?: AnswerRecord
  combo: number
  onNext?: () => void
  nextLabel?: string
}) {
  if (!answer) {
    return (
      <section className="zc-answer-result is-pending">
        <p className="zc-kicker">Result</p>
        <h2>Answer the previous question first</h2>
        <p className="zc-muted">Swipe back, pick an answer, then this page unlocks.</p>
      </section>
    )
  }

  if (answer.skipped) {
    return (
      <section className="zc-answer-result zc-answer-result--celebrate is-skipped">
        <div className="zc-celebrate__burst" aria-hidden="true" />
        <div className="zc-celebrate__hero">
          <div className="zc-celebrate__mark" aria-hidden="true">
            —
          </div>
          <h2 className="zc-celebrate__title">SKIPPED.</h2>
          <p className="zc-celebrate__xp">No XP this round</p>
        </div>
        <button type="button" className="zc-celebrate__cta" onClick={onNext}>
          {nextLabel} <span aria-hidden="true">→</span>
        </button>
      </section>
    )
  }

  const correct = answer.correct
  const xpShown = correct && answer.rewarded ? question.xp : correct ? 0 : 0
  const comboShown = correct ? Math.max(combo, 1) : 0
  const clip = pickAnswerVideo(question)

  return (
    <section
      className={`zc-answer-result zc-answer-result--celebrate ${correct ? 'is-correct' : 'is-incorrect'}${clip ? ' has-tiktok' : ''}`}
    >
      <div className="zc-celebrate__burst" aria-hidden="true" />

      {correct && comboShown > 0 && (
        <div className="zc-celebrate__combo-pill">
          <i className="zc-celebrate__flame" aria-hidden="true" />
          {comboShown}x COMBO
        </div>
      )}

      <div className="zc-celebrate__hero">
        <div className="zc-celebrate__mark" aria-hidden="true">
          {correct ? '✓' : '×'}
        </div>
        <h2 className="zc-celebrate__title">{correct ? 'NAILED IT.' : 'NOT QUITE.'}</h2>
        <p className="zc-celebrate__xp">
          {correct ? (answer.rewarded ? `+${question.xp} XP` : 'Already counted') : 'Keep going'}
        </p>
      </div>

      {clip && <AnswerTikTokVideo video={clip} />}

      {!clip && (
        <div className="zc-celebrate__stats">
          <article>
            <span className="zc-celebrate__stat-icon is-bars" aria-hidden="true" />
            <strong>{correct ? `${comboShown}x` : '—'}</strong>
            <em>Combo</em>
          </article>
          <article>
            <span className="zc-celebrate__stat-icon is-bolt" aria-hidden="true" />
            <strong>{correct && answer.rewarded ? `+${xpShown}` : '+0'}</strong>
            <em>XP earned</em>
          </article>
        </div>
      )}

      <button type="button" className="zc-celebrate__cta" onClick={onNext}>
        {nextLabel} <span aria-hidden="true">→</span>
      </button>
    </section>
  )
}
