// changed by Cursor: Brilliant zigzag path — unit=lesson, circles=skills, progress above Practice
import { useMemo, useState } from 'react'
import {
  allSkills,
  getLesson,
  getSkill,
  lessonProgress,
  pathSubjects,
  skillProgress,
  subjectPaths,
} from '../../data/zencore/lessons'
import { subjectTabs } from '../../data/zencore/subjects'
import type { SubjectId } from '../../data/zencore/types'
import { useZenCore } from '../../store/zencoreStore'

export function ForYouPath({
  onReviewLesson,
  onPracticeSkill,
}: {
  onReviewLesson: (lessonId: string) => void
  onPracticeSkill: (skillId: string) => void
}) {
  const answers = useZenCore(s => s.answers)
  const [pathSubject, setPathSubject] = useState<Exclude<SubjectId, 'for-you'>>('matematis')
  const lessons = subjectPaths[pathSubject]
  const skills = useMemo(() => allSkills(pathSubject), [pathSubject])
  const [selectedSkillId, setSelectedSkillId] = useState(skills[0]?.id ?? '')

  const selectedSkill = getSkill(selectedSkillId) ?? skills[0]
  const selectedLesson = selectedSkill ? getLesson(selectedSkill.lessonId) : lessons[0]
  const progress = selectedSkill ? skillProgress(selectedSkill, answers) : { pct: 0, done: 0, total: 0 }

  function isSkillUnlocked(skillId: string) {
    const idx = skills.findIndex(s => s.id === skillId)
    if (idx <= 0) return true
    const prev = skills[idx - 1]
    return skillProgress(prev, answers).pct >= 50 || skillProgress(prev, answers).done > 0
  }

  // Keep first unlocked skill selected when subject changes.
  const safeSelected =
    selectedSkill && skills.some(s => s.id === selectedSkill.id) ? selectedSkill : skills[0]

  return (
    <section className="zc-foryou-path zc-foryou-path--brilliant">
      <header className="zc-page-header">
        <p className="zc-kicker">For You</p>
        <h1>{subjectTabs.find(t => t.id === pathSubject)?.label ?? 'Path'}</h1>
        <p className="zc-lede">
          Unit = lesson name. Each circle is a skill. Practice reviews the same question cards.
        </p>
      </header>

      <div className="zc-path-subjects" role="tablist" aria-label="Path subjects">
        {pathSubjects.map(id => {
          const label = subjectTabs.find(t => t.id === id)?.label ?? id
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={pathSubject === id}
              className={pathSubject === id ? 'is-active' : undefined}
              onClick={() => {
                setPathSubject(id)
                const first = allSkills(id)[0]
                if (first) setSelectedSkillId(first.id)
              }}
            >
              {label}
            </button>
          )
        })}
      </div>

      {selectedLesson && (
        <button type="button" className="zc-unit-card" onClick={() => onReviewLesson(selectedLesson.id)}>
          <span className="zc-unit-card__eyebrow">Lesson {selectedLesson.index}</span>
          <strong>{selectedLesson.title}</strong>
          <em>{selectedLesson.blurb}</em>
          <span className="zc-muted">Unit progress {lessonProgress(selectedLesson, answers).pct}%</span>
        </button>
      )}

      <div className="zc-brilliant-path" aria-label="Skill path">
        {lessons.map(lesson => (
          <div key={lesson.id} className="zc-brilliant-unit">
            <div className="zc-brilliant-unit__label">
              <span>Lesson {lesson.index}</span>
              <strong>{lesson.title}</strong>
            </div>
            <ol className="zc-brilliant-skills">
              {lesson.skills.map((skill, i) => {
                const unlocked = isSkillUnlocked(skill.id)
                const done = skillProgress(skill, answers)
                const selected = safeSelected?.id === skill.id
                const complete = done.pct >= 100
                const side = i % 2 === 0 ? 'left' : 'right'
                return (
                  <li key={skill.id} className={`side-${side}`}>
                    <button
                      type="button"
                      className={`zc-skill-bubble ${unlocked ? 'is-unlocked' : 'is-locked'} ${complete ? 'is-done' : 'is-todo'} ${selected ? 'is-selected' : ''}`}
                      disabled={!unlocked}
                      onClick={() => unlocked && setSelectedSkillId(skill.id)}
                      aria-pressed={selected}
                    >
                      {/* changed by Cursor: Brilliant node stack — glow, gem, white plate, thick disc */}
                      <span className="zc-skill-bubble__aura" aria-hidden="true" />
                      {!complete && (
                        <span className={`zc-skill-bubble__gem gem-${i % 3}`} aria-hidden="true">
                          <i />
                        </span>
                      )}
                      {selected && !complete && (
                        <span className="zc-skill-bubble__plate" aria-hidden="true" />
                      )}
                      <span className="zc-skill-bubble__disc">
                        <span className="zc-skill-bubble__face">
                          {complete ? '✓' : ''}
                        </span>
                      </span>
                    </button>
                    <span className="zc-skill-bubble__title">{skill.title}</span>
                  </li>
                )
              })}
            </ol>
          </div>
        ))}
      </div>

      {safeSelected && (
        <div className="zc-practice-sheet">
          <div className="zc-practice-sheet__head">
            <p className="zc-kicker">Skill · Lesson {selectedLesson?.index}</p>
            <h2>{safeSelected.title}</h2>
          </div>
          <div className="zc-practice-progress" aria-label={`Progress ${progress.pct}%`}>
            <div className="zc-practice-progress__track">
              <i style={{ width: `${progress.pct}%` }} />
            </div>
            <span>
              {progress.done}/{progress.total} · {progress.pct}%
            </span>
          </div>
          <div className="zc-practice-sheet__actions">
            <button
              type="button"
              className="zc-btn zc-btn--primary zc-practice-cta"
              disabled={!isSkillUnlocked(safeSelected.id)}
              onClick={() => onPracticeSkill(safeSelected.id)}
            >
              Practice
            </button>
            <button
              type="button"
              className="zc-practice-refresh"
              aria-label="Review whole lesson"
              onClick={() => selectedLesson && onReviewLesson(selectedLesson.id)}
            >
              ↻
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
