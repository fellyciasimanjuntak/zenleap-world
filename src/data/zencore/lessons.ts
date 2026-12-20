// changed by Cursor: Unit = lesson name; each circle = skill inside the lesson
import type { SubjectId } from './types'
import { questions } from './questions'

export type SkillNode = {
  id: string
  lessonId: string
  subject: Exclude<SubjectId, 'for-you'>
  letter: string
  title: string
  questionIds: string[]
}

export type LessonUnit = {
  id: string
  subject: Exclude<SubjectId, 'for-you'>
  index: number
  title: string
  blurb: string
  skills: SkillNode[]
}

/** @deprecated alias kept for older imports during transition */
export type LessonNode = LessonUnit & { questionIds: string[] }

const mathUnits: { title: string; blurb: string; skills: string[] }[] = [
  {
    title: 'Matematika Beneran',
    blurb: 'Angka sebagai bahasa dunia nyata.',
    skills: ['Angka Ini Ngasih Tahu Apa?', 'Bukan Sekadar Hitung', 'Mulai dari Makna'],
  },
  {
    title: 'Penjumlahan — Makna dan Representasi',
    blurb: 'Gabung, susun, dan baca jumlah.',
    skills: ['Gabungin Apa?', 'Representasi Visual', 'Cerita Penjumlahan'],
  },
  {
    title: 'Penjumlahan Fleksibel dan Number Sense',
    blurb: 'Strategi cepat tanpa hafalan kaku.',
    skills: ['Pecah Bilangan', 'Number Sense Cepat', 'Cek dengan Estimasi'],
  },
  {
    title: 'Pengurangan — Mengambil dan Membandingkan',
    blurb: 'Kurangi, bandingkan, cari selisih.',
    skills: ['Ambil Sebagian', 'Bandingkan Dua Nilai', 'Cari yang Hilang'],
  },
  {
    title: 'Integrasi — Bilangan, Jumlah, Kurang',
    blurb: 'Campur operasi dengan sadar.',
    skills: ['Pilih Operasi', 'Model Campuran', 'Review Integrasi'],
  },
  {
    title: 'Perkalian — Kelompok dan Susunan',
    blurb: 'Kelompok sama besar dan array.',
    skills: ['Kelompok Penuh', 'Susunan Baris-Kolom', 'Makna Kali'],
  },
]

function unitsFor(subject: Exclude<SubjectId, 'for-you'>): { title: string; blurb: string; skills: string[] }[] {
  if (subject === 'matematis') return mathUnits
  if (subject === 'verbal-logika') {
    return [
      { title: 'Kata dan Makna', blurb: 'Pilih kata yang pas.', skills: ['Sinonim Dekat', 'Konteks Kalimat', 'Nuansa Makna'] },
      { title: 'Analogi Sederhana', blurb: 'Hubungan A:B :: C:?', skills: ['Pasangkan Relasi', 'Buang Pengecoh', 'Analogi Campuran'] },
      { title: 'Silogisme Dasar', blurb: 'Dari premis ke kesimpulan.', skills: ['Semua / Beberapa', 'Valid vs Invalid', 'Cek Asumsi'] },
      { title: 'Nggak Semua ≠ Semua Nggak', blurb: 'Kuantifier yang sering tertukar.', skills: ['Baca Kuantifier', 'Lawaan Logis', 'Latihan Cepat'] },
    ]
  }
  if (subject === 'penalaran-realita') {
    return [
      { title: 'Observasi vs Dugaan', blurb: 'Pisahkan fakta dari spekulasi.', skills: ['Apa yang Terlihat', 'Apa yang Diduga', 'Tes Klaim'] },
      { title: 'Sebab–Akibat', blurb: 'Hubungan kausal di dunia nyata.', skills: ['Rantai Sebab', 'Korelasi Trap', 'Trade-off'] },
      { title: 'Estimasi Cepat', blurb: 'Order of magnitude.', skills: ['Perkiraan Kasar', 'Cek Kewajaran', 'Estimasi Campuran'] },
    ]
  }
  if (subject === 'pengetahuan-umum') {
    return [
      { title: 'Asal-usul Ide', blurb: 'Dari mana konsep datang.', skills: ['Sejarah Singkat', 'Artefak Kunci', 'Trivia Terverifikasi'] },
      { title: 'Langit dan Bumi', blurb: 'Astronomi + geografi ringkas.', skills: ['Benda Langit', 'Peta Dunia', 'Skala Ruang'] },
      { title: 'Tokoh dan Temuan', blurb: 'Orang di balik ide besar.', skills: ['Temuan Ikonik', 'Konteks Era', 'Review Umum'] },
    ]
  }
  return [
    { title: 'Core Vocabulary', blurb: 'Words that unlock sentences.', skills: ['High-frequency Words', 'Word Families', 'Quick Check'] },
    { title: 'Grammar Essentials', blurb: 'Clean sentence patterns.', skills: ['Tense Sense', 'Agreement', 'Rewrite Clean'] },
    { title: 'Reading Shorts', blurb: 'Short passages, clear takes.', skills: ['Main Idea', 'Detail Hunt', 'Inference'] },
  ]
}

