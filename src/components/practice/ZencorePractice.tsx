// changed by Cursor: wire Zencore mock practice (notes + 1 session + result) into zenleap-world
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

function answersEqual(expected: number | number[], selected: number[]) {
  const a = (Array.isArray(expected) ? expected : [expected]).slice().sort((x, y) => x - y)
  const b = selected.slice().sort((x, y) => x - y)
  return a.length === b.length && a.every((v, i) => v === b[i])
}

function NoteBody({ note }: { note: Note }) {
  const html = note.html || note.content || ''
  return <div className="zencore-note-html" dangerouslySetInnerHTML={{ __html: html }} />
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
    const ok = answersEqual(problem.answer, picked)
    if (ok) setCorrectCount(c => c + 1)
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
    <section className="zencore-practice" aria-label="Zencore practice mock">
      <header className="zencore-practice-head">
        <div>
          <span className="zencore-kicker">Zencore · Fundamentals mock</span>
          <h2>
            {view.kind === 'hub' && 'Practice'}
            {view.kind === 'note' && (note?.subjectName ?? 'Notes')}
            {view.kind === 'session' && 'Sesi latihan'}
            {view.kind === 'result' && 'Hasil sesi'}
          </h2>
        </div>
        <button type="button" className="zencore-close" onClick={onClose} aria-label="Tutup practice">×</button>
      </header>

      {view.kind === 'hub' && (
        <div className="zencore-hub">
          <p className="zencore-lede">
            Mock 1 sesi (Verbal & Logika) + result palsu + 1 notes per pelajaran. Data dari Malaka Dojo / retail fixtures.
          </p>
          <ul className="zencore-subject-list">
            {catalog.map(course => {
              const n = notes.find(x => x.subjectId === course.id)
              const hasSession = course.id === 'penalaran-verbal'
              return (
                <li key={course.id}>
                  <div>
                    <b>{course.name}</b>
                    <span>{course.pitch}</span>
                    {n?._fake ? <em>notes stub</em> : <em>notes asli</em>}
                  </div>
                  <div className="zencore-subject-actions">
                    <button type="button" onClick={() => setView({ kind: 'note', subjectId: course.id })}>Baca notes</button>
                    {hasSession && <button type="button" className="primary" onClick={openSession}>Mulai practice</button>}
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      )}

      {view.kind === 'note' && note && (
        <div className="zencore-note-pane">
          <div className="zencore-note-toolbar">
            <button type="button" onClick={() => setView({ kind: 'hub' })}>← Kembali</button>
            <h3>{note.title}</h3>
            {note.subjectId === 'penalaran-verbal' && (
              <button type="button" className="primary" onClick={openSession}>Lanjut practice</button>
            )}
          </div>
          <NoteBody note={note} />
        </div>
      )}

      {view.kind === 'session' && problem && (
        <div className="zencore-session">
          <div className="zencore-progress">
            Soal {qi + 1} / {problems.length}
            <span>{problem.type === 'pilgan-multi' ? 'Pilih semua yang benar' : 'Pilih satu jawaban'}</span>
          </div>
          <p className="zencore-soal">{problem['text-soal']}</p>
          <ul className="zencore-choices">
            {problem.choices.map(c => {
              const on = picked.includes(c.idx)
              const multi = problem.type === 'pilgan-multi'
              const expected = Array.isArray(problem.answer) ? problem.answer : [problem.answer]
              const isCorrect = expected.includes(c.idx)
              let state = ''
              if (revealed) {
                if (isCorrect) state = 'correct'
                else if (on) state = 'wrong'
              } else if (on) state = 'picked'
              return (
                <li key={c.idx}>
                  <button
                    type="button"
                    className={state}
                    aria-pressed={on}
                    onClick={() => toggleChoice(c.idx, multi)}
                  >
                    {c['option-text']}
                  </button>
                </li>
              )
            })}
          </ul>
          {revealed && <div className="zencore-explain"><b>Pembahasan</b><p>{problem.explanation}</p></div>}
          <div className="zencore-session-actions">
            {!revealed ? (
              <button type="button" className="primary" disabled={picked.length === 0} onClick={submitAnswer}>Cek jawaban</button>
            ) : (
              <button type="button" className="primary" onClick={next}>
                {qi >= problems.length - 1 ? 'Lihat hasil' : 'Soal berikutnya'}
              </button>
            )}
          </div>
        </div>
      )}

      {view.kind === 'result' && (
        <div className="zencore-result">
          <p className="zencore-lede">Result mock dari Malaka Dojo PREVIEW_RESULT (+ hitungan lokal sesi ini).</p>
          <div className="zencore-result-grid">
            <div><span>Akurasi mock</span><b>{sessionResult['session-accuracy']}%</b></div>
            <div><span>Benar di sesi ini</span><b>{correctCount}/{problems.length}</b></div>
            <div><span>Level</span><b>{sessionResult.level}</b></div>
            <div><span>Progress</span><b>{sessionResult.progress} <small>(+{sessionResult['delta-progress']} dari {sessionResult['old-progress']})</small></b></div>
          </div>
          <div className="zencore-session-actions">
            <button type="button" onClick={() => setView({ kind: 'hub' })}>Kembali ke hub</button>
            <button type="button" className="primary" onClick={openSession}>Ulangi sesi</button>
          </div>
        </div>
      )}
    </section>
  )
}
