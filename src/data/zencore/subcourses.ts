import { subjectPaths, type LessonUnit } from './lessons'

export type CourseSubject = LessonUnit['subject']

const courses: Record<CourseSubject, { code: string; starts: number[] }> = {
  matematis: { code: 'PM', starts: [1, 4] },
  'verbal-logika': { code: 'VL', starts: [1, 3] },
  'penalaran-realita': { code: 'PR', starts: [1, 3] },
  'pengetahuan-umum': { code: 'PU', starts: [1, 3] },
  english: { code: 'EN', starts: [1, 3] },
}

// changed by Cursor: level per subcourse (urutan sama dengan pill di Home: 3 level per subcourse)
// changed by Cursor: label level jadi G1–G6 (sama dengan pill di Home)
export const LEVEL_LABELS = ['G1', 'G2', 'G3', 'G4', 'G5', 'G6']

export function subcoursesFor(subject: CourseSubject) {
  const { starts } = courses[subject]
  const perCourse = Math.ceil(LEVEL_LABELS.length / starts.length)
  return starts.map((start, index) => {
    const lessons = subjectPaths[subject].slice(start - 1, starts[index + 1] ? starts[index + 1] - 1 : undefined)
    // changed by Cursor: skill per level (skill subcourse dibagi rata ke 3 level) untuk hitung progress
    const skills = lessons.flatMap(lesson => lesson.skills)
    const chunk = Math.ceil(skills.length / perCourse)
    return {
      id: `G${index + 1}`, // changed by Cursor: nama subcourse jadi G1, G2, dst (sebelumnya PM-1, VL-1, dll)
      levels: LEVEL_LABELS.slice(index * perCourse, (index + 1) * perCourse),
      levelSkills: Array.from({ length: perCourse }, (_, i) => skills.slice(i * chunk, (i + 1) * chunk)),
      lessons,
    }
  })
}
