import { create } from 'zustand'
import type { AppTab } from './components/zencore/BottomNavigation'
import { subjectTabs } from './data/zencore/subjects'
import { subcoursesFor } from './data/zencore/subcourses'
import { unlockedSkillIds } from './data/zencore/lessons'
import type { SubjectId } from './data/zencore/types'
import { WORLD_ENABLED } from './features'
import { useZenCore } from './store/zencoreStore'

type Route = {
  tab: AppTab
  subject: SubjectId
  subcourse?: string
  unit?: number
  letter?: string
  mode?: 'fast' | 'sequential' | 'review'
}

export const useRoute = create<Route>(() => ({ tab: 'feed', subject: useZenCore.getState().activeSubject }))

const lastSubcourse = new Map<SubjectId, string>()

function url(route: Route) {
  if (route.tab !== 'feed') return '#/' + route.tab
  return ['#/learn', route.subject, route.subcourse, route.unit, route.letter, route.mode].filter(Boolean).join('/')
}

function resolve(hash: string): Route {
  const [page, name, code, number, action, mode] = hash.slice(2).split('/')
  const state = useZenCore.getState()
  if (page === 'collection' || page === 'profile' || (page === 'world' && WORLD_ENABLED)) {
    return { ...useRoute.getState(), tab: page }
  }
  const subject = subjectTabs.find(t => t.id === (page === 'learn' ? name : 'for-you'))?.id ?? 'for-you'
  const route: Route = { tab: 'feed', subject }
  if (subject === 'for-you') return route
  const courses = subcoursesFor(subject)
  const course = courses.find(c => c.id === (code ?? lastSubcourse.get(subject))) ?? courses[0]
  route.subcourse = course.id
  const lesson = course.lessons.find(l => l.index === Number(number))
  if (!lesson) return route
  route.unit = lesson.index
  const available = unlockedSkillIds(subject, state.skillAnswers)
  if (action === 'review' && available.has(lesson.skills[0].id)) route.mode = 'review'
  const skill = lesson.skills.find(s => s.letter === action)
  if (skill && available.has(skill.id)) {
    route.letter = skill.letter
    if (mode === 'fast' || mode === 'sequential') route.mode = mode
  }
  return route
}

// Hash URLs work on static hosts. Validate history entries just like in-app links.
function apply(hash: string, replace: boolean) {
  const route = resolve(hash)
  const state = useZenCore.getState()
  if (route.tab === 'feed') {
    if (state.activeLessonId) state.exitLessonReview()
    if (state.activeSubject !== route.subject) state.setSubject(route.subject)
    if (route.subject !== 'for-you') {
      const course = subcoursesFor(route.subject).find(c => c.id === route.subcourse)!
      lastSubcourse.set(route.subject, course.id)
      const lesson = course.lessons.find(l => l.index === route.unit)
      const skill = lesson?.skills.find(s => s.letter === route.letter)
      if (lesson && route.mode === 'review') state.startLessonReview(lesson.id)
      else if (skill) {
        state.selectSkill(route.subject, skill.id)
        if (route.mode && route.mode !== 'review') state.startSkillPractice(skill.id, route.mode)
      }
    }
  }
  useRoute.setState(route, true)
  if (location.hash !== url(route)) {
    if (replace) history.replaceState(null, '', url(route))
    else history.pushState(null, '', url(route))
  }
}

export function navigate(patch: Partial<Route>, replace = false) {
  const target = { ...useRoute.getState(), ...patch }
  if (url(target) !== location.hash) apply(url(target), replace)
}

export function openSubject(subject: SubjectId, subcourse?: string) {
  apply(url({ tab: 'feed', subject, subcourse }), false)
}

export function startNavigation() {
  const restore = () => apply(location.hash, true)
  restore()
  window.addEventListener('hashchange', restore)
  return () => window.removeEventListener('hashchange', restore)
}
