// changed by Cursor: subject feeds with exact 3-slide curiosity carousels
import { artifacts } from './artifacts'
import { funFacts } from './facts'
import { questions } from './questions'
import type { CuriosityBreak, FeedItem, FunFact, Question, SubjectId } from './types'

const SUBJECTS: Exclude<SubjectId, 'for-you'>[] = [
  'matematis',
  'verbal-logika',
  'penalaran-realita',
  'pengetahuan-umum',
  'english',
]

/** Curiosity breaks always contain exactly three slides. */
function chunkFactsExact3(
  subject: Exclude<SubjectId, 'for-you'> | 'mixed',
  ids: string[],
): CuriosityBreak[] {
  const breaks: CuriosityBreak[] = []
  if (!ids.length) return breaks
  const padded = [...ids]
  while (padded.length % 3 !== 0) padded.push(ids[padded.length % ids.length])
  for (let i = 0; i < padded.length; i += 3) {
    breaks.push({
      id: `break-${subject}-${i / 3}`,
      subject,
      factIds: [padded[i], padded[i + 1], padded[i + 2]],
    })
  }
  return breaks
}

function interleaveQuestions(
  subjectQuestions: Question[],
  breaks: CuriosityBreak[],
  everyMin: number,
  everyMax: number,
  includeMilestones: boolean,
): FeedItem[] {
  const items: FeedItem[] = []
  let answeredSlot = 0
  const span = Math.max(1, everyMax - everyMin + 1)
  let nextBreakAt = everyMin + ((subjectQuestions[0]?.id.length ?? 0) % span)
  let breakIndex = 0
  let milestoneInserted = false

  for (const q of subjectQuestions) {
    items.push({ kind: 'question', id: `feed-q-${q.id}`, questionId: q.id })
    // Explanation / result always lives on the next full-screen page.
    items.push({ kind: 'answer-result', id: `feed-r-${q.id}`, questionId: q.id })
    answeredSlot += 1

    if (breakIndex < breaks.length && answeredSlot >= nextBreakAt) {
      const b = breaks[breakIndex++]
      items.push({ kind: 'curiosity', id: `feed-c-${b.id}`, breakId: b.id })
      nextBreakAt = answeredSlot + everyMin + ((q.id.charCodeAt(q.id.length - 1) + breakIndex) % span)
    }

    if (includeMilestones && !milestoneInserted && answeredSlot === 4) {
      items.push({
        kind: 'world-milestone',
        id: 'feed-world-preview-1',
        title: 'World growing quieter no more',
        detail: 'Verified practice feeds your archipelago. Peek at Dunia Bila when you need a progress compass.',
      })
      milestoneInserted = true
    }
  }

  while (breakIndex < breaks.length) {
    const b = breaks[breakIndex++]
    items.push({ kind: 'curiosity', id: `feed-c-${b.id}`, breakId: b.id })
  }

  return items
}

export function getQuestion(id: string): Question | undefined {
  return questions.find(q => q.id === id)
}

export function getFact(id: string): FunFact | undefined {
  return funFacts.find(f => f.id === id)
}

export function getCuriosityBreak(id: string): CuriosityBreak | undefined {
  return allCuriosityBreaks.find(b => b.id === id)
}

export function getArtifact(id: string) {
  return artifacts.find(a => a.id === id)
}

const subjectBreaks: Record<Exclude<SubjectId, 'for-you'>, CuriosityBreak[]> = {
  matematis: chunkFactsExact3(
    'matematis',
    funFacts.filter(f => f.subject === 'matematis').map(f => f.id),
  ),
  'verbal-logika': chunkFactsExact3(
    'verbal-logika',
    funFacts.filter(f => f.subject === 'verbal-logika').map(f => f.id),
  ),
  'penalaran-realita': chunkFactsExact3(
    'penalaran-realita',
    funFacts.filter(f => f.subject === 'penalaran-realita').map(f => f.id),
  ),
  'pengetahuan-umum': chunkFactsExact3(
    'pengetahuan-umum',
    funFacts.filter(f => f.subject === 'pengetahuan-umum').map(f => f.id),
  ),
  english: chunkFactsExact3(
    'english',
    funFacts.filter(f => f.subject === 'english').map(f => f.id),
  ),
}

const mixedBreaks = chunkFactsExact3(
  'mixed',
  [...funFacts].sort((a, b) => a.id.localeCompare(b.id)).map(f => f.id),
)

export const allCuriosityBreaks: CuriosityBreak[] = [
  ...Object.values(subjectBreaks).flat(),
  ...mixedBreaks,
]

export function buildFeedForSubject(
  subject: SubjectId,
  everyMin = 5,
  everyMax = 8,
): FeedItem[] {
  // For You is a path hub in the UI — keep a mixed feed available for lesson review fallbacks.
  if (subject === 'for-you') {
    const mix: Question[] = []
    const pools = SUBJECTS.map(s => questions.filter(q => q.subject === s))
    const maxLen = Math.max(...pools.map(p => p.length))
    for (let i = 0; i < maxLen; i++) {
      for (const pool of pools) {
        if (pool[i]) mix.push(pool[i])
      }
    }
    return interleaveQuestions(mix, mixedBreaks, everyMin, everyMax, true)
  }

  const qs = questions.filter(q => q.subject === subject)
  return interleaveQuestions(qs, subjectBreaks[subject], everyMin, everyMax, subject === 'penalaran-realita')
}

/** Compact practice feed for For You lesson review (same question cards). */
export function buildLessonReviewFeed(questionIds: string[]): FeedItem[] {
  const items: FeedItem[] = []
  for (const questionId of questionIds) {
    if (!getQuestion(questionId)) continue
    items.push({ kind: 'question', id: `feed-q-${questionId}-review`, questionId })
    items.push({ kind: 'answer-result', id: `feed-r-${questionId}-review`, questionId })
  }
  return items
}

export { questions, funFacts, artifacts, SUBJECTS }
