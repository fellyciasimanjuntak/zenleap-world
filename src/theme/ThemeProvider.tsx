// changed by Cursor: theme provider with cosmetic + subject theme layers
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { SubjectId } from '../data/zencore/types'
import { applySubjectTheme, applyThemeTokens, themes, type ThemeId } from './tokens'

type ThemeContextValue = {
  themeId: ThemeId
  setThemeId: (id: ThemeId) => void
  subjectId: SubjectId
  setSubjectId: (id: SubjectId) => void
}

const ThemeContext = createContext<ThemeContextValue>({
  themeId: 'default',
  setThemeId: () => undefined,
  subjectId: 'for-you',
  setSubjectId: () => undefined,
})

export function ThemeProvider({
  themeId: controlledId,
  subjectId: controlledSubject = 'for-you',
  onThemeChange,
  children,
}: {
  themeId?: ThemeId
  subjectId?: SubjectId
  onThemeChange?: (id: ThemeId) => void
  children: ReactNode
}) {
  const [internalId, setInternalId] = useState<ThemeId>(controlledId ?? 'default')
  const themeId = controlledId ?? internalId
  const subjectId = controlledSubject

  useEffect(() => {
    applyThemeTokens(themes[themeId])
    // Subject accents layer on top so feed subject switching recolors the shell.
    applySubjectTheme(subjectId)
  }, [themeId, subjectId])

  function setThemeId(id: ThemeId) {
    if (controlledId === undefined) setInternalId(id)
    onThemeChange?.(id)
  }

  return (
    <ThemeContext.Provider value={{ themeId, setThemeId, subjectId, setSubjectId: () => undefined }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  return useContext(ThemeContext)
}