function buildUnits(subject: Exclude<SubjectId, 'for-you'>): LessonUnit[] {
  const qids = questions.filter(q => q.subject === subject).map(q => q.id)
  const pool = qids.length ? qids : ['q-math-1']
  return unitsFor(subject).map((unit, ui) => {
    const lessonId = `lesson-${subject}-${ui + 1}`
    const skills: SkillNode[] = unit.skills.map((skillTitle, si) => {
      const start = (ui * 3 + si) % pool.length
      return {
        id: `${lessonId}-skill-${String.fromCharCode(97 + si)}`,
        lessonId,
        subject,
        letter: String.fromCharCode(97 + si),
        title: skillTitle,
        questionIds: [
          pool[start],
          pool[(start + 1) % pool.length],
          pool[(start + 2) % pool.length],
        ],
      }
    })
    return {
      id: lessonId,
      subject,
      index: ui + 1,
      title: unit.title,
      blurb: unit.blurb,
      skills,
    }
  })
}

export const subjectPaths: Record<Exclude<SubjectId, 'for-you'>, LessonUnit[]> = {
  matematis: buildUnits('matematis'),
  'verbal-logika': buildUnits('verbal-logika'),
  'penalaran-realita': buildUnits('penalaran-realita'),
  'pengetahuan-umum': buildUnits('pengetahuan-umum'),
  english: buildUnits('english'),
}

export const pathSubjects: Exclude<SubjectId, 'for-you'>[] = [
  'matematis',
  'verbal-logika',
  'penalaran-realita',
  'pengetahuan-umum',
  'english',
]

export function getLesson(id: string) {
  for (const list of Object.values(subjectPaths)) {
    const hit = list.find(l => l.id === id)
    if (hit) return hit
  }
  return undefined
}

export function getSkill(id: string) {
  for (const list of Object.values(subjectPaths)) {
    for (const lesson of list) {
      const skill = lesson.skills.find(s => s.id === id)
      if (skill) return skill
    }
  }
  return undefined
}

export function allSkills(subject: Exclude<SubjectId, 'for-you'>) {
  return subjectPaths[subject].flatMap(lesson => lesson.skills)
}

export function skillAnswerKey(skillId: string, questionId: string) {
  return `${skillId}:${questionId}`
}

export function skillProgress(
  skill: SkillNode,
  answers: Record<string, { correct: boolean; skipped?: boolean }>,
) {
  const records = skill.questionIds.map(id => answers[skillAnswerKey(skill.id, id)])
  const done = records.filter(answer => answer && !answer.skipped)
  const correct = done.filter(answer => answer.correct).length
  const pct = Math.round((done.length / Math.max(skill.questionIds.length, 1)) * 100)
  return { done: done.length, total: skill.questionIds.length, correct, pct }
}

const gradeLabels = [
  'kelas 1 SD', 'kelas 2 SD', 'kelas 3 SD', 'kelas 4 SD', 'kelas 5 SD', 'kelas 6 SD',
  'kelas 1 SMP', 'kelas 2 SMP', 'kelas 3 SMP',
  'kelas 1 SMA', 'kelas 2 SMA', 'kelas 3 SMA',
]

// Preserve the original ZenMax scale across the entire subject, including both modules.
const gradeScaleEnd = 0.4

export function subjectGrade(subject: SkillNode['subject'], answers: Parameters<typeof skillProgress>[1]) {
  let done = 0
  let total = 0
  for (const skill of allSkills(subject)) {
    const progress = skillProgress(skill, answers)
    done += progress.done
    total += progress.total
  }
  const fraction = total ? done / total : 0
  const index = Math.floor(fraction / gradeScaleEnd * gradeLabels.length)
  return gradeLabels[Math.min(index, gradeLabels.length - 1)]
}

export const unlockPercent = 80

// Questions can repeat across skills. Stop at the first unmet prerequisite.
export function unlockedSkillIds(subject: SkillNode['subject'], answers: Parameters<typeof skillProgress>[1]) {
  const unlocked = new Set<string>()
  for (const skill of allSkills(subject)) {
    unlocked.add(skill.id)
    const { done, total } = skillProgress(skill, answers)
    if (!total || done * 100 < total * unlockPercent) break
  }
  return unlocked
}

export function lessonProgress(
  lesson: LessonUnit,
  answers: Record<string, { correct: boolean; skipped?: boolean }>,
) {
  const skills = lesson.skills.map(s => skillProgress(s, answers))
  const total = skills.reduce((n, s) => n + s.total, 0)
  const done = skills.reduce((n, s) => n + s.done, 0)
  const correct = skills.reduce((n, s) => n + s.correct, 0)
  const pct = total ? Math.round((done / total) * 100) : 0
  return { done, total, correct, pct }
}

/** Compat for store that still asks for questionIds on a lesson-like object. */
export function lessonAsPractice(lesson: LessonUnit): LessonNode {
  return {
    ...lesson,
    questionIds: lesson.skills.flatMap(s => s.questionIds),
  }
}
