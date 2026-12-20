import { WORLD_ENABLED } from '../features'
// changed by Cursor: ZenCore persistence — session, combo, artifact notices (separate from worldStore)
import { create } from 'zustand'
import { mockZenCoreAdapter } from '../data/zencore/adapter'
import { artifacts, buildFeedForSubject, buildLessonReviewFeed, getQuestion } from '../data/zencore/feed'
import { allSkills, getLesson, getSkill, pathSubjects, skillAnswerKey, unlockedSkillIds } from '../data/zencore/lessons'
import { worldDiscoveries } from '../data/zencore/worldArtifacts'
import type {
  AnswerRecord,
  ArtifactNotice,
  FeedItem,
  LearningStats,
  SessionSnapshot,
  SubjectId,
  UserSettings,
} from '../data/zencore/types'
import type { ThemeId } from '../theme/tokens'

const STORAGE_KEY = 'zencore-brain-feed-v2'

type Persisted = {
  skillAnswers: Record<string, AnswerRecord>
  answers: Record<string, AnswerRecord>
  savedFactIds: string[]
  pendingRewards: string[]
  unlockedArtifactIds: string[]
  unlockedDiscoveryIds: string[]
  viewedFactIds: string[]
  feedIndex: Partial<Record<SubjectId, number>>
  activeSubject: SubjectId
  stats: LearningStats
  settings: UserSettings
  session: SessionSnapshot
  answersSinceNotify: number
  answersSinceSessionResult: number
}

type ZenCoreStore = Persisted & {
  selectedSkills: Partial<Record<SubjectId, string>>
  selectSkill: (subject: SubjectId, id: string) => void
  feeds: Partial<Record<SubjectId, FeedItem[]>>
  lessonFeed: FeedItem[] | null
  notice: ArtifactNotice | null
  showSessionResult: boolean
  checkpoint: { combo: number; xp: number; nextIndex: number } | null
  rewardQueue: string[]
  activeLessonId: string | null
  hydrate: () => void
  persist: () => void
  setSubject: (subject: SubjectId) => void
  setFeedIndex: (subject: SubjectId, index: number) => void
  ensureFeed: (subject: SubjectId) => FeedItem[]
  rebuildFeeds: () => void
  startLessonReview: (lessonId: string) => void
  startSkillPractice: (skillId: string, mode: 'fast' | 'sequential') => void
  exitLessonReview: () => void
  submitAnswer: (input: {
    questionId: string
    selectedOptionIds?: string[]
    numericAnswer?: number
  }) => {
    correct: boolean
    explanation: string
    xp: number
    alreadyRewarded: boolean
    combo: number
  }
  skipQuestion: (questionId: string) => void
  toggleSaveFact: (factId: string) => void
  markFactViewed: (factId: string) => void
  unlockArtifact: (artifactId: string) => boolean
  triggerArtifactNotice: (forceInspect?: boolean) => void
  dismissNotice: () => void
  collectPracticeRewards: () => void
  openSessionResult: () => void
  closeSessionResult: (continueScrolling?: boolean) => void
  startFreshSession: () => void
  advanceReward: () => void
  updateSettings: (patch: Partial<UserSettings>) => void
  setMockLevel: (level: number) => void
  adjustXp: (delta: number) => void
  setCombo: (combo: number) => void
  injectCuriosity: () => void
  resetProgress: () => void
}

const defaultStats = (): LearningStats => ({
  level: 1,
  xp: 0,
  answered: 0,
  correct: 0,
  skipped: 0,
  streak: 0,
  bestStreak: 0,
  subjectCorrect: {},
  subjectAnswered: {},
})

const defaultSettings = (): UserSettings => ({
  lightMode: false,
  themeId: 'default',
  sound: true,
  haptics: true,
  reducedMotion: false,
  curiosityEveryMin: 5,
  curiosityEveryMax: 8,
  artifactNotifyEvery: 2,
  sessionResultEvery: 7,
  demoMode: true,
})

