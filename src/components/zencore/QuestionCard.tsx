// changed by Cursor: instant result on single-choice; submit only for multi/numeric
import { useState } from 'react'
import type { AnswerRecord, Question } from '../../data/zencore/types'
import { InlineAnswerFeedback } from './InlineAnswerFeedback'

export function QuestionCard({
  question,
  answer,
  onSubmit,
  onSkip,
  reducedMotion,
}: {
  question: Question
  answer?: AnswerRecord
  onSubmit: (input: { selectedOptionIds?: string[]; numericAnswer?: number }) => {
    correct: boolean
    explanation: string
    xp: number
    alreadyRewarded: boolean
    combo: number
  }
  onSkip: () => void
  reducedMotion?: boolean
}) {
  const locked = Boolean(answer && !answer.skipped)
  const [selected, setSelected] = useState<string[]>(answer?.selectedOptionIds ?? [])
  const [numeric, setNumeric] = useState(answer?.numericAnswer?.toString() ?? '')
  const [result, setResult] = useState<{
    correct: boolean
    explanation: string
    xp: number
    alreadyRewarded: boolean
    combo: number
  } | null>(
    locked
      ? {
          correct: answer!.correct,
          explanation: question.explanation,
          xp: 0,
          alreadyRewarded: true,
          combo: 0,
        }
      : null,
  )

  function applyResult(next: {
    correct: boolean
    explanation: string
    xp: number
    alreadyRewarded: boolean
    combo: number
  }) {
    setResult(next)
  }

  function toggleOption(id: string) {
    if (locked || result) return
    if (question.type === 'single') {
      setSelected([id])
      // Immediate result — no extra tap.
      applyResult(onSubmit({ selectedOptionIds: [id] }))
      return
    }
    setSelected(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]))
  }

  function submit() {
    if (locked || result) return
    if (question.type === 'numeric') {
      const value = Number(numeric)
      if (Number.isNaN(value)) return
      applyResult(onSubmit({ numericAnswer: value }))
      return
    }
    if (!selected.length) return
    applyResult(onSubmit({ selectedOptionIds: selected }))
  }

  const showXpBurst = Boolean(result?.correct && result.xp > 0 && !reducedMotion)
  const needsSubmit = question.type === 'multiple' || question.type === 'numeric'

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
            const isCorrectChoice = question.correctOptionIds?.includes(option.id)
            let state = ''
            if (result || locked) {
              if (isCorrectChoice) state = 'is-correct'
              else if (isSelected) state = 'is-wrong'
            } else if (isSelected) state = 'is-selected'
            return (
              <button
                key={option.id}
                type="button"
                className={`zc-option ${state}`}
                disabled={Boolean(result || locked)}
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
            value={numeric}
            disabled={Boolean(result || locked)}
            onChange={e => setNumeric(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') submit()
            }}
            placeholder="Type a number"
          />
        </label>
      )}

      {!result && !locked && (
        <div className="zc-question-actions">
          <button type="button" className="zc-btn zc-btn--ghost" onClick={onSkip}>
            Skip
          </button>
          {needsSubmit && (
            <button
              type="button"
              className="zc-btn zc-btn--primary"
              onClick={submit}
              disabled={question.type === 'numeric' ? numeric.trim() === '' : selected.length === 0}
            >
              Submit
            </button>
          )}
        </div>
      )}

      {(result || (locked && answer && !answer.skipped)) && (
        <InlineAnswerFeedback
          correct={(result ?? { correct: answer!.correct }).correct}
          explanation={result?.explanation ?? question.explanation}
          xp={result?.xp ?? 0}
          combo={result?.combo}
          alreadyRewarded={result?.alreadyRewarded ?? true}
        />
      )}

      {showXpBurst && (
        <div className="zc-xp-burst" aria-hidden="true">
          +{result!.xp} XP
        </div>
      )}
    </article>
  )
}
