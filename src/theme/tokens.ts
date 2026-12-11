// changed by Cursor: cosmetic themes + per-subject accent tokens
import type { SubjectId } from '../data/zencore/types'

export type ThemeId = 'default' | 'arcade-neon' | 'cozy-editorial' | 'cosmic-fantasy'

export type ThemeTokens = {
  id: ThemeId
  label: string
  appBg: string
  card: string
  elevated: string
  primary: string
  curiosity: string
  combo: string
  correct: string
  incorrect: string
  text: string
  textSecondary: string
  border: string
}

export type SubjectTheme = {
  id: SubjectId
  primary: string
  background: string
  elevated: string
  card: string
  border: string
}

/** Subject identities override background / primary / elevated while keeping semantic answer colors. */
export const subjectThemes: Record<SubjectId, SubjectTheme> = {
  'for-you': {
    id: 'for-you',
    primary: '#DDFB60',
    background: '#101014',
    elevated: '#22251B',
    card: '#1A1C16',
    border: '#353A2C',
  },
  matematis: {
    id: 'matematis',
    primary: '#60A5FA',
    background: '#0D1420',
    elevated: '#19283D',
    card: '#121C2B',
    border: '#2A3C55',
  },
  'verbal-logika': {
    id: 'verbal-logika',
    primary: '#FF647C',
    background: '#190F17',
    elevated: '#30202B',
    card: '#23151F',
    border: '#4A3140',
  },
  'penalaran-realita': {
    id: 'penalaran-realita',
    primary: '#FFB454',
    background: '#19140E',
    elevated: '#30251A',
    card: '#231B13',
    border: '#4A3A2A',
  },
  'pengetahuan-umum': {
    id: 'pengetahuan-umum',
    primary: '#B49AFF',
    background: '#151020',
    elevated: '#282039',
    card: '#1C162B',
    border: '#3D3454',
  },
  english: {
    id: 'english',
    primary: '#4DE2C5',
    background: '#0D1918',
    elevated: '#19302D',
    card: '#122421',
    border: '#2A4A45',
  },
}

export const themes: Record<ThemeId, ThemeTokens> = {
  default: {
    id: 'default',
    label: 'ZenCore Dark',
    appBg: '#101014',
    card: '#1C1B25',
    elevated: '#292735',
    primary: '#DDFB60',
    curiosity: '#A995FF',
    combo: '#FF9255',
    correct: '#B8F568',
    incorrect: '#FF647C',
    text: '#F7F7FA',
    textSecondary: '#A8A6B5',
    border: '#353341',
  },
  'arcade-neon': {
    id: 'arcade-neon',
    label: 'Arcade Neon',
    appBg: '#0A0B12',
    card: '#151728',
    elevated: '#22263A',
    primary: '#5CFFB0',
    curiosity: '#7AD7FF',
    combo: '#FF6AD5',
    correct: '#7DFF9A',
    incorrect: '#FF5E7A',
    text: '#F4F7FF',
    textSecondary: '#9AA3C0',
    border: '#2E3450',
  },
  'cozy-editorial': {
    id: 'cozy-editorial',
    label: 'Cozy Editorial',
    appBg: '#14131A',
    card: '#1F1D27',
    elevated: '#2B2834',
    primary: '#F0D27A',
    curiosity: '#C4A4FF',
    combo: '#E89B6C',
    correct: '#B9E08A',
    incorrect: '#E97878',
    text: '#F8F4EC',
    textSecondary: '#B0A99C',
    border: '#3A3644',
  },
  'cosmic-fantasy': {
    id: 'cosmic-fantasy',
    label: 'Cosmic Fantasy',
    appBg: '#0D1020',
    card: '#171B31',
    elevated: '#242A45',
    primary: '#9BE7FF',
    curiosity: '#C9A6FF',
    combo: '#FFB86B',
    correct: '#A8F0C0',
    incorrect: '#FF7A9A',
    text: '#F2F4FF',
    textSecondary: '#A7ADCE',
    border: '#323A58',
  },
}

export function applyThemeTokens(tokens: ThemeTokens, root: HTMLElement = document.documentElement) {
  root.style.setProperty('--zc-bg', tokens.appBg)
  root.style.setProperty('--zc-card', tokens.card)
  root.style.setProperty('--zc-elevated', tokens.elevated)
  root.style.setProperty('--zc-primary', tokens.primary)
  root.style.setProperty('--zc-curiosity', tokens.curiosity)
  root.style.setProperty('--zc-combo', tokens.combo)
  root.style.setProperty('--zc-correct', tokens.correct)
  root.style.setProperty('--zc-incorrect', tokens.incorrect)
  root.style.setProperty('--zc-text', tokens.text)
  root.style.setProperty('--zc-text-secondary', tokens.textSecondary)
  root.style.setProperty('--zc-border', tokens.border)
}

export function applySubjectTheme(subject: SubjectId, root: HTMLElement = document.documentElement) {
  const s = subjectThemes[subject]
  root.style.setProperty('--zc-bg', s.background)
  root.style.setProperty('--zc-card', s.card)
  root.style.setProperty('--zc-elevated', s.elevated)
  root.style.setProperty('--zc-primary', s.primary)
  root.style.setProperty('--zc-border', s.border)
  root.dataset.subject = subject
}
