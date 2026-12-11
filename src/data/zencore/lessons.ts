// changed by Cursor: sequential lesson paths for For You (Brilliant-style review)
import type { SubjectId } from './types'
import { questions } from './questions'

export type LessonNode = {
  id: string
  subject: Exclude<SubjectId, 'for-you'>
  index: number
  title: string
  questionIds: string[]
}

const mathTitles = [
  'Matematika Beneran',
  'Penjumlahan — Makna dan Representasi',
  'Penjumlahan Fleksibel dan Number Sense',
  'Pengurangan — Mengambil dan Membandingkan',
  'Integrasi — Bilangan, Jumlah, Kurang',
  'Perkalian — Kelompok dan Susunan',
  'Fakta Perkalian — Pola dan Hafalan',
  'Pembagian — Jatah, Kelompok, Sisa',
  'Kali–Bagi Fleksibel dan Pola',
  'Integrasi — Model dan Strategi',
  'Kelompok Penuh, Sisa, dan Faktor',
]

function titlesFor(subject: Exclude<SubjectId, 'for-you'>): string[] {
  if (subject === 'matematis') return mathTitles
  if (subject === 'verbal-logika') {
    return [
      'Kata dan Makna',
      'Analogi Sederhana',
      'Silogisme Dasar',
      'Asumsi Tersembunyi',
      'Antonim dan Sinonim',
      'Urutan Logis',
      'Fallacy Ringan',
      'Kategori dan Pengecualian',
      'Nggak Semua ≠ Semua Nggak',
      'Argumen Singkat',
      'Review Verbal Campuran',
    ]
  }
  if (subject === 'penalaran-realita') {
    return [
      'Observasi vs Dugaan',
      'Sebab–Akibat Sehari-hari',
      'Estimasi Cepat',
      'Bukti dan Klaim',
      'Sistem dan Trade-off',
      'Model Bumi dan Langit',
      'Induced Demand',
      'Eksperimen Pikiran',
      'Data yang Menyesatkan',
      'Keputusan di Dunia Nyata',
      'Review Realita Campuran',
    ]
  }
  if (subject === 'pengetahuan-umum') {
    return [
      'Asal-usul Ide',
      'Artefak dan Sejarah',
      'Astronomi Ringkas',
      'Geografi Dasar',
      'Fisika Klasik Populer',
      'Biologi Singkat',
      'Etymology Surprise',
      'Teknologi Kuno',
      'Tokoh dan Temuan',
      'Budaya dan Bahasa',
      'Review Umum Campuran',
    ]
  }
  return [
    'Core Vocabulary',
    'Grammar Essentials',
    'Collocations',
    'Reading Shorts',
    'Idioms in Context',
    'Listening Sense',
    'Writing Clean Sentences',
    'Word Families',
    'Comprehension Checks',
    'Spoken Patterns',
    'English Mixed Review',
  ]
}

function chunkIds(ids: string[], size: number) {
  const out: string[][] = []
  for (let i = 0; i < ids.length; i += size) out.push(ids.slice(i, i + size))
  return out
}

function buildSubjectLessons(subject: Exclude<SubjectId, 'for-you'>): LessonNode[] {
  const qids = questions.filter(q => q.subject === subject).map(q => q.id)
  // Repeat pool so every lesson has practice items for review.
  const pool = qids.length ? qids : ['q-math-1']
  const titles = titlesFor(subject)
  return titles.map((title, index) => {
    const start = (index * 2) % pool.length
    const ids = [pool[start], pool[(start + 1) % pool.length], pool[(start + 2) % pool.length]]
    return {
      id: `lesson-${subject}-${index + 1}`,
      subject,
      index: index + 1,
      title,
      questionIds: ids,
    }
  })
}

export const subjectPaths: Record<Exclude<SubjectId, 'for-you'>, LessonNode[]> = {
  matematis: buildSubjectLessons('matematis'),
  'verbal-logika': buildSubjectLessons('verbal-logika'),
  'penalaran-realita': buildSubjectLessons('penalaran-realita'),
  'pengetahuan-umum': buildSubjectLessons('pengetahuan-umum'),
  english: buildSubjectLessons('english'),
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

export function lessonProgress(lesson: LessonNode, answers: Record<string, { correct: boolean; skipped?: boolean }>) {
  const done = lesson.questionIds.filter(id => answers[id] && !answers[id].skipped)
  const correct = lesson.questionIds.filter(id => answers[id]?.correct).length
  const pct = Math.round((done.length / Math.max(lesson.questionIds.length, 1)) * 100)
  return { done: done.length, total: lesson.questionIds.length, correct, pct }
}

void chunkIds
