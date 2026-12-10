// changed by Cursor: ZenLEAP retail shell — Home/Course/Practice/Result/Notes + Map of Reality
import { useEffect, useState } from 'react'
import { AppShell } from './app/shell/AppShell'
import { HomePage } from './app/pages/HomePage'
import { CoursePage } from './app/pages/CoursePage'
import { NotesPage } from './app/pages/NotesPage'
import { PracticePage } from './app/pages/PracticePage'
import { ResultPage } from './app/pages/ResultPage'
import { MapOfRealityPage } from './app/pages/MapOfRealityPage'
import { COURSE_COPY, type AppView } from './app/nav'
import './style.css'
import './zenleap.css'

function initialView(): AppView {
  if (typeof window === 'undefined') return { name: 'home' }
  const q = new URLSearchParams(window.location.search)
  if (q.has('practice')) return { name: 'practice', courseId: q.get('course') || 'penalaran-verbal' }
  if (q.has('map')) return { name: 'map' }
  if (q.has('course')) return { name: 'course', courseId: q.get('course') || 'penalaran-matematis' }
  if (q.has('notes')) return { name: 'notes', courseId: q.get('course') || 'penalaran-matematis' }
  if (q.has('result')) return { name: 'result', courseId: q.get('course') || 'penalaran-verbal' }
  return { name: 'home' }
}

export default function App() {
  const [view, setView] = useState<AppView>(initialView)

  useEffect(() => {
    const url = new URL(window.location.href)
    ;['practice', 'map', 'course', 'notes', 'result'].forEach(k => url.searchParams.delete(k))
    if (view.name === 'home') {
      // keep clean
    } else if (view.name === 'map') {
      url.searchParams.set('map', '1')
    } else {
      url.searchParams.set(view.name, '1')
      url.searchParams.set('course', view.courseId)
    }
    window.history.replaceState({}, '', url)
  }, [view])

  if (view.name === 'practice') {
    return <PracticePage courseId={view.courseId} onNavigate={setView} onClose={() => setView({ name: 'course', courseId: view.courseId })} />
  }
  if (view.name === 'result') {
    return <ResultPage courseId={view.courseId} onNavigate={setView} onClose={() => setView({ name: 'course', courseId: view.courseId })} />
  }
  if (view.name === 'notes') {
    return <NotesPage courseId={view.courseId} onNavigate={setView} onClose={() => setView({ name: 'course', courseId: view.courseId })} />
  }

  const breadcrumb = view.name === 'course'
    ? `All Courses > ${COURSE_COPY[view.courseId]?.short ?? 'Course'}`
    : view.name === 'map'
      ? 'Your Map of Reality'
      : undefined

  return (
    <AppShell view={view} onNavigate={setView} breadcrumb={breadcrumb}>
      {view.name === 'home' && <HomePage onNavigate={setView} />}
      {view.name === 'course' && <CoursePage courseId={view.courseId} onNavigate={setView} />}
      {view.name === 'map' && <MapOfRealityPage />}
    </AppShell>
  )
}
