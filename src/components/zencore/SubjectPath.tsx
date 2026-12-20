import { navigate, openSubject, useRoute } from '../../navigation'
import { subcoursesFor } from '../../data/zencore/subcourses'
import { subjectTabs } from '../../data/zencore/subjects'
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { getLesson, lessonProgress, skillProgress, subjectGrade, unlockedSkillIds, unlockPercent } from '../../data/zencore/lessons'
import type { SubjectId } from '../../data/zencore/types'
import { useZenCore } from '../../store/zencoreStore'

import { CourseArt } from './CourseArt'
import { ProgressBar } from './ProgressBar'

function Chevron() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none">
      <path d="M5 8l5 5 5-5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function SubcoursePicker({ value, courses, onChange }: {
  value: string
  courses: { id: string; levels: string[] }[]
  onChange: (id: string) => void
}) {
  function label(id: string) {
    const levels = courses.find(course => course.id === id)?.levels
    return levels ? `${levels[0]}–${levels[levels.length - 1]}` : id
  }
  const [open, setOpen] = useState(false)
  const picker = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const id = useId()

  useEffect(() => {
    if (!open) return
    function dismiss(event: PointerEvent) {
      if (!picker.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [open])

  function close() {
    setOpen(false)
    trigger.current?.focus({ preventScroll: true })
  }

  return (
    <div className="zc-subcourse" ref={picker}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
      onKeyDown={event => {
        if (open && event.key === 'Escape') close()
      }}>
      <button type="button" className="zc-subcourse-trigger" ref={trigger}
        aria-label={`Ganti modul, ${label(value)}`} aria-expanded={open} aria-controls={id}
        onClick={() => setOpen(!open)}>
        {label(value)}
        <Chevron />
      </button>
      <div id={id} className="zc-subcourse-options" role="group" aria-label="Pilih modul" hidden={!open}>
        {courses.map(course => (
          <button type="button" key={course.id} aria-pressed={course.id === value}
            onMouseDown={event => event.preventDefault()}
            onClick={() => {
              close()
              if (course.id !== value) onChange(course.id)
            }}>
            {label(course.id)}
            {course.id === value && <span aria-hidden="true">✓</span>}
          </button>
        ))}
      </div>
    </div>
  )
}

export function SubjectPath({ subject }: { subject: Exclude<SubjectId, 'for-you'> }) {
  const route = useRoute()
  const courses = subcoursesFor(subject)
  const course = courses.find(c => c.id === route.subcourse) ?? courses[0]
  const lessons = course.lessons
  const expanded = lessons.find(unit => unit.index === route.unit)?.id
  function onReviewLesson(id: string) {
    navigate({ unit: getLesson(id)?.index, letter: undefined, mode: 'review' })
  }

  const answers = useZenCore(s => s.skillAnswers)
  const skills = lessons.flatMap(unit => unit.skills)
  const available = unlockedSkillIds(subject, answers)
  const current = skills.find(skill => available.has(skill.id) && skillProgress(skill, answers).pct < 100)
  const selectedSkill = lessons.find(unit => unit.index === route.unit)?.skills.find(skill => skill.letter === route.letter)
    ?? current ?? skills[0]
  const progress = skillProgress(selectedSkill, answers)
  const unitIndex = lessons.find(unit => unit.id === selectedSkill.lessonId)?.index
  function practice(mode: 'fast' | 'sequential') {
    navigate({ unit: unitIndex, letter: selectedSkill.letter, mode })
  }
  const expandedUnit = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    expandedUnit.current?.scrollIntoView({ block: 'nearest' })
  }, [expanded])

  const totals = lessons.map(unit => lessonProgress(unit, answers))
  const completed = totals.filter(unit => unit.pct === 100).length
  const done = totals.reduce((n, unit) => n + unit.done, 0)
  const total = totals.reduce((n, unit) => n + unit.total, 0)
  const locked = !available.has(selectedSkill.id)

  return (
    <section className="zc-subject-path">
      <div className="zc-course-list" key={course.id}>
        <header className="zc-course-summary">
          <div className="zc-course-details">
            <h1>{subjectTabs.find(tab => tab.id === subject)?.label}</h1>
            <span>{completed} dari {lessons.length} unit selesai</span>
            <ProgressBar label="Progres modul" done={done} total={total} />
            <p className="zc-course-grade">Kamu setara dengan <strong>{subjectGrade(subject, answers)}</strong></p>
          </div>
          <CourseArt subject={subject} />
        </header>
        {lessons.map((lesson, position) => {
          const open = expanded === lesson.id
          const unit = totals[position]
          const accessible = available.has(lesson.skills[0].id)
          return (
            <section key={lesson.id} ref={open ? expandedUnit : null} className={`zc-course-unit ${accessible ? 'available' : ''} ${open ? 'expanded' : ''}`}>
              <div className="zc-unit-heading">
                <button type="button" className="zc-unit-toggle" aria-expanded={open}
                  onClick={() => navigate({ unit: open ? undefined : lesson.index, letter: undefined })}>
                  <span className="zc-unit-number">{lesson.index}</span>
                  <span className="zc-unit-copy">
                    <strong>{lesson.title}</strong>
                    <span className="zc-unit-meter">
                      <ProgressBar label={lesson.title} done={unit.done} total={unit.total} />
                      <small>{unit.pct}%</small>
                    </span>
                  </span>
                  <Chevron />
                </button>
                <button type="button" className="zc-unit-review" disabled={!accessible}
                  aria-label={`${accessible ? 'Ulangi' : 'Terkunci'} ${lesson.title}`} onClick={() => onReviewLesson(lesson.id)}>
                  <svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    {accessible ? <path d="M4 4v6h6M4 10a8 8 0 1 1 1 7"/> : <path d="M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3"/>}
                  </svg>
                </button>
              </div>
              {open && (
                <ol className="zc-course-skills" aria-label={`Topik ${lesson.title}`}>
                  {lesson.skills.map(skill => {
                    const done = skillProgress(skill, answers)
                    const enabled = available.has(skill.id)
                    return (
                      <li key={skill.id}>
                        <button type="button" aria-pressed={skill === selectedSkill} disabled={!enabled}
                          onClick={() => navigate({ unit: lesson.index, letter: skill.letter }, true)}>
                          <b>{skill.letter}</b>
                          <span>{skill.title}</span>
                          <small>{done.done}/{done.total}</small>
                        </button>
                      </li>
                    )
                  })}
                </ol>
              )}
              {open && lesson.skills.some(skill => !available.has(skill.id)) && (
                <p className="zc-unlock-hint">{accessible ? `Jawab ${unlockPercent}% soal untuk buka topik berikutnya.` : 'Selesaikan unit sebelumnya untuk lanjut.'}</p>
              )}
            </section>
          )
        })}
      </div>
      <aside className="zc-practice-sheet" aria-label="Latihan topik">
        <div className="zc-practice-sheet__head" aria-live="polite">
          <h2>{unitIndex}{selectedSkill.letter} · {selectedSkill.title}</h2>
          <small>{locked ? 'Terkunci' : `${progress.done}/${progress.total} · ${progress.pct}%`}</small>
        </div>
        <ProgressBar label={selectedSkill.title} done={progress.done} total={progress.total} />
        <div className="zc-practice-sheet__actions">
          <SubcoursePicker value={course.id} courses={courses} onChange={id => openSubject(subject, id)} />
          <button
            type="button"
            className="zc-btn zc-practice-cta"
            disabled={locked}
            onClick={() => practice('sequential')}
          >
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M7 4h8M7 12h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <path d="M1.5 2.8 3 2v4M1.5 10.6C2 9 5 9.5 4 11.3L1.5 14H4.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Latihan lengkap
          </button>
          <button
            type="button"
            className="zc-btn zc-practice-cta zc-practice-cta--fast"
            disabled={locked}
            onClick={() => practice('fast')}
          >
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="m3 3 5 5-5 5m6-10 5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Soal cepat
          </button>
        </div>
      </aside>
    </section>
  )
}
