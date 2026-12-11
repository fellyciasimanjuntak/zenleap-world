// changed by Cursor: ZenLEAP retail-style app navigation views
export type AppView =
  | { name: 'home' }
  | { name: 'course'; courseId: string }
  | { name: 'map' }
  | { name: 'notes'; courseId: string }
  | { name: 'practice'; courseId: string }
  | { name: 'result'; courseId: string }

export const COURSE_COPY: Record<string, { title: string; short: string; blurb: string; tag: string; subcourses: number }> = {
  'penalaran-matematis': {
    title: 'PENALARAN MATEMATIS',
    short: 'Penalaran Matematis',
    blurb: 'Aritmetika, aljabar, dan geometri lewat soal bernalar.',
    tag: 'PM-1',
    subcourses: 2,
  },
  'penalaran-verbal': {
    title: 'PENALARAN VERBAL & LOGIKA',
    short: 'Penalaran Verbal & Logika',
    blurb: 'Pahami bacaan, analogi, dan pola logika dengan tepat.',
    tag: 'PVL-1',
    subcourses: 1,
  },
  'penalaran-realitas': {
    title: 'PENALARAN REALITAS',
    short: 'Penalaran Realita',
    blurb: 'Sains dan fenomena sehari-hari: fisika, kimia, biologi.',
    tag: 'PR-1',
    subcourses: 1,
  },
  'pengetahuan-umum': {
    title: 'PENGETAHUAN UMUM',
    short: 'Pengetahuan Umum',
    blurb: 'Sejarah, geografi, dan wawasan dunia yang wajib tahu.',
    tag: 'PU-1',
    subcourses: 1,
  },
}

export const MATH_LESSONS = [
  { id: 1, title: 'Matematika Beneran', pct: 100 },
  { id: 2, title: 'Penjumlahan, Pengurangan, dan Operasi Hitung Dasar', pct: 100 },
  { id: 3, title: 'Integrasi Penjumlahan-Pengurangan', pct: 99 },
  { id: 4, title: 'Perkalian, Pembagian, dan Operasi Lanjutan', pct: 100 },
  { id: 5, title: 'Integrasi Perkalian-Pembagian', pct: 100 },
  { id: 6, title: 'Urutan Operasi dan Tanda Kurung', pct: 100 },
  { id: 7, title: 'Pecahan, Desimal, dan Persen', pct: 99 },
  { id: 8, title: 'Perbandingan dan Proporsi', pct: 98 },
  { id: 9, title: 'Pola Bilangan dan Barisan', pct: 95 },
  { id: 10, title: 'Persamaan Sederhana', pct: 90 },
  { id: 11, title: 'Kelompok Penuh, div-mod, Sisa, dan Faktor', pct: 80, open: true, skill: 'Kelompok Penuh, Sisa, dan yang Masih Kurang' },
]
