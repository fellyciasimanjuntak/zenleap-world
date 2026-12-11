// changed by Cursor: explanation next page; occasional TikTok clip after answer
import { pickAnswerVideo } from '../../data/zencore/videos'
import type { AnswerRecord, Question } from '../../data/zencore/types'
import { AnswerTikTokVideo } from './AnswerTikTokVideo'

export function AnswerResultCard({
  question,
  answer,
  combo,
}: {
  question: Question
  answer?: AnswerRecord
  combo: number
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
      <section className="zc-answer-result is-skipped">
        <p className="zc-kicker">Skipped</p>
        <h2>No mastery credit</h2>
        <p>{question.explanation}</p>
        <p className="zc-feedback__hint">Swipe up for the next card</p>
      </section>
    )
  }

  const correct = answer.correct
  const clip = pickAnswerVideo(question)
  return (
    <section className={`zc-answer-result ${correct ? 'is-correct' : 'is-incorrect'}${clip ? ' has-tiktok' : ''}`}>
      <p className="zc-kicker">{correct ? 'Correct' : 'Not quite'}</p>
      <div className="zc-answer-result__badges">
        {correct && answer.rewarded && <span className="zc-feedback__xp">+{question.xp} XP</span>}
        {correct && combo > 0 && <span className="zc-feedback__combo">Combo ×{combo}</span>}
        {correct && !answer.rewarded && <span className="zc-feedback__xp">Already counted</span>}
      </div>

      {/* Video-first when a clip is attached so the TikTok frame is visible without scrolling. */}
      {clip && <AnswerTikTokVideo video={clip} />}

      <h2>{question.prompt}</h2>

      {question.type !== 'numeric' && question.options && (
        <div className="zc-options zc-options--readonly">
          {question.options.map(option => {
            const selected = answer.selectedOptionIds?.includes(option.id)
            const isCorrectChoice = question.correctOptionIds?.includes(option.id)
            let state = ''
            if (isCorrectChoice) state = 'is-correct'
            else if (selected) state = 'is-wrong'
            return (
              <div key={option.id} className={`zc-option ${state}`}>
                <span className="zc-option__mark" aria-hidden="true">
                  {isCorrectChoice ? '●' : selected ? '×' : '○'}
                </span>
                {option.label}
              </div>
            )
          })}
        </div>
      )}

      {question.type === 'numeric' && (
        <div className="zc-numeric-result">
          <span>Your answer: {answer.numericAnswer ?? '—'}</span>
          <strong>Correct: {question.correctNumber}</strong>
        </div>
      )}

      <div className={`zc-feedback ${correct ? 'is-correct' : 'is-incorrect'}`}>
        <p>{question.explanation}</p>
        <p className="zc-feedback__hint">Swipe up for the next card</p>
      </div>
    </section>
  )
}
