// changed by Cursor: typed ZenCore content models for Brain Feed prototype
export type SubjectId =
  | 'for-you'
  | 'matematis'
  | 'verbal-logika'
  | 'penalaran-realita'
  | 'pengetahuan-umum'
  | 'english'

export type QuestionType = 'single' | 'multiple' | 'numeric'

export type VisualFormat = 'historical' | 'diagram' | 'artifact'

export type SubjectTab = {
  id: SubjectId
  label: string
}

export type QuestionOption = {
  id: string
  label: string
}

export type Question = {
  id: string
  subject: Exclude<SubjectId, 'for-you'>
  topic: string
  type: QuestionType
  prompt: string
  options?: QuestionOption[]
  correctOptionIds?: string[]
  correctNumber?: number
  numericTolerance?: number
  explanation: string
  xp: number
  artifactId?: string
}

export type FunFact = {
  id: string
  subject: Exclude<SubjectId, 'for-you'>
  topic: string
  headline: string
  body: string
  illustration: string
  visualFormat: VisualFormat
  source: string
  sourceUrl?: string
  artifactId?: string
}

export type CuriosityBreak = {
  id: string
  subject: Exclude<SubjectId, 'for-you'> | 'mixed'
  factIds: [string, string, string]
}

export type Artifact = {
  id: string
  name: string
  subject: Exclude<SubjectId, 'for-you'>
  era: string
  historicalContext: string
  unlockCondition: string
  relatedFactIds: string[]
  glyph: string
  accent: string
}

export type FeedItem =
  | { kind: 'question'; id: string; questionId: string }
  | { kind: 'answer-result'; id: string; questionId: string }
  | { kind: 'checkpoint-result'; id: string; combo: number; xp: number }
  | { kind: 'curiosity'; id: string; breakId: string }
  | { kind: 'artifact-unlock'; id: string; artifactId: string }
  | { kind: 'world-milestone'; id: string; title: string; detail: string }

export type AnswerRecord = {
  questionId: string
  selectedOptionIds?: string[]
  numericAnswer?: number
  correct: boolean
  answeredAt: number
  rewarded: boolean
  skipped?: boolean
}

export type UserSettings = {
  themeId: 'default' | 'arcade-neon' | 'cozy-editorial' | 'cosmic-fantasy'
  sound: boolean
  haptics: boolean
  reducedMotion: boolean
  curiosityEveryMin: number
  curiosityEveryMax: number
  /** Notify after this many answered question cards (default 2). */
  artifactNotifyEvery: number
  /** Show session result every N answered questions (default 7). */
  sessionResultEvery: number
  demoMode: boolean
}

export type LearningStats = {
  level: number
  xp: number
  answered: number
  correct: number
  skipped: number
  streak: number
  bestStreak: number
  subjectCorrect: Partial<Record<Exclude<SubjectId, 'for-you'>, number>>
  subjectAnswered: Partial<Record<Exclude<SubjectId, 'for-you'>, number>>
}

export type SessionSnapshot = {
  startedAt: number
  endedAt: number | null
  questionIds: string[]
  correctIds: string[]
  incorrectIds: string[]
  xpEarned: number
  highestCombo: number
  viewedFactIds: string[]
  savedFactIds: string[]
  unlockedDiscoveryIds: string[]
}

export type ArtifactNotice = {
  id: string
  discoveryId: string
  title: string
  subtitle: string
  mode: 'unlock' | 'inspect'
  createdAt: number
}
