// changed by Cursor: future integration adapter for the real ZenCore engine
import type { AnswerRecord, FeedItem, LearningStats, Question, SubjectId } from './types'
import { buildFeedForSubject, getQuestion } from './feed'

/**
 * Integration surface for a future adaptive ZenCore learning engine.
 * The prototype uses local mock content + persistence; replace these
 * implementations without rewriting Brain Feed UI components.
 */
export type ZenCoreEngineAdapter = {
  getFeed(subject: SubjectId, options?: { curiosityEveryMin?: number; curiosityEveryMax?: number }): FeedItem[]
  getQuestion(questionId: string): Question | undefined
  scoreAnswer(input: {
    questionId: string
    selectedOptionIds?: string[]
    numericAnswer?: number
  }): { correct: boolean; explanation: string; xp: number; artifactId?: string }
  mapEngagementToWorldHint(stats: LearningStats): { title: string; detail: string }
  /** Skill mastery signals stay separate from XP/engagement. */
  estimateMastery(subject: Exclude<SubjectId, 'for-you'>, answers: AnswerRecord[]): number
}

function arraysEqualAsSets(a: string[] = [], b: string[] = []) {
  if (a.length !== b.length) return false
  const set = new Set(a)
  return b.every(id => set.has(id))
}

export const mockZenCoreAdapter: ZenCoreEngineAdapter = {
  getFeed(subject, options) {
    return buildFeedForSubject(subject, options?.curiosityEveryMin ?? 5, options?.curiosityEveryMax ?? 8)
  },
  getQuestion,
  scoreAnswer({ questionId, selectedOptionIds, numericAnswer }) {
    const question = getQuestion(questionId)
    if (!question) {
      return { correct: false, explanation: 'Question unavailable.', xp: 0 }
    }
    let correct = false
    if (question.type === 'numeric') {
      const tolerance = question.numericTolerance ?? 0
      correct = numericAnswer !== undefined && Math.abs(numericAnswer - (question.correctNumber ?? NaN)) <= tolerance
    } else {
      correct = arraysEqualAsSets(selectedOptionIds, question.correctOptionIds)
    }
    return {
      correct,
      explanation: question.explanation,
      xp: correct ? question.xp : 0,
      artifactId: correct ? question.artifactId : undefined,
    }
  },
  mapEngagementToWorldHint(stats) {
    return {
      title: `Level ${stats.level} explorer`,
      detail: `${stats.correct} verified answers so far. Engagement XP stays separate from skill mastery.`,
    }
  },
  estimateMastery(subject, answers) {
    const relevant = answers.filter(a => {
      const q = getQuestion(a.questionId)
      return q?.subject === subject && !a.skipped
    })
    if (!relevant.length) return 0
    const correct = relevant.filter(a => a.correct).length
    return Math.round((correct / relevant.length) * 100)
  },
}
