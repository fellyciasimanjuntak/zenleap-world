// changed by Cursor: restyle practice UI to match zenleap-retail-fe new-learning practice
import { useMemo, useState } from 'react'
import practiceMock from '../../data/zencore/practiceMock.json'

type Choice = { idx: number; 'option-text': string }
type Problem = {
  'soal-id': string
  type: string
  'text-soal': string
  choices: Choice[]
  answer: number | number[]
  explanation: string
}
type Note = {
  subjectId: string
  subjectName: string
  title: string
  content?: string
  html?: string
  _fake?: string | null
}

type View =
  | { kind: 'hub' }
  | { kind: 'note'; subjectId: string }
  | { kind: 'session' }
  | { kind: 'result' }

const catalog = practiceMock.fundamentalsCatalog
const notes = practiceMock.notes as Note[]
const problems = practiceMock.practiceSession.data.problems as Problem[]
const sessionResult = practiceMock.sessionResult
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

function answersEqual(expected: number | number[], selected: number[]) {
  const a = (Array.isArray(expected) ? expected : [expected]).slice().sort((x, y) => x - y)
  const b = selected.slice().sort((x, y) => x - y)
  return a.length === b.length && a.every((v, i) => v === b[i])
}

function typeLabel(type: string) {
  if (type === 'pilgan-multi') return 'Pilihan ganda (multi)'
  if (type === 'pilgan-single') return 'Pilihan ganda'
  return type
}

function SessionSteps({ current, total }: { current: number; total: number }) {
  return (
    <div className="zp-steps" role="progressbar" aria-label="Session progress" aria-valuemin={1} aria-valuemax={total} aria-valuenow={current}>
      {Array.from({ length: total }, (_, index) => {
        const step = index + 1
        const cls = step === current ? 'is-current' : step < current ? 'is-done' : 'is-todo'
        return <span key={step} className={`zp-step ${cls}`} />
      })}
    </div>
  )
}

function NoteBody({ note }: { note: Note }) {
  const html = note.html || note.content || ''
  return <div className="zp-note-html" dangerouslySetInnerHTML={{ __html: html }} />
}

function XpIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" className="zp-xp-icon" aria-hidden="true">
      <path d="M10.5714 2.85742L13.4267 10.5736L21.1429 13.4289L13.4267 16.2841L10.5714 24.0003L7.71618 16.2841L0 13.4289L7.71618 10.5736L10.5714 2.85742Z" fill="currentColor" />
      <path d="M19.1423 0L20.4542 3.54527L23.9994 4.85714L20.4542 6.16901L19.1423 9.71429L17.8304 6.16901L14.2852 4.85714L17.8304 3.54527L19.1423 0Z" fill="currentColor" />
    </svg>
  )
}

