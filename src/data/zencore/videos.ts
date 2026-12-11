// changed by Cursor: occasional TikTok-style clips after answered questions
import { questions } from './questions'
import type { Question, SubjectId } from './types'

export type AnswerVideo = {
  id: string
  src: string
  title: string
  caption: string
  subject: Exclude<SubjectId, 'for-you'>
  lessonHint: string
}

/** PM1 L3 — Ubah Bentuk dan Saring Jawaban */
export const answerVideos: AnswerVideo[] = [
  {
    id: 'pm1-l3-ubah-bentuk',
    src: '/zencore/pm1-l3-ubah-bentuk-saring-jawaban.mp4',
    title: 'Ubah bentuk & saring jawaban',
    caption: 'PM1 · L3 · trik penjumlahan cepat',
    subject: 'matematis',
    lessonHint: 'Penjumlahan Fleksibel dan Number Sense',
  },
]

function hashId(id: string) {
  let h = 0
  for (let i = 0; i < id.length; i++) h = (Math.imul(31, h) + id.charCodeAt(i)) | 0
  return Math.abs(h)
}

/**
 * Show a TikTok-style clip on ~1 in 3 matematis answer pages (deterministic).
 * Skipped / unanswered pages never receive a clip.
 */
export function getAnswerVideoForQuestion(questionId: string): AnswerVideo | undefined {
  const question = questions.find(q => q.id === questionId)
  if (!question) return undefined
  return pickAnswerVideo(question)
}

export function pickAnswerVideo(question: Question): AnswerVideo | undefined {
  const pool = answerVideos.filter(v => v.subject === question.subject)
  if (!pool.length) return undefined
  // Occasional: roughly every third question in that subject.
  if (hashId(question.id) % 3 !== 0) return undefined
  return pool[hashId(question.id) % pool.length]
}
