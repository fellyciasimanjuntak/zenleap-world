import { useEffect, useRef, useState } from 'react'
import type { AnswerRecord, Question } from '../../data/zencore/types'
import { InlineAnswerFeedback } from './InlineAnswerFeedback'

export function QuestionCard({
  question,
  answer,
  combo = 0,
  onSubmit,
  onSkip,
  onNext,
  onReview,
  reducedMotion,
  last,
}: {
  question: Question
  answer?: AnswerRecord
  combo?: number
  onSubmit: (input: { selectedOptionIds?: string[]; numericAnswer?: number }) => void
  onSkip: () => void
  onNext: () => void
  onReview: () => void
  reducedMotion: boolean
  last: boolean
}) {
  const locked = Boolean(answer && !answer.skipped)
  const [selected, setSelected] = useState<string[]>(answer?.selectedOptionIds ?? [])
  const [numeric, setNumeric] = useState(answer?.numericAnswer?.toString() ?? '')

  const result = useRef<HTMLDivElement>(null)
  const submitted = useRef(false)

  // Wait for the new page to mount. Restoring saved answers should never move the feed.
  useEffect(() => {
    if (!submitted.current || !answer) return
    submitted.current = false
    result.current?.focus({ preventScroll: true })
    result.current?.scrollIntoView({ block: 'start', behavior: reducedMotion ? 'instant' : 'smooth' })
  }, [answer, reducedMotion])

  function submit(input: Parameters<typeof onSubmit>[0]) {
    submitted.current = true
    onSubmit(input)
  }

  function toggleOption(id: string) {
    if (locked) return
    if (question.type === 'single') {
      setSelected([id])
      submit({ selectedOptionIds: [id] })
      return
    }
    setSelected(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]))
  }

  function submitMultiple() {
    if (locked || question.type !== 'multiple' || !selected.length) return
    submit({ selectedOptionIds: selected })
  }

  function submitNumeric() {
    if (locked || question.type !== 'numeric') return
    const value = Number(numeric.replace(',', '.'))
    if (Number.isNaN(value) || numeric.trim() === '') return
    submit({ numericAnswer: value })
  }

  return (
    <>
      <div className="zc-feed-item">
        <article className="zc-question-card">
          <div className="zc-question-card__meta">
            <span>{question.subject.replace(/-/g, ' ')}</span>
            <span>{question.topic}</span>
          </div>
          <h2>{question.prompt}</h2>

          {question.type === 'multiple' && <p className="zc-muted">Pilih semua jawaban yang benar.</p>}
          {question.type !== 'numeric' && question.options && (
            <div className="zc-options" role="group" aria-label="Answer choices">
              {question.options.map((option, i) => {
                const isSelected = selected.includes(option.id)
                const isCorrectChoice = locked && !answer?.skipped && question.correctOptionIds?.includes(option.id)
                const isWrongPick = locked && isSelected && !isCorrectChoice
                let state = isSelected ? 'is-selected' : ''
                if (isCorrectChoice) state = 'is-correct'
                else if (isWrongPick) state = 'is-wrong'
                return (
                  <button
                    key={option.id}
                    type="button"
                    className={`zc-option ${state}`}
                    disabled={locked}
                    onClick={() => toggleOption(option.id)}
                  >
                    <span className="zc-option__mark" aria-hidden="true">
                      {isCorrectChoice ? '✓' : isWrongPick ? '×' : isSelected ? '✓' : String.fromCharCode(65 + i)}
                    </span>
                    {option.label}
                  </button>
                )
              })}
            </div>
          )}

          {question.type === 'numeric' && (
            <label className="zc-numeric">
              <span>Jawabanmu</span>
              <input
                inputMode="decimal"
                enterKeyHint="done"
                value={numeric}
                disabled={locked}
                onChange={e => setNumeric(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') submitNumeric()
                }}
                placeholder="Masukkan angka"
              />
            </label>
          )}

          {!locked && (
            <div className="zc-question-actions">
              <button type="button" className="zc-btn zc-btn--ghost" onClick={() => { submitted.current = true; onSkip() }}>
                Lewati
              </button>
              {question.type === 'multiple' && (
                <button
                  type="button"
                  className="zc-btn zc-btn--primary"
                  onClick={submitMultiple}
                  disabled={selected.length === 0}
                >
                  Periksa
                </button>
              )}
              {question.type === 'numeric' && (
                <button
                  type="button"
                  className="zc-btn zc-btn--primary"
                  onClick={submitNumeric}
                  disabled={numeric.trim() === ''}
                >
                  Periksa
                </button>
              )}
            </div>
          )}

          {locked && (
            <button type="button" className="zc-btn zc-btn--primary" onClick={onReview}>
              Lihat penjelasan ↓
            </button>
          )}
        </article>
      </div>
      {answer && (
        <div className="zc-feed-item" ref={result} tabIndex={-1} aria-label="Penjelasan">
          <section className="zc-question-card zc-answer-details">
            <p className="zc-kicker">{answer.skipped ? 'Dilewati' : 'Penjelasan'}</p>
            <h2>{question.prompt}</h2>
            {answer.skipped ? (
              <button type="button" className="zc-btn zc-btn--ghost" onClick={() => {
                result.current?.previousElementSibling?.scrollIntoView({ block: 'start', behavior: reducedMotion ? 'instant' : 'smooth' })
              }}>Coba lagi</button>
            ) : (
              <InlineAnswerFeedback
                correct={answer.correct}
                correctAnswer={question.type === 'numeric'
                  ? String(question.correctNumber)
                  : question.options?.filter(option => question.correctOptionIds?.includes(option.id))
                      .map(option => option.label).join(', ') ?? ''}
                explanation={question.explanation}
                xp={answer.rewarded ? question.xp : 0}
                combo={answer.correct ? Math.max(combo, 1) : 0}
                alreadyRewarded={answer.correct && !answer.rewarded}
              />
            )}
            {last ? (
              <button type="button" className="zc-btn zc-btn--primary" onClick={onNext}>Lihat hasil</button>
            ) : (
              <p className="zc-muted">Scroll ke bawah untuk soal berikutnya ↓</p>
            )}
          </section>
        </div>
      )}
    </>
  )
}
