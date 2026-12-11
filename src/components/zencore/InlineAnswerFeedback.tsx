// changed by Cursor: inline instant result with XP + combo
export function InlineAnswerFeedback({
  correct,
  explanation,
  xp,
  combo,
  alreadyRewarded,
}: {
  correct: boolean
  explanation: string
  xp: number
  combo?: number
  alreadyRewarded?: boolean
}) {
  return (
    <div className={`zc-feedback ${correct ? 'is-correct' : 'is-incorrect'}`} role="status">
      <div className="zc-feedback__title">
        {correct ? 'Correct' : 'Not quite'}
        {correct && xp > 0 && <span className="zc-feedback__xp">+{xp} XP</span>}
        {correct && typeof combo === 'number' && combo > 0 && (
          <span className="zc-feedback__combo">Combo ×{combo}</span>
        )}
        {correct && alreadyRewarded && <span className="zc-feedback__xp">Already counted</span>}
      </div>
      <p>{explanation}</p>
      <p className="zc-feedback__hint">Swipe up for the next card</p>
    </div>
  )
}
