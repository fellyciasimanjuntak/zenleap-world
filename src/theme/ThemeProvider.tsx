// changed by Cursor: theme provider with cosmetic + subject theme layers
import { createContext, useContext, useLayoutEffect, useState, type ReactNode } from 'react'
import type { SubjectId } from '../data/zencore/types'
import { applyTheme, type ThemeId } from './tokens'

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
  lightMode = true,
  themeId: controlledId,
  subjectId: controlledSubject = 'for-you',
  onThemeChange,
  children,
}: {
  lightMode?: boolean
  themeId?: ThemeId
  subjectId?: SubjectId
  onThemeChange?: (id: ThemeId) => void
  children: ReactNode
}) {
  const [internalId, setInternalId] = useState<ThemeId>(controlledId ?? 'default')
  const themeId = controlledId ?? internalId
  const subjectId = controlledSubject

  useLayoutEffect(() => {
    applyTheme(themeId, subjectId, lightMode)
  }, [themeId, subjectId, lightMode])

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
