import { WORLD_ENABLED } from '../../features'
// changed by Cursor: floating developer panel available on every screen
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { getQuestion } from '../../data/zencore/feed'
import { gwsCourses } from '../../data/rules'
import { subjectTabs } from '../../data/zencore/subjects'
import type { SubjectId } from '../../data/zencore/types'
import { useWorld } from '../../store/worldStore'
import { useZenCore } from '../../store/zencoreStore'
import { themes, type ThemeId } from '../../theme/tokens'

export function FloatingDevTools({
  onOpenResult,
  onJumpMistake,
}: {
  onOpenResult: () => void
  onJumpMistake?: () => void
}) {
  const settings = useZenCore(s => s.settings)
  const updateSettings = useZenCore(s => s.updateSettings)
  const activeSubject = useZenCore(s => s.activeSubject)
  const setSubject = useZenCore(s => s.setSubject)
  const stats = useZenCore(s => s.stats)
  const setMockLevel = useZenCore(s => s.setMockLevel)
  const adjustXp = useZenCore(s => s.adjustXp)
  const setCombo = useZenCore(s => s.setCombo)
  const injectCuriosity = useZenCore(s => s.injectCuriosity)
  const triggerArtifactNotice = useZenCore(s => s.triggerArtifactNotice)
  const resetProgress = useZenCore(s => s.resetProgress)
  const ensureFeed = useZenCore(s => s.ensureFeed)
  const submitAnswer = useZenCore(s => s.submitAnswer)
  const feedIndex = useZenCore(s => s.feedIndex[activeSubject] ?? 0)
  const world = useWorld()

  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState({ x: 12, y: 120 })
  const drag = useRef<{ dx: number; dy: number; moved: boolean } | null>(null)

  useEffect(() => {
    if (!settings.demoMode) setOpen(false)
  }, [settings.demoMode])

  if (!settings.demoMode) return null

  function onPointerDown(e: ReactPointerEvent<HTMLButtonElement>) {
    drag.current = { dx: e.clientX - pos.x, dy: e.clientY - pos.y, moved: false }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function onPointerMove(e: ReactPointerEvent<HTMLButtonElement>) {
    if (!drag.current) return
    const x = Math.max(8, Math.min(window.innerWidth - 56, e.clientX - drag.current.dx))
    const y = Math.max(8, Math.min(window.innerHeight - 120, e.clientY - drag.current.dy))
    if (Math.abs(x - pos.x) + Math.abs(y - pos.y) > 4) drag.current.moved = true
    setPos({ x, y })
  }
  function onPointerUp() {
    // Keep drag state until click so we can suppress toggle after dragging.
    window.setTimeout(() => {
      drag.current = null
    }, 0)
  }
  function onFabClick() {
    if (drag.current?.moved) return
    setOpen(v => !v)
  }

  // changed by Cursor: simulate next unanswered question; open SessionResult after 7
  function simulate(correct: boolean) {
    const state = useZenCore.getState()
    const feed = ensureFeed(activeSubject)
    const item =
      feed.find(f => f.kind === 'question' && !state.answers[f.questionId]) ??
      (feed[feedIndex]?.kind === 'question' ? feed[feedIndex] : undefined)
    if (!item || item.kind !== 'question') return
    const q = getQuestion(item.questionId)
    if (!q) return
    if (q.type === 'numeric') {
      submitAnswer({
        questionId: q.id,
        numericAnswer: correct ? q.correctNumber : (q.correctNumber ?? 0) + 7,
      })
    } else if (correct) {
      submitAnswer({ questionId: q.id, selectedOptionIds: q.correctOptionIds })
    } else {
      const wrong = q.options?.find(o => !(q.correctOptionIds ?? []).includes(o.id))?.id ?? '__wrong__'
      submitAnswer({ questionId: q.id, selectedOptionIds: [wrong] })
    }
  }

  return (
    <div className="zc-devtools" style={{ left: pos.x, top: pos.y }}>
      <button
        type="button"
        className="zc-devtools__fab"
        aria-expanded={open}
        aria-label="Developer tools"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onClick={onFabClick}
      >
        {'</>'}
      </button>
      {open && (
        <aside className="zc-devtools__panel" role="dialog" aria-label="Developer tools">
          <header>
            <strong>Developer</strong>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close">×</button>
          </header>

          <label>
            Subject
            <select value={activeSubject} onChange={e => setSubject(e.target.value as SubjectId)}>
              {subjectTabs.map(t => (
                <option key={t.id} value={t.id}>{t.label}</option>
              ))}
            </select>
          </label>

          <label className="zc-toggle">
            <input
              type="checkbox"
              checked={settings.lightMode}
              onChange={e => updateSettings({ lightMode: e.target.checked })}
            />
            Light mode
          </label>
          <label>
            Cosmetic theme
            <select
              value={settings.themeId}
              onChange={e => updateSettings({ themeId: e.target.value as ThemeId })}
            >
              {(Object.keys(themes) as ThemeId[]).map(id => (
                <option key={id} value={id}>{themes[id].label}</option>
              ))}
            </select>
          </label>

          <label>
            Mock level
            <input type="range" min={1} max={40} value={stats.level} onChange={e => setMockLevel(e.target.valueAsNumber)} />
            <output>{stats.level}</output>
          </label>

          <div className="zc-devtools__row">
            <button type="button" onClick={() => adjustXp(50)}>+50 XP</button>
            <button type="button" onClick={() => adjustXp(-50)}>-50 XP</button>
            <button type="button" onClick={() => setCombo(stats.streak + 1)}>Combo+</button>
          </div>

          <div className="zc-devtools__row">
            <button type="button" onClick={() => simulate(true)}>Sim correct</button>
            <button type="button" onClick={() => simulate(false)}>Sim wrong</button>
          </div>

          <label>
            Curiosity every min/max
            <div className="zc-devtools__row">
              <input
                type="number"
                min={2}
                max={10}
                value={settings.curiosityEveryMin}
                onChange={e =>
                  updateSettings({
                    curiosityEveryMin: e.target.valueAsNumber,
                    curiosityEveryMax: Math.max(e.target.valueAsNumber, settings.curiosityEveryMax),
                  })
                }
              />
              <input
                type="number"
                min={3}
                max={12}
                value={settings.curiosityEveryMax}
                onChange={e =>
                  updateSettings({
                    curiosityEveryMax: Math.max(e.target.valueAsNumber, settings.curiosityEveryMin),
                  })
                }
              />
            </div>
          </label>

          <label>
            Artifact notify every N answers
            <input
              type="number"
              min={1}
              max={10}
              value={settings.artifactNotifyEvery}
              onChange={e => updateSettings({ artifactNotifyEvery: e.target.valueAsNumber })}
            />
          </label>

          <label>
            Session result every N answers
            <input
              type="number"
              min={1}
              max={20}
              value={settings.sessionResultEvery}
              onChange={e => updateSettings({ sessionResultEvery: e.target.valueAsNumber })}
            />
          </label>

          <div className="zc-devtools__row">
            <button type="button" onClick={() => injectCuriosity()}>Trigger curiosity</button>
            <button type="button" onClick={() => triggerArtifactNotice()}>Trigger artifact</button>
          </div>
          <div className="zc-devtools__row">
            <button type="button" onClick={onOpenResult}>Session result</button>
            <button type="button" onClick={onJumpMistake}>Review mistakes</button>
          </div>

          {WORLD_ENABLED && (
            <>
              <h3>World progression</h3>
              <div className="zc-devtools__row">
                <button type="button" onClick={() => world.set({ night: !world.night })}>Night</button>
                <button type="button" onClick={() => world.set({ labels: !world.labels })}>Labels</button>
                <button type="button" onClick={() => world.set({ paused: !world.paused })}>Pause</button>
              </div>
              <label>
                Math sky
                <input type="range" min={0} max={100} value={world.math} onChange={e => world.setMath(e.target.valueAsNumber)} />
              </label>
              <label>
                Reading sky
                <input type="range" min={0} max={100} value={world.reading} onChange={e => world.setReading(e.target.valueAsNumber)} />
              </label>
              {world.domains.slice(0, 3).map(d => (
                <label key={d.id}>
                  {d.name}
                  <input type="range" min={0} max={100} value={d.level} onChange={e => world.setDomain(d.id, e.target.valueAsNumber)} />
                </label>
              ))}
              {gwsCourses.slice(0, 2).map(course => (
                <label key={course}>
                  GWS · {course}
                  <input
                    type="range"
                    min={0}
                    max={10000}
                    value={world.gwsXp[course] ?? 0}
                    onChange={e => world.setGws(course, e.target.valueAsNumber)}
                  />
                </label>
              ))}
            </>
          )}

          <div className="zc-devtools__row">
            {WORLD_ENABLED && <button type="button" onClick={() => world.reset()}>Reset world</button>}
            <button type="button" className="zc-danger" onClick={resetProgress}>Reset prototype</button>
          </div>
        </aside>
      )}
    </div>
  )
}
