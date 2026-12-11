// changed by Cursor: NAILED IT celebration after every 7 answers → next question
export function CheckpointResult({
  combo,
  xp,
  onNext,
}: {
  combo: number
  xp: number
  onNext?: () => void
}) {
  const comboShown = Math.max(0, combo)
  const xpShown = Math.max(0, xp)
  const success = xpShown > 0 || comboShown > 0

  return (
    <section
      className={`zc-answer-result zc-answer-result--celebrate ${success ? 'is-correct' : 'is-incorrect'}`}
    >
      <div className="zc-celebrate__burst" aria-hidden="true" />

      {success && comboShown > 0 && (
        <div className="zc-celebrate__combo-pill">
          <i className="zc-celebrate__flame" aria-hidden="true" />
          {comboShown}x COMBO
        </div>
      )}

      <div className="zc-celebrate__hero">
        <div className="zc-celebrate__mark" aria-hidden="true">
          {success ? '✓' : '×'}
        </div>
        <h2 className="zc-celebrate__title">{success ? 'NAILED IT.' : 'KEEP GOING.'}</h2>
        <p className="zc-celebrate__xp">{success ? `+${xpShown} XP` : 'No XP this round'}</p>
      </div>

      <div className="zc-celebrate__stats">
        <article>
          <span className="zc-celebrate__stat-icon is-bars" aria-hidden="true" />
          <strong>{comboShown > 0 ? `${comboShown}x` : '—'}</strong>
          <em>Combo</em>
        </article>
        <article>
          <span className="zc-celebrate__stat-icon is-bolt" aria-hidden="true" />
          <strong>{`+${xpShown}`}</strong>
          <em>XP earned</em>
        </article>
      </div>

      <button type="button" className="zc-celebrate__cta" onClick={onNext}>
        NEXT QUESTION <span aria-hidden="true">→</span>
      </button>
    </section>
  )
}