const freshSession = (): SessionSnapshot => ({
  startedAt: Date.now(),
  endedAt: null,
  questionIds: [],
  correctIds: [],
  incorrectIds: [],
  xpEarned: 0,
  highestCombo: 0,
  viewedFactIds: [],
  savedFactIds: [],
  unlockedDiscoveryIds: [],
})

function levelFromXp(xp: number) {
  return Math.max(1, Math.floor(xp / 120) + 1)
}

function emptyPersisted(): Persisted {
  return {
    answers: {},
    skillAnswers: {},
    savedFactIds: [],
    pendingRewards: [],
    unlockedArtifactIds: [],
    unlockedDiscoveryIds: [],
    viewedFactIds: [],
    feedIndex: { 'for-you': 0 },
    activeSubject: 'for-you',
    stats: defaultStats(),
    settings: defaultSettings(),
    session: freshSession(),
    answersSinceNotify: 0,
    answersSinceSessionResult: 0,
  }
}

// Preserve the completion users saw before practice was tracked per skill.
function migrateSkillAnswers(answers: Persisted['answers']) {
  const records: Persisted['skillAnswers'] = {}
  for (const subject of pathSubjects) {
    for (const skill of allSkills(subject)) {
      for (const id of skill.questionIds) {
        if (answers[id]) records[skillAnswerKey(skill.id, id)] = answers[id]
      }
    }
  }
  return records
}

// changed by Cursor: buang jawaban di skill yang masih terkunci (sisa migrasi lama yang nyalin jawaban ke skill lain dengan soal sama)
function dropLockedProgress(records: Persisted['skillAnswers']) {
  const kept = { ...records }
  for (const subject of pathSubjects) {
    const unlocked = unlockedSkillIds(subject, records)
    for (const skill of allSkills(subject)) {
      if (unlocked.has(skill.id)) continue
      for (const id of skill.questionIds) delete kept[skillAnswerKey(skill.id, id)]
    }
  }
  return kept
}

function practiceKey(state: ZenCoreStore, questionId: string) {
  const item = state.lessonFeed?.find(entry => entry.kind === 'question' && entry.questionId === questionId)
  return item?.kind === 'question' && item.skillId ? skillAnswerKey(item.skillId, questionId) : undefined
}

function loadPersisted(): Persisted {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return emptyPersisted()
    const parsed = JSON.parse(raw) as Partial<Persisted>
    return {
      ...emptyPersisted(),
      ...parsed,
      skillAnswers: dropLockedProgress(parsed.skillAnswers ?? migrateSkillAnswers(parsed.answers ?? {})),
      stats: { ...defaultStats(), ...parsed.stats },
      settings: { ...defaultSettings(), ...parsed.settings },
      session: { ...freshSession(), ...parsed.session, endedAt: parsed.session?.endedAt ?? null },
    }
  } catch {
    return emptyPersisted()
  }
}

function vibrate(enabled: boolean, pattern: number | number[] = 12) {
  if (!enabled || typeof navigator === 'undefined' || !navigator.vibrate) return
  navigator.vibrate(pattern)
}

export function isVisibleReward(id: string) {
  return WORLD_ENABLED || artifacts.some(a => a.id === id)
}

function nextDiscovery(unlocked: string[]) {
  const set = new Set(unlocked)
  return worldDiscoveries.find(d => !set.has(d.id)) ?? null
}

