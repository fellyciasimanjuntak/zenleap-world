export const XP_PER_LEVEL = 100
export const MAX_LEVEL = 100
export const SESSION_XP = { primary: 30, companion: 10, maxCompanions: 2 } as const
export type LanguageScale = 'CEFR' | 'JLPT' | 'TOPIK' | 'HSK'
export type LanguageStep = { scale: LanguageScale; step: string; index: number }
export function levelFromXp(xp: number) { return Math.min(MAX_LEVEL, Math.max(0, Math.floor(Math.max(0, xp) / XP_PER_LEVEL))) }
export function progressFromXp(xp: number) { return levelFromXp(xp) === MAX_LEVEL ? 0 : Math.max(0, Math.floor(Math.max(0, xp)) % XP_PER_LEVEL) }
export function xpToNextLevel(xp: number) { return levelFromXp(xp) === MAX_LEVEL ? 0 : XP_PER_LEVEL - progressFromXp(xp) }
export function criticalThinkingLevel(xp: [number, number, number]) { return levelFromXp((xp[0] + xp[1] + xp[2]) / 3) }
export function natureStage(level: number) { return Math.min(9, Math.max(0, Math.floor(Math.max(0, level) / 10))) }
export const natureNames = ['Beku','Mencair','Lumut','Semak','Tunas pohon','Hutan muda','Hutan','Hutan lebat','Satwa datang','Ramai satwa'] as const
export function settlementShape(level: number) { return Math.min(4, Math.floor(Math.max(0, level) / 20)) }
export const settlementNames = ['Tenda','Gubuk','Rumah kayu','Rumah batu','Gedung'] as const
export function settlementPhase(gwsLevel: number, hasGwsXp = gwsLevel > 0) { return !hasGwsXp ? 0 : 1 + Math.min(3, Math.floor(Math.max(0, gwsLevel) / 25)) }
export const settlementPhaseNames = ['Belum ada bangunan','Sendiri','Kelompok','Permukiman','Pusat ramai'] as const
export const gwsCourses = ['Communication','Problem Solving','Decision Making','Business','Marketing'] as const
export function gwsLevelFromXp(xp: Record<string, number>) { const values=gwsCourses.map(course=>Math.max(0,xp[course]??0)); return levelFromXp(values.reduce((sum,value)=>sum+value,0)/gwsCourses.length) }
export function gwsPhaseFromXp(xp: Record<string, number>) { const total=gwsCourses.reduce((sum,course)=>sum+Math.max(0,xp[course]??0),0); return settlementPhase(gwsLevelFromXp(xp),total>0) }
export function areaFactor(radius: number) { return Math.min(1.6, Math.max(.8, (radius / .3) ** 2)) }
export const languageSpans: Record<LanguageScale, number> = { CEFR: 6, JLPT: 6, TOPIK: 6, HSK: 9 }
export function shipTier(language: LanguageStep) { return Math.min(6, Math.max(1, Math.ceil(6 * ((language.index + 1) / languageSpans[language.scale])))) }
export const shipNames = ['Getek','Sampan','Perahu motor','Kapal feri','Kapal pesiar','Kapal pesiar raksasa'] as const
export function nextShipInfo(language: LanguageStep) { if (language.index >= languageSpans[language.scale] - 1) return { nextStep: 'Level puncak', nextTier: shipTier(language) }; const next = {...language, index: language.index + 1}; return { nextStep: 'Tahap berikutnya', nextTier: shipTier(next), sameTier: shipTier(next) === shipTier(language) } }
export function totalXp(values: number[]) { return values.reduce((sum, value) => sum + Math.max(0, value), 0) }
export function nearestLevelUp(skills: {name:string;xp:number}[]) { return skills.filter(s=>levelFromXp(s.xp)<MAX_LEVEL).sort((a,b)=>xpToNextLevel(a.xp)-xpToNextLevel(b.xp))[0] ?? null }
