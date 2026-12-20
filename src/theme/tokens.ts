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

export const subjectThemes = {
  'for-you': { lightPrimary: '#c21733', primary: '#ff818a' },
  matematis: { lightPrimary: '#355d9c', primary: '#96b7f0' },
  'verbal-logika': { lightPrimary: '#845c33', primary: '#dab48d' },
  'penalaran-realita': { lightPrimary: '#286857', primary: '#8cc5b5' },
  'pengetahuan-umum': { lightPrimary: '#68588b', primary: '#bdb1db' },
  english: { lightPrimary: '#316477', primary: '#91c3d7' },
} satisfies Record<SubjectId, { lightPrimary: string; primary: string }>

export const themes: Record<ThemeId, ThemeTokens> = {
  default: {
    id: 'default',
    label: 'ZenMax',
    appBg: '#091525',
    card: '#102238',
    elevated: '#1a3049',
    primary: '#ff818a',
    curiosity: '#A995FF',
    combo: '#FF9255',
    correct: '#8ed3b8',
    incorrect: '#FF647C',
    text: '#F7F7FA',
    textSecondary: '#acbcd0',
    border: '#253a52',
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

const lightThemes: Record<ThemeId, Pick<ThemeTokens, 'primary' | 'curiosity' | 'combo'>> = {
  default: { primary: subjectThemes['for-you'].lightPrimary, curiosity: '#6233ac', combo: '#943b00' },
  'arcade-neon': { primary: '#006846', curiosity: '#005c82', combo: '#a01476' },
  'cozy-editorial': { primary: '#805707', curiosity: '#704294', combo: '#8b3d22' },
  'cosmic-fantasy': { primary: '#065e85', curiosity: '#5937ab', combo: '#894100' },
}

export function getTheme(id: ThemeId, lightMode: boolean): ThemeTokens {
  if (!lightMode) return themes[id]
  return {
    ...themes[id],
    ...lightThemes[id],
    appBg: '#f4f6fa',
    card: '#ffffff',
    elevated: '#eef1f6',
    border: '#dce3ec',
    text: '#0c2340',
    textSecondary: '#495366',
    correct: '#12632f',
    incorrect: '#ad1738',
  }
}

export function applyTheme(id: ThemeId, subject: SubjectId, lightMode: boolean) {
  const root = document.documentElement
  const tokens = getTheme(id, lightMode)
  root.dataset.subject = subject
  root.dataset.mode = lightMode ? 'light' : 'dark'
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', tokens.appBg)
  root.style.setProperty('--zc-bg', tokens.appBg)
  root.style.setProperty('--zc-card', tokens.card)
  root.style.setProperty('--zc-elevated', tokens.elevated)
  root.style.setProperty('--zc-primary', tokens.primary)
  root.style.setProperty('--zc-accent', tokens.primary)
  root.style.setProperty('--zc-curiosity', tokens.curiosity)
  root.style.setProperty('--zc-combo', tokens.combo)
  root.style.setProperty('--zc-correct', tokens.correct)
  root.style.setProperty('--zc-incorrect', tokens.incorrect)
  root.style.setProperty('--zc-text', tokens.text)
  root.style.setProperty('--zc-text-secondary', tokens.textSecondary)
  root.style.setProperty('--zc-border', tokens.border)
}
