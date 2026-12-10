// changed by Cursor: Practice session page matching ZenLEAP retail practice chrome
import { useMemo, useState } from 'react'
import practiceMock from '../../data/zencore/practiceMock.json'
import { COURSE_COPY, type AppView } from '../nav'

type Choice = { idx: number; 'option-text': string }
type Problem = {
  'soal-id': string
  type: string
  'text-soal': string
  choices: Choice[]
  answer: number | number[]
  explanation: string
}

type CategorizeBlank = {
  id: string
  left?: string
  right?: string
  answer: string
}

type CategorizeProblem = {
  'soal-id': string
  type: 'categorize'
  instruction: string
  choices: string[]
  blanks: CategorizeBlank[]
}

const verbalProblems = practiceMock.practiceSession.data.problems as Problem[]
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

const CATEGORIZE_DEMO: CategorizeProblem = {
  'soal-id': 'demo-categorize-math',
  type: 'categorize',
  instruction:
    'Cocokkan isi kotaknya. Pilihan kanan yang tersedia (boleh dipakai ulang): 2,3,4,5,6,7,9. Untuk tiap persamaan, isi ___ dengan satu angka dari pilihan tersebut.',
  choices: ['2', '3', '4', '5', '6', '7', '9'],
  blanks: [
    { id: 'b1', left: '5x', right: '= 30', answer: '6' },
    { id: 'b2', right: 'x 3 = 21', answer: '7' },
    { id: 'b3', right: 'x 4 = 8', answer: '2' },
    { id: 'b4', left: '9x', right: '= 63', answer: '7' },
    { id: 'b5', left: '2x', right: '= 12', answer: '6' },
  ],
}

function typeLabel(type: string) {
  if (type === 'pilgan-multi') return 'Pilihan ganda (multi)'
  if (type === 'pilgan-single') return 'Pilihan ganda'
  if (type === 'categorize') return 'Categorize'
  return type
}

function buildDots(count: number) {
  return Array.from({ length: count }, (_, i) => i)
}

