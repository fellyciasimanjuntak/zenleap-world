// changed by Cursor: inline instant result with XP + combo
export function InlineAnswerFeedback({
  correct,
  correctAnswer,
  explanation,
  xp,
  combo,
  alreadyRewarded,
}: {
  correct: boolean
  correctAnswer: string
  explanation: string
  xp: number
  combo?: number
  alreadyRewarded?: boolean
}) {
  return (
    <div className={`zc-feedback ${correct ? 'is-correct' : 'is-incorrect'}`} role="status">
      <div className="zc-feedback__title">
        {correct ? 'Benar' : 'Belum tepat'}
        {correct && xp > 0 && <span className="zc-feedback__xp">+{xp} XP</span>}
        {correct && typeof combo === 'number' && combo > 0 && (
          <span className="zc-feedback__combo">Kombo ×{combo}</span>
        )}
        {correct && alreadyRewarded && <span className="zc-feedback__xp">XP sudah dihitung</span>}
      </div>
      <p>Jawaban benar <strong>{correctAnswer}</strong></p>
      <p>{explanation}</p>
    </div>
  )
}
