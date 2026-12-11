// changed by Cursor: answer-only card; single/numeric instant; submit only for multiple
import { useState } from 'react'
import type { AnswerRecord, Question } from '../../data/zencore/types'

export function QuestionCard({
  question,
  answer,
  onSubmit,
  onSkip,
}: {
  question: Question
  answer?: AnswerRecord
  onSubmit: (input: { selectedOptionIds?: string[]; numericAnswer?: number }) => void
  onSkip: () => void
}) {
  const locked = Boolean(answer)
  const [selected, setSelected] = useState<string[]>(answer?.selectedOptionIds ?? [])
  const [numeric, setNumeric] = useState(answer?.numericAnswer?.toString() ?? '')

  function toggleOption(id: string) {
    if (locked) return
    if (question.type === 'single') {
      setSelected([id])
      onSubmit({ selectedOptionIds: [id] })
      return
    }
    setSelected(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]))
  }

  function submitMultiple() {
    if (locked || question.type !== 'multiple' || !selected.length) return
    onSubmit({ selectedOptionIds: selected })
  }

  function submitNumeric() {
    if (locked || question.type !== 'numeric') return
    const value = Number(numeric)
    if (Number.isNaN(value) || numeric.trim() === '') return
    onSubmit({ numericAnswer: value })
  }

  return (
    <article className="zc-question-card">
      <div className="zc-question-card__meta">
        <span>{question.subject.replace(/-/g, ' ')}</span>
        <span>{question.topic}</span>
      </div>
      <h2>{question.prompt}</h2>

      {question.type !== 'numeric' && question.options && (
        <div className="zc-options" role="group" aria-label="Answer choices">
          {question.options.map(option => {
            const isSelected = selected.includes(option.id)
            return (
              <button
                key={option.id}
                type="button"
                className={`zc-option ${isSelected ? 'is-selected' : ''}`}
                disabled={locked}
                onClick={() => toggleOption(option.id)}
              >
                <span className="zc-option__mark" aria-hidden="true">
                  {question.type === 'multiple' ? (isSelected ? '▣' : '□') : isSelected ? '●' : '○'}
                </span>
                {option.label}
              </button>
            )
          })}
        </div>
      )}

      {question.type === 'numeric' && (
        <label className="zc-numeric">
          <span>Your answer</span>
          <input
            inputMode="decimal"
            enterKeyHint="done"
            value={numeric}
            disabled={locked}
            onChange={e => setNumeric(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') submitNumeric()
            }}
            placeholder="Type a number, then Done / Enter"
          />
        </label>
      )}

      {!locked && (
        <div className="zc-question-actions">
          <button type="button" className="zc-btn zc-btn--ghost" onClick={onSkip}>
            Skip
          </button>
          {question.type === 'multiple' && (
            <button
              type="button"
              className="zc-btn zc-btn--primary"
              onClick={submitMultiple}
              disabled={selected.length === 0}
            >
              Submit
            </button>
          )}
          {question.type === 'numeric' && (
            <button
              type="button"
              className="zc-btn zc-btn--primary"
              onClick={submitNumeric}
              disabled={numeric.trim() === ''}
            >
              Done
            </button>
          )}
        </div>
      )}

      {locked && <p className="zc-feedback__hint">Swipe up to see the explanation</p>}
    </article>
  )
}