export function ZencorePractice({ onClose }: { onClose: () => void }) {
  const [view, setView] = useState<View>({ kind: 'hub' })
  const [qi, setQi] = useState(0)
  const [picked, setPicked] = useState<number[]>([])
  const [revealed, setRevealed] = useState(false)
  const [correctCount, setCorrectCount] = useState(0)

  const note = useMemo(
    () => (view.kind === 'note' ? notes.find(n => n.subjectId === view.subjectId) : undefined),
    [view],
  )
  const problem = problems[qi]
  const progressPct = Math.max(0, Math.min(100, sessionResult.progress ?? 0))
  const oldProgressPct = Math.max(0, Math.min(100, sessionResult['old-progress'] ?? 0))

  function openSession() {
    setQi(0)
    setPicked([])
    setRevealed(false)
    setCorrectCount(0)
    setView({ kind: 'session' })
  }

  function toggleChoice(idx: number, multi: boolean) {
    if (revealed) return
    if (!multi) {
      setPicked([idx])
      return
    }
    setPicked(prev => (prev.includes(idx) ? prev.filter(v => v !== idx) : [...prev, idx]))
  }

  function submitAnswer() {
    if (!problem || revealed || picked.length === 0) return
    if (answersEqual(problem.answer, picked)) setCorrectCount(c => c + 1)
    setRevealed(true)
  }

  function next() {
    if (qi >= problems.length - 1) {
      setView({ kind: 'result' })
      return
    }
    setQi(i => i + 1)
    setPicked([])
    setRevealed(false)
  }

  return (
    <section className="practice-page zp-root" aria-label="Zencore practice mock">
      <header className="zp-chrome">
        <div className="zp-brand">ZenLeap</div>
        <button type="button" className="zp-exit" onClick={onClose} aria-label="Tutup practice">×</button>
      </header>

      {view.kind === 'hub' && (
        <div className="zp-column">
          <div className="zp-hub-head">
            <p className="zp-kicker">Fundamentals</p>
            <h1>Practice</h1>
            <p className="zp-lede">Baca notes, kerjain 1 sesi Verbal & Logika, lalu lihat result — mock dari retail-fe / Malaka Dojo.</p>
          </div>
          <ul className="zp-subject-list">
            {catalog.map(course => {
              const n = notes.find(x => x.subjectId === course.id)
              const hasSession = course.id === 'penalaran-verbal'
              return (
                <li key={course.id} className="zp-subject-card">
                  <div>
                    <b>{course.name}</b>
                    <span>{course.pitch}</span>
                    <em>{n?._fake ? 'Notes stub' : 'Notes siap'}</em>
                  </div>
                  <div className="zp-row-actions">
                    <button type="button" className="zp-btn zp-btn-outline" onClick={() => setView({ kind: 'note', subjectId: course.id })}>Baca notes</button>
                    {hasSession && <button type="button" className="zp-btn zp-btn-primary" onClick={openSession}>Mulai practice</button>}
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      )}

      {view.kind === 'note' && note && (
        <div className="zp-column zp-column-wide">
          <div className="zp-note-bar">
            <button type="button" className="zp-btn zp-btn-ghost" onClick={() => setView({ kind: 'hub' })}>← Kembali</button>
            <div className="zp-note-title">
              <p className="zp-kicker">{note.subjectName}</p>
              <h1>{note.title}</h1>
            </div>
            {note.subjectId === 'penalaran-verbal'
              ? <button type="button" className="zp-btn zp-btn-primary" onClick={openSession}>Lanjut practice</button>
              : <span />}
          </div>
          <article className="zp-note-card">
            <NoteBody note={note} />
          </article>
        </div>
      )}

      {view.kind === 'session' && problem && (
        <div className="zp-column">
          <div className="zp-session-bar">
            <div className="zp-place">
              <span>Penalaran Verbal</span>
              <span>Sesi mock · 1/1</span>
            </div>
            <SessionSteps current={qi + 1} total={problems.length} />
            <div className="zp-counter">{qi + 1} / {problems.length}</div>
          </div>

          <div className="zp-problem">
            <div className="zp-type-row">
              <span>Tipe Soal:</span>
              <b>{typeLabel(problem.type)}</b>
            </div>
            <div className="zp-prompt">{problem['text-soal']}</div>
            <ul className="zp-choices">
              {problem.choices.map(c => {
                const on = picked.includes(c.idx)
                const multi = problem.type === 'pilgan-multi'
                const expected = Array.isArray(problem.answer) ? problem.answer : [problem.answer]
                const isCorrect = expected.includes(c.idx)
                let state = 'idle'
                let letterState = 'idle'
                if (revealed) {
                  if (isCorrect) { state = 'correct'; letterState = 'correct' }
                  else if (on) { state = 'wrong'; letterState = 'wrong' }
                } else if (on) {
                  state = 'selected'
                  letterState = 'selected'
                }
                return (
                  <li key={c.idx}>
                    <button
                      type="button"
                      className={`zp-choice zp-choice-${state}`}
                      aria-pressed={on}
                      onClick={() => toggleChoice(c.idx, multi)}
                    >
                      <span className={`zp-letter zp-letter-${letterState}`}>{LETTERS[c.idx] ?? c.idx + 1}</span>
                      <span className="zp-choice-text">{c['option-text']}</span>
                    </button>
                  </li>
                )
              })}
            </ul>

            {revealed && (
              <div className="zp-explain">
                <b>Pembahasan</b>
                <p>{problem.explanation}</p>
              </div>
            )}

            <div className="zp-submit-wrap">
              {!revealed ? (
                <button type="button" className="zp-btn zp-btn-primary zp-submit" disabled={picked.length === 0} onClick={submitAnswer}>
                  Submit
                </button>
              ) : (
                <button type="button" className="zp-btn zp-btn-primary zp-submit" onClick={next}>
                  {qi >= problems.length - 1 ? 'Lihat Hasil' : 'Continue'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {view.kind === 'result' && (
        <div className="zp-column zp-result">
          <div className="zp-result-hero">
            <h1>Practice completed!</h1>
            <p>Penalaran Verbal dan Logika · Sesi mock</p>
            <span className={`zp-verdict ${sessionResult['session-accuracy'] >= 85 ? 'is-pass' : 'is-fail'}`}>
              {sessionResult['session-accuracy'] >= 85 ? '✓ Lulus' : 'Belum lulus'}
            </span>
          </div>

          <div className="zp-level-ring" aria-hidden="true">
            <b>{sessionResult.level}</b>
            <span>Level</span>
          </div>

          <div className="zp-progress-block">
            <div className="zp-progress-label">
              <span>Progress in level</span>
              <span>{progressPct} / 100</span>
            </div>
            <div className="zp-xp-bar" aria-hidden="true">
              <i style={{ width: `${oldProgressPct}%` }} className="is-old" />
              <i style={{ width: `${progressPct}%` }} className="is-now" />
            </div>
          </div>

          <div className="zp-stat-cards">
            <div className="zp-stat-card is-brand">
              <div className="zp-stat-value">
                <b>+{sessionResult['delta-progress']}</b>
                <XpIcon />
              </div>
              <span>Total XP</span>
            </div>
            <div className="zp-stat-card is-primary">
              <div className="zp-stat-value"><b>{sessionResult['session-accuracy']}</b></div>
              <span>Accuracy</span>
            </div>
          </div>

          <p className="zp-local-score">Benar di sesi ini: {correctCount}/{problems.length}</p>

          <div className="zp-result-actions">
            <button type="button" className="zp-btn zp-btn-outline zp-btn-pill" onClick={() => setView({ kind: 'hub' })}>Kembali</button>
            <button type="button" className="zp-btn zp-btn-primary zp-btn-pill" onClick={openSession}>Continue</button>
          </div>
          <button type="button" className="zp-link" onClick={() => { setQi(0); setPicked([]); setRevealed(false); setView({ kind: 'session' }) }}>
            Cek Pembahasan
          </button>
        </div>
      )}
    </section>
  )
}