export function PracticePage({
  courseId,
  onNavigate,
  onClose,
}: {
  courseId: string
  onNavigate: (view: AppView) => void
  onClose: () => void
}) {
  const copy = COURSE_COPY[courseId]
  const useCategorize = courseId === 'penalaran-matematis'
  const problems = useMemo(() => (useCategorize ? [CATEGORIZE_DEMO, ...verbalProblems.slice(0, 5)] : verbalProblems), [useCategorize])
  const [qi, setQi] = useState(0)
  const [picked, setPicked] = useState<number[]>([])
  const [blankAnswers, setBlankAnswers] = useState<Record<string, string>>({})
  const [revealed, setRevealed] = useState(false)
  const problem = problems[Math.min(qi, problems.length - 1)]
  const isCategorize = problem.type === 'categorize'

  function toggle(idx: number) {
    if (revealed || isCategorize) return
    const multi = (problem as Problem).type === 'pilgan-multi'
    if (!multi) { setPicked([idx]); return }
    setPicked(prev => prev.includes(idx) ? prev.filter(v => v !== idx) : [...prev, idx])
  }

  function canSubmit() {
    if (isCategorize) {
      const blanks = (problem as CategorizeProblem).blanks
      return blanks.every(b => blankAnswers[b.id])
    }
    return picked.length > 0
  }

  function submit() {
    if (!canSubmit() || revealed) return
    setRevealed(true)
  }

  function next() {
    if (qi >= problems.length - 1) {
      onNavigate({ name: 'result', courseId })
      return
    }
    setQi(i => i + 1)
    setPicked([])
    setBlankAnswers({})
    setRevealed(false)
  }

  return (
    <div className="zl-focus zl-practice-page">
      <header className="zl-focus-head zl-practice-head">
        <div className="zl-focus-brand">
          <div className="zl-logo">Zen<span>LEAP</span></div>
          <span className="zl-course-chip">{copy?.title.replace(/^PENALARAN |^PENGETAHUAN /, '') ?? 'Practice'}</span>
        </div>
        <div className="zl-dot-progress" role="progressbar" aria-valuenow={qi + 1} aria-valuemin={1} aria-valuemax={problems.length}>
          {buildDots(problems.length).map(i => <span key={i} className={i === qi ? 'is-current' : i < qi ? 'is-done' : ''} />)}
        </div>
        <div className="zl-practice-right">
          <span className="zl-avatar sm" aria-hidden>F</span>
          <button type="button" className="zl-gear" aria-label="Settings">⚙</button>
        </div>
      </header>

      <div className="zl-practice-body">
        <div className="zl-type-row">
          <p>Tipe Soal: <b>{typeLabel(problem.type)}</b></p>
          <button type="button" className="zl-report">⚑ Laporkan Soal</button>
        </div>

        {isCategorize ? (
          <>
            <div className="zl-prompt-card">{(problem as CategorizeProblem).instruction}</div>
            <ul className="zl-blank-list">
              {(problem as CategorizeProblem).blanks.map(blank => {
                const value = blankAnswers[blank.id] || ''
                const correct = revealed && value === blank.answer
                const wrong = revealed && value && value !== blank.answer
                return (
                  <li key={blank.id} className={`zl-blank-row${correct ? ' is-correct' : ''}${wrong ? ' is-wrong' : ''}`}>
                    {blank.left ? <span className="zl-blank-text">{blank.left}</span> : null}
                    <label className="zl-blank-select">
                      <select
                        value={value}
                        disabled={revealed}
                        onChange={e => setBlankAnswers(prev => ({ ...prev, [blank.id]: e.target.value }))}
                      >
                        <option value="">Pilih...</option>
                        {(problem as CategorizeProblem).choices.map(opt => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                    </label>
                    {blank.right ? <span className="zl-blank-text">{blank.right}</span> : null}
                  </li>
                )
              })}
            </ul>
            {revealed && (
              <div className="zl-explain-card">
                <b>Pembahasan</b>
                <p>Isi blank dengan faktor yang membuat persamaan benar: 5×6=30, 7×3=21, 2×4=8, 9×7=63, 2×6=12.</p>
              </div>
            )}
          </>
        ) : (
          <>
            <div className="zl-prompt-card">{(problem as Problem)['text-soal']}</div>
            <ul className="zl-choice-list">
              {(problem as Problem).choices.map(c => {
                const on = picked.includes(c.idx)
                const expected = Array.isArray((problem as Problem).answer) ? (problem as Problem).answer as number[] : [(problem as Problem).answer as number]
                let state = 'idle'
                if (revealed) {
                  if (expected.includes(c.idx)) state = 'correct'
                  else if (on) state = 'wrong'
                } else if (on) state = 'selected'
                return (
                  <li key={c.idx}>
                    <button type="button" className={`zl-choice is-${state}`} onClick={() => toggle(c.idx)} aria-pressed={on}>
                      <span className="zl-letter">{LETTERS[c.idx]}</span>
                      <span>{c['option-text']}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
            {revealed && (
              <div className="zl-explain-card">
                <b>Pembahasan</b>
                <p>{(problem as Problem).explanation}</p>
              </div>
            )}
          </>
        )}

        <div className="zl-submit-row">
          {!revealed ? (
            <button type="button" className="zl-btn zl-btn-submit" disabled={!canSubmit()} onClick={submit}>Submit</button>
          ) : (
            <button type="button" className="zl-btn zl-btn-primary zl-btn-submit" onClick={next}>
              {qi >= problems.length - 1 ? 'Lihat Hasil' : 'Continue'}
            </button>
          )}
        </div>
      </div>

      <button type="button" className="zl-fab-close" onClick={onClose} aria-label="Tutup">×</button>
    </div>
  )
}