export const useZenCore = create<ZenCoreStore>((set, get) => ({
  ...loadPersisted(),
  selectedSkills: {},
  selectSkill: (subject, id) => set(s => ({ selectedSkills: { ...s.selectedSkills, [subject]: id } })),
  feeds: {},
  lessonFeed: null,
  notice: null,
  showSessionResult: false,
  checkpoint: null,
  rewardQueue: [],
  activeLessonId: null,

  hydrate() {
    const data = loadPersisted()
    set({
      ...data,
      feeds: {},
      lessonFeed: null,
      notice: null,
      showSessionResult: false,
      checkpoint: null,
      rewardQueue: [],
      activeLessonId: null,
    })
  },

  persist() {
    const s = get()
    const payload: Persisted = {
      answers: s.answers,
      skillAnswers: s.skillAnswers,
      savedFactIds: s.savedFactIds,
      pendingRewards: s.pendingRewards,
      unlockedArtifactIds: s.unlockedArtifactIds,
      unlockedDiscoveryIds: s.unlockedDiscoveryIds,
      viewedFactIds: s.viewedFactIds,
      feedIndex: s.feedIndex,
      activeSubject: s.activeSubject,
      stats: s.stats,
      settings: s.settings,
      session: s.session,
      answersSinceNotify: s.answersSinceNotify,
      answersSinceSessionResult: s.answersSinceSessionResult,
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
  },

  setSubject(subject) {
    set({ activeSubject: subject })
    get().persist()
  },

  setFeedIndex(subject, index) {
    set(s => ({ feedIndex: { ...s.feedIndex, [subject]: Math.max(0, index) } }))
    get().persist()
  },

  ensureFeed(subject) {
    const existing = get().feeds[subject]
    // Rebuild stale feeds that still embed per-answer result pages.
    if (existing && !existing.some(f => f.kind === 'answer-result')) return existing
    const { curiosityEveryMin, curiosityEveryMax } = get().settings
    const feed = buildFeedForSubject(subject, curiosityEveryMin, curiosityEveryMax)
    // Defer store write so React render paths never setState mid-render.
    queueMicrotask(() => {
      const current = get().feeds[subject]
      if (!current || current.some(f => f.kind === 'answer-result')) {
        set(s => ({ feeds: { ...s.feeds, [subject]: feed } }))
      }
    })
    return feed
  },

  rebuildFeeds() {
    set({ feeds: {} })
    get().ensureFeed(get().activeSubject)
  },

  startLessonReview(lessonId) {
    const lesson = getLesson(lessonId)
    if (!lesson) return
    const unlocked = unlockedSkillIds(lesson.subject, get().skillAnswers)
    const available = lesson.skills.filter(skill => unlocked.has(skill.id))
    if (!available.length) return
    // A unit review shows a repeated question once, credited to its first unfinished skill.
    const ids = new Set(available.flatMap(skill => skill.questionIds))
    const feed = buildLessonReviewFeed([...ids]).map(item => {
      if (item.kind !== 'question') return item
      const candidates = available.filter(skill => skill.questionIds.includes(item.questionId))
      const pending = candidates.find(skill => {
        const answer = get().skillAnswers[skillAnswerKey(skill.id, item.questionId)]
        return !answer || answer.skipped
      })
      return { ...item, skillId: (pending ?? candidates[0]).id }
    })
    set(s => ({
      activeLessonId: lessonId,
      activeSubject: lesson.subject,
      lessonFeed: feed,
      feedIndex: { ...s.feedIndex, [lesson.subject]: 0 },
    }))
    get().persist()
  },

  startSkillPractice(skillId, mode) {
    const skill = getSkill(skillId)
    if (!skill) return
    const ids = skill.questionIds
    const records = get().skillAnswers
    if (!unlockedSkillIds(skill.subject, records).has(skillId)) return
    const answers = Object.fromEntries(ids.map(id => [id, records[skillAnswerKey(skillId, id)]]))
    const nextIndex = ids.findIndex(id => !answers[id] || answers[id].skipped)
    const quick = [...ids].reverse().find(id => !answers[id] || answers[id].skipped)
      ?? ids.find(id => !answers[id].correct)
      ?? ids[ids.length - 1]
    const feed = buildLessonReviewFeed(mode === 'fast' ? [quick] : ids).map(item => ({ ...item, skillId }))
    set(s => ({
      activeLessonId: skillId,
      activeSubject: skill.subject,
      lessonFeed: feed,
      feedIndex: { ...s.feedIndex, [skill.subject]: mode === 'fast' ? 0 : Math.max(0, nextIndex) * 2 },
    }))
    get().persist()
  },

  exitLessonReview() {
    set(s => ({
      activeLessonId: null,
      lessonFeed: null,
      feedIndex: { ...s.feedIndex, [s.activeSubject]: 0 },
    }))
    get().persist()
  },

  submitAnswer({ questionId, selectedOptionIds, numericAnswer }) {
    const key = practiceKey(get(), questionId)
    const previous = get().answers[questionId]
    const existing = key ? get().skillAnswers[key] : previous
    const scored = mockZenCoreAdapter.scoreAnswer({ questionId, selectedOptionIds, numericAnswer })
    const alreadyRewarded = Boolean(previous?.rewarded)

    if (existing && !existing.skipped) {
      return {
        correct: existing.correct,
        explanation: scored.explanation,
        xp: 0,
        alreadyRewarded: true,
        combo: get().stats.streak,
      }
    }

    const question = mockZenCoreAdapter.getQuestion(questionId)
    const record: AnswerRecord = {
      questionId,
      selectedOptionIds,
      numericAnswer,
      correct: scored.correct,
      answeredAt: Date.now(),
      rewarded: !alreadyRewarded && scored.correct,
      skipped: false,
    }

    let combo = 0

    set(s => {
      const stats = { ...s.stats }
      stats.answered += 1
      if (question) {
        stats.subjectAnswered = {
          ...stats.subjectAnswered,
          [question.subject]: (stats.subjectAnswered[question.subject] ?? 0) + 1,
        }
      }
      if (scored.correct) {
        stats.correct += 1
        stats.streak += 1
        stats.bestStreak = Math.max(stats.bestStreak, stats.streak)
        if (!alreadyRewarded) {
          stats.xp += scored.xp
          stats.level = levelFromXp(stats.xp)
        }
        if (question) {
          stats.subjectCorrect = {
            ...stats.subjectCorrect,
            [question.subject]: (stats.subjectCorrect[question.subject] ?? 0) + 1,
          }
        }
      } else {
        stats.streak = 0
      }
      combo = stats.streak

      const pending = new Set(s.pendingRewards)
      if (scored.correct && scored.artifactId && !s.unlockedArtifactIds.includes(scored.artifactId)) {
        pending.add(scored.artifactId)
        if (scored.artifactId === 'euclid-elements' && !s.unlockedArtifactIds.includes('geometric-instruments')) {
          pending.add('geometric-instruments')
        }
      }

      const session = { ...s.session }
      if (!session.questionIds.includes(questionId)) session.questionIds = [...session.questionIds, questionId]
      if (scored.correct) {
        if (!session.correctIds.includes(questionId)) session.correctIds = [...session.correctIds, questionId]
        if (!alreadyRewarded) session.xpEarned += scored.xp
      } else if (!session.incorrectIds.includes(questionId)) {
        session.incorrectIds = [...session.incorrectIds, questionId]
      }
      session.highestCombo = Math.max(session.highestCombo, stats.streak)

      return {
        answers: alreadyRewarded ? s.answers : { ...s.answers, [questionId]: record },
        skillAnswers: key ? { ...s.skillAnswers, [key]: record } : s.skillAnswers,
        stats,
        pendingRewards: [...pending],
        session,
        answersSinceNotify: s.answersSinceNotify + 1,
        answersSinceSessionResult: key ? 0 : s.answersSinceSessionResult + 1,
      }
    })

    if (scored.correct) vibrate(get().settings.haptics, [10, 30, 10])
    else vibrate(get().settings.haptics, 8)

    const every = Math.max(1, get().settings.artifactNotifyEvery)
    if (get().answersSinceNotify >= every) {
      get().triggerArtifactNotice()
      set({ answersSinceNotify: 0 })
    }

    const resultEvery = Math.max(1, get().settings.sessionResultEvery)
    if (!key && get().answersSinceSessionResult >= resultEvery) {
      const state = get()
      const recentIds = state.session.questionIds.slice(-resultEvery)
      const checkpointXp = recentIds.reduce((sum, id) => {
        const answer = state.answers[id]
        const q = getQuestion(id)
        if (!answer || answer.skipped || !answer.correct || !answer.rewarded || !q) return sum
        return sum + q.xp
      }, 0)
      const stretchCorrect = recentIds.filter(id => state.answers[id]?.correct && !state.answers[id]?.skipped)
        .length
      const feed = state.lessonFeed ?? state.feeds[state.activeSubject] ?? []
      const current = feed.findIndex(item => item.kind === 'question' && item.questionId === questionId)
      const nextIndex = feed.findIndex((item, i) => i > current && item.kind === 'question')
      set({
        answersSinceSessionResult: 0,
        showSessionResult: true,
        checkpoint: { combo: state.stats.streak || stretchCorrect, xp: checkpointXp, nextIndex },
      })
    }

    get().persist()
    return {
      correct: scored.correct,
      explanation: scored.explanation,
      xp: alreadyRewarded ? 0 : scored.xp,
      alreadyRewarded,
      combo,
    }
  },

  skipQuestion(questionId) {
    const key = practiceKey(get(), questionId)
    const previous = get().answers[questionId]
    const existing = key ? get().skillAnswers[key] : previous
    if (existing && !existing.skipped) return
    const record: AnswerRecord = { questionId, correct: false, answeredAt: Date.now(), rewarded: false, skipped: true }
    set(s => ({
      answers: previous ? s.answers : { ...s.answers, [questionId]: record },
      skillAnswers: key ? { ...s.skillAnswers, [key]: record } : s.skillAnswers,
      stats: { ...s.stats, skipped: s.stats.skipped + 1, streak: 0 },
    }))
    get().persist()
  },

  toggleSaveFact(factId) {
    set(s => {
      const saved = new Set(s.savedFactIds)
      const wasSaved = saved.has(factId)
      if (wasSaved) saved.delete(factId)
      else saved.add(factId)
      const viewed = new Set(s.viewedFactIds)
      viewed.add(factId)
      const session = { ...s.session }
      if (!wasSaved && !session.savedFactIds.includes(factId)) {
        session.savedFactIds = [...session.savedFactIds, factId]
      }
      if (!session.viewedFactIds.includes(factId)) {
        session.viewedFactIds = [...session.viewedFactIds, factId]
      }
      return {
        savedFactIds: [...saved],
        viewedFactIds: [...viewed],
        session,
      }
    })
    get().persist()
  },

  markFactViewed(factId) {
    set(s => {
      if (s.viewedFactIds.includes(factId)) return s
      const session = { ...s.session }
      if (!session.viewedFactIds.includes(factId)) session.viewedFactIds = [...session.viewedFactIds, factId]
      return {
        viewedFactIds: [...s.viewedFactIds, factId],
        session,
      }
    })
    get().persist()
  },

  unlockArtifact(artifactId) {
    const exists = artifacts.some(a => a.id === artifactId) || worldDiscoveries.some(d => d.id === artifactId)
    if (!exists) return false
    const state = get()
    if (state.pendingRewards.includes(artifactId) || state.unlockedArtifactIds.includes(artifactId)
      || state.unlockedDiscoveryIds.includes(artifactId)) return false
    set({ pendingRewards: [...state.pendingRewards, artifactId] })
    get().persist()
    return true
  },

  triggerArtifactNotice(forceInspect = false) {
    const state = get()
    const next = nextDiscovery([...state.unlockedDiscoveryIds, ...state.unlockedArtifactIds, ...state.pendingRewards])
    if (!forceInspect) {
      if (next) set({ pendingRewards: [...state.pendingRewards, next.id] })
    } else {
      const pool = WORLD_ENABLED ? worldDiscoveries : worldDiscoveries.filter(d => d.kind === 'knowledge')
      const pick = pool[Math.floor(Date.now() / 1000) % pool.length]
      set({
        notice: {
          id: `notice-${Date.now()}`,
          discoveryId: pick.id,
          title: 'Inspect discovery',
          subtitle: pick.name,
          mode: 'inspect',
          createdAt: Date.now(),
        },
      })
    }
    get().persist()
  },

  dismissNotice() {
    set({ notice: null })
  },

  openSessionResult() {
    set(s => ({
      showSessionResult: true,
      checkpoint: null,
      session: { ...s.session, endedAt: Date.now() },
    }))
    get().persist()
  },

  collectPracticeRewards() {
    const state = get()
    const rewards = state.pendingRewards.filter(id =>
      !state.unlockedArtifactIds.includes(id) && !state.unlockedDiscoveryIds.includes(id))
    const catalog = rewards.filter(id => artifacts.some(a => a.id === id))
    set({
      pendingRewards: [],
      rewardQueue: rewards.filter(isVisibleReward),
      unlockedArtifactIds: [...state.unlockedArtifactIds, ...catalog],
      unlockedDiscoveryIds: [...state.unlockedDiscoveryIds, ...rewards],
      session: {
        ...state.session,
        unlockedDiscoveryIds: [...new Set([...state.session.unlockedDiscoveryIds, ...rewards])],
      },
    })
    if (get().rewardQueue.length) vibrate(state.settings.haptics, [12, 40, 12])
    get().persist()
  },

  closeSessionResult(continueScrolling = true) {
    if (!get().showSessionResult) return
    set({ showSessionResult: false, checkpoint: null })
    get().collectPracticeRewards()
    if (!continueScrolling) {
      get().startFreshSession()
    } else {
      set(s => ({ session: { ...s.session, endedAt: null } }))
    }
    get().persist()
  },

  startFreshSession() {
    set({
      session: freshSession(),
      answersSinceNotify: 0,
      answersSinceSessionResult: 0,
      showSessionResult: false,
      checkpoint: null,
    })
    get().persist()
  },

  updateSettings(patch) {
    set(s => ({ settings: { ...s.settings, ...patch } }))
    if (
      patch.curiosityEveryMin !== undefined ||
      patch.curiosityEveryMax !== undefined
    ) {
      get().rebuildFeeds()
    }
    get().persist()
  },

  setMockLevel(level) {
    const xp = Math.max(0, (Math.max(1, level) - 1) * 120)
    set(s => ({ stats: { ...s.stats, level: Math.max(1, level), xp } }))
    get().persist()
  },

  adjustXp(delta) {
    set(s => {
      const xp = Math.max(0, s.stats.xp + delta)
      return { stats: { ...s.stats, xp, level: levelFromXp(xp) } }
    })
    get().persist()
  },

  setCombo(combo) {
    set(s => ({
      stats: {
        ...s.stats,
        streak: Math.max(0, combo),
        bestStreak: Math.max(s.stats.bestStreak, combo),
      },
      session: { ...s.session, highestCombo: Math.max(s.session.highestCombo, combo) },
    }))
    get().persist()
  },

  injectCuriosity() {
    const subject = get().activeSubject
    const feed = [...get().ensureFeed(subject)]
    const breaks = feed.filter(i => i.kind === 'curiosity')
    if (!breaks.length) return
    const idx = get().feedIndex[subject] ?? 0
    const pick = breaks[idx % breaks.length]
    // changed by Cursor: place after an answered question, never before unanswered practice.
    let anchor = idx
    while (anchor >= 0) {
      const item = feed[anchor]
      if (
        item?.kind === 'question' &&
        get().answers[item.questionId]
      ) {
        break
      }
      anchor -= 1
    }
    if (anchor < 0) {
      anchor = feed.findIndex(
        f => f.kind === 'question' && get().answers[f.questionId],
      )
    }
    if (anchor < 0) return
    const insertAt = anchor + 1
    const next = [...feed]
    next.splice(insertAt, 0, {
      ...pick,
      id: `feed-c-inject-${Date.now()}`,
    })
    set(s => ({ feeds: { ...s.feeds, [subject]: next } }))
  },

  resetProgress() {
    const settings = get().settings
    set({
      ...emptyPersisted(),
      selectedSkills: {},
      activeLessonId: null,
      lessonFeed: null,
      settings,
      feeds: {},
      notice: null,
      showSessionResult: false,
      checkpoint: null,
      rewardQueue: [],
    })
    get().persist()
  },

  advanceReward() {
    set(s => ({ rewardQueue: s.rewardQueue.slice(1) }))
  },
}))

export function accuracyPercent(stats: LearningStats) {
  if (!stats.answered) return 0
  return Math.round((stats.correct / stats.answered) * 100)
}

export function sessionAccuracy(session: SessionSnapshot) {
  const total = session.correctIds.length + session.incorrectIds.length
  if (!total) return 0
  return Math.round((session.correctIds.length / total) * 100)
}

export type { ThemeId }
