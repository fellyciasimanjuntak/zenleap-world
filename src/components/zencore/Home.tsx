import { useState } from 'react'
import { navigate } from '../../navigation'
import { getQuestion } from '../../data/zencore/feed'
import { funFacts } from '../../data/zencore/facts'
import { getLesson, lessonProgress, skillAnswerKey, pathSubjects, skillProgress, subjectPaths } from '../../data/zencore/lessons'
import { subcoursesFor, type CourseSubject } from '../../data/zencore/subcourses'
import { useZenCore } from '../../store/zencoreStore'
import { ProgressBar } from './ProgressBar'
import { CourseArt } from './CourseArt'
import { Bookmark } from './StudyArt'

const titles: Record<CourseSubject, string> = {
  matematis: 'Penalaran Matematis',
  'verbal-logika': 'Penalaran Verbal & Logika',
  'penalaran-realita': 'Penalaran Realita',
  'pengetahuan-umum': 'Pengetahuan Umum',
  english: 'English',
}

function Levels({ subject }: { subject: CourseSubject }) {
  const answers = useZenCore(s => s.skillAnswers)
  return (
    <div className="zc-home-levels" onPointerDown={event => event.stopPropagation()}>
      {subcoursesFor(subject).flatMap(course => course.levels.map((label, index) => {
        const skills = course.levelSkills[index]
        const progress = skills.map(skill => skillProgress(skill, answers))
        const total = progress.reduce((sum, item) => sum + item.total, 0)
        const done = progress.reduce((sum, item) => sum + item.done, 0)
        const target = skills[progress.findIndex(item => item.done < item.total)] ?? skills[0]
        return (
          <button type="button" key={label} onClick={() => navigate({
            subject, subcourse: course.id, unit: getLesson(target.lessonId)?.index, letter: target.letter,
          })}>
            {label}
            <small>{done}/{total} soal</small>
            <ProgressBar label={label} done={done} total={total} />
          </button>
        )
      }))}
    </div>
  )
}

function PracticeShortcut() {
  const answers = useZenCore(s => s.skillAnswers)
  const topics = pathSubjects.flatMap(subject => subcoursesFor(subject).flatMap(course =>
    course.lessons.flatMap(unit => unit.skills.map(skill => ({
      subject, course, unit, skill,
      ...skillProgress(skill, answers),
      last: Math.max(0, ...skill.questionIds.map(id => answers[skillAnswerKey(skill.id, id)]?.answeredAt ?? 0)),
    }))),
  ))
  const recent = topics.reduce((latest, topic) => topic.last > latest.last ? topic : latest)
  const next = topics.find(t => t.subject === recent.subject && t.done < t.total)
    ?? topics.find(t => t.done < t.total)
  const { subject, course, unit, skill, total, done } = next ?? recent
  const upcoming = skill.questionIds.find(id => {
    const answer = answers[skillAnswerKey(skill.id, id)]
    return !answer || answer.skipped
  })
  const resume = next && recent.last > 0 && subject === recent.subject
  return (
    <section className="zc-shortcut">
      <p>{!next ? 'Ulas kembali' : resume ? 'Lanjutkan belajar' : 'Latihan pilihan'}</p>
      <h1>{titles[subject]}</h1>
      <div>{getQuestion(upcoming ?? skill.questionIds[0])?.topic} <span>· {done && next ? `Sisa ${total - done}` : total} soal</span></div>
      <button type="button" onClick={() => navigate({
        subject, subcourse: course.id, unit: unit.index, letter: skill.letter, mode: 'sequential',
      })}>
        {!next ? 'Lihat jawaban' : resume ? 'Lanjut latihan' : 'Mulai latihan'}
      </button>
    </section>
  )
}

export function Home({ onSelect }: { onSelect: (id: CourseSubject) => void }) {
  const [expanded, setExpanded] = useState<CourseSubject | null>(null)
  const answers = useZenCore(s => s.skillAnswers)
  const stats = useZenCore(s => s.stats)
  const today = new Date()
  const day = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) / 86400000
  const fact = funFacts[day % funFacts.length]
  const saved = useZenCore(s => s.savedFactIds.includes(fact.id))
  const toggleSave = useZenCore(s => s.toggleSaveFact)

  return (
    <section className="zc-home">
      <PracticeShortcut />
      <div className="zc-columns">
        <section>
          <h2 className="zc-section-title">Mata pelajaran</h2>
          <ul className="zc-home-subjects">
            {pathSubjects.map(id => {
              const units = subjectPaths[id]
              const totals = units.map(unit => lessonProgress(unit, answers))
              const done = totals.reduce((n, unit) => n + unit.done, 0)
              const total = totals.reduce((n, unit) => n + unit.total, 0)
              const open = expanded === id
              return (
                <li key={id}>
                  <div className="zc-home-row">
                    <button type="button" className="zc-home-banner" onClick={() => onSelect(id)}>
                      <CourseArt subject={id} />
                      <span className="zc-home-copy">
                        <strong>{titles[id]}</strong>
                        <small>{units.length} unit · {done ? `${done}/${total} soal dijawab` : `${units.flatMap(unit => unit.skills).length} topik`}</small>
                        <ProgressBar label={titles[id]} done={done} total={total} />
                      </span>
                    </button>
                    <button type="button" className="zc-home-toggle" aria-expanded={open}
                      aria-label={`${open ? 'Tutup' : 'Buka'} modul ${titles[id]}`}
                      aria-controls={`levels-${id}`} onClick={() => setExpanded(open ? null : id)}>
                      <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
                        <path d="m5 8 5 5 5-5" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                  </div>
                  <div hidden={!open} id={`levels-${id}`}>{open && <Levels subject={id} />}</div>
                </li>
              )
            })}
          </ul>
        </section>
        <aside>
          <h2 className="zc-section-title">Aktivitas belajar</h2>
          <div className="zc-panel zc-activity">
            <div><strong>{stats.answered}</strong>Soal dijawab</div>
            <div><strong>{stats.bestStreak}</strong>Kombo terbaik</div>
            <div><strong>{stats.xp}</strong>Total XP</div>
          </div>
          <article className="zc-daily">
            <div>
              <header>
                <span className="zc-kicker">Fakta hari ini</span>
                <button className="zc-bookmark" type="button" aria-pressed={saved}
                  aria-label={saved ? 'Hapus dari simpanan' : 'Simpan fakta'} onClick={() => toggleSave(fact.id)}>
                  <Bookmark saved={saved} />
                </button>
              </header>
              <h2>{fact.headline}</h2>
              <p>{fact.body}</p>
              <small>{fact.source}</small>
            </div>
          </article>
        </aside>
      </div>
    </section>
  )
}
