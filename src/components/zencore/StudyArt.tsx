import type { CourseSubject } from '../../data/zencore/subcourses'
import { subjectThemes } from '../../theme/tokens'
import { useZenCore } from '../../store/zencoreStore'

const subjectIcons = {
  matematis: <path d="M3 6h7M6.5 2.5v7M14 6h7M4 15l5 5m0-5-5 5M14 16h7m-7 4h7" />,
  'verbal-logika': <path d="M6 3h12a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-7l-6 4v-4a3 3 0 0 1-2-3V6a3 3 0 0 1 3-3ZM7 9h10M7 13h6" />,
  'penalaran-realita': <path d="M9 17c0-4-4-4-4-8a7 7 0 1 1 14 0c0 4-4 4-4 8ZM10 21h4M12 17v-6l-2-2m2 2 2-2" />,
  'pengetahuan-umum': <><circle cx="12" cy="12" r="10" /><ellipse cx="12" cy="12" rx="4" ry="10" /><path d="M2 12h20" /></>,
  english: <path d="M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15M5.5 9l3 .5M5.5 13l3 .5M15.5 9.5l3-.5m-3 4.5 3-.5" />,
}

export function SubjectIcon({ subject }: { subject: CourseSubject }) {
  const light = useZenCore(s => s.settings.lightMode)
  const palette = subjectThemes[subject]
  return (
    <svg className="zc-subject-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor"
      style={{ color: light ? palette.lightPrimary : palette.primary }}
      strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {subjectIcons[subject]}
    </svg>
  )
}

export function Bookmark({ saved }: { saved: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill={saved ? 'currentColor' : 'none'} aria-hidden="true">
      <path d="M5 5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-5-7 5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  )
}
