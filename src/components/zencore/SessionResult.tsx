// changed by Cursor: rewarding session result page with animated counters
import { useEffect, useState } from 'react'
import { mockZenCoreAdapter } from '../../data/zencore/adapter'
import { getFact, getQuestion } from '../../data/zencore/feed'
import { subjectTabs } from '../../data/zencore/subjects'
import type { SubjectId } from '../../data/zencore/types'
import { getWorldDiscovery } from '../../data/zencore/worldArtifacts'
import { sessionAccuracy, useZenCore } from '../../store/zencoreStore'

function useCountUp(target: number, reduced: boolean) {
  const [value, setValue] = useState(reduced ? target : 0)
  useEffect(() => {
    if (reduced) {
      setValue(target)
      return
    }
    let frame = 0
    const steps = 24
    const id = window.setInterval(() => {
      frame += 1
      setValue(Math.round((target * frame) / steps))
      if (frame >= steps) window.clearInterval(id)
    }, 28)
    return () => window.clearInterval(id)
  }, [target, reduced])
  return value
}

export function SessionResult({
  onContinue,
  onReviewMistakes,
  onExploreWorld,
  onFinish,
}: {
  onContinue: () => void
  onReviewMistakes: () => void
  onExploreWorld: () => void
  onFinish: () => void
}) {
  const session = useZenCore(s => s.session)
  const answers = useZenCore(s => s.answers)
  const settings = useZenCore(s => s.settings)
  const accuracy = sessionAccuracy(session)
  const answered = session.correctIds.length + session.incorrectIds.length
  const minutes = Math.max(
    1,
    Math.round(((session.endedAt ?? Date.now()) - session.startedAt) / 60000),
  )

  const xpAnim = useCountUp(session.xpEarned, settings.reducedMotion)
  const accAnim = useCountUp(accuracy, settings.reducedMotion)
  const comboAnim = useCountUp(session.highestCombo, settings.reducedMotion)

  const subjects = subjectTabs.filter(t => t.id !== 'for-you')
  const answerList = Object.values(answers)

  return (
    <section className="zc-session-result">
      <header className="zc-page-header">
        <p className="zc-kicker">Session complete</p>
        <h1>Nice run</h1>
        <p className="zc-lede">Engagement summary for this Brain Feed session — not a validated cognitive score.</p>
      </header>

      <div className="zc-result-heroes">
        <div><span>XP</span><strong>{xpAnim}</strong></div>
        <div><span>Accuracy</span><strong>{accAnim}%</strong></div>
        <div><span>Best combo</span><strong>×{comboAnim}</strong></div>
      </div>

      <div className="zc-stat-grid">
        <div className="zc-stat"><span>Answered</span><strong>{answered}</strong></div>
        <div className="zc-stat"><span>Correct</span><strong>{session.correctIds.length}</strong></div>
        <div className="zc-stat"><span>Incorrect</span><strong>{session.incorrectIds.length}</strong></div>
        <div className="zc-stat"><span>Time</span><strong>{minutes}m</strong></div>
        <div className="zc-stat"><span>Facts seen</span><strong>{session.viewedFactIds.length}</strong></div>
        <div className="zc-stat"><span>Saved</span><strong>{session.savedFactIds.length}</strong></div>
      </div>

      <section className="zc-panel">
        <h2>Subject breakdown</h2>
        <ul className="zc-mastery-list">
          {subjects.map(tab => {
            const subject = tab.id as Exclude<SubjectId, 'for-you'>
            const ids = session.questionIds.filter(id => getQuestion(id)?.subject === subject)
            const correct = ids.filter(id => session.correctIds.includes(id)).length
            const mastery = mockZenCoreAdapter.estimateMastery(subject, answerList)
            const pct = ids.length ? Math.round((correct / ids.length) * 100) : 0
            return (
              <li key={tab.id}>
                <span>{tab.label}</span>
                <div className="zc-mastery-bar"><i style={{ width: `${pct}%` }} /></div>
                <strong>{ids.length ? `${pct}%` : '—'}</strong>
                <em className="zc-muted">skill {mastery || 0}%</em>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="zc-panel">
        <h2>Newly discovered fun facts</h2>
        {session.viewedFactIds.length ? (
          <ul className="zc-result-list">
            {session.viewedFactIds.map(id => {
              const fact = getFact(id)
              if (!fact) return null
              return <li key={id}>{fact.headline}</li>
            })}
          </ul>
        ) : (
          <p className="zc-muted">No curiosity slides viewed this session.</p>
        )}
      </section>

      <section className="zc-panel">
        <h2>Saved this session</h2>
        {session.savedFactIds.length ? (
          <ul className="zc-result-list">
            {session.savedFactIds.map(id => {
              const fact = getFact(id)
              if (!fact) return null
              return <li key={id}>{fact.headline}</li>
            })}
          </ul>
        ) : (
          <p className="zc-muted">No new bookmarks.</p>
        )}
      </section>

      <section className="zc-panel">
        <h2>Unlocked artifacts</h2>
        <div className="zc-result-artifacts">
          {session.unlockedDiscoveryIds.length ? (
            session.unlockedDiscoveryIds.map(id => {
              const d = getWorldDiscovery(id)
              if (!d) return null
              return (
                <article key={id}>
                  <span style={{ color: d.accent }}>{d.glyph}</span>
                  <strong>{d.name}</strong>
                </article>
              )
            })
          ) : (
            <p className="zc-muted">No new world discoveries this session.</p>
          )}
        </div>
      </section>

      <section className="zc-panel">
        <h2>World progression</h2>
        <p className="zc-muted">
          Practice still maps into Dunia Bila without rewriting world geometry. Open World to inspect
          islands, vessels, and landmarks tied to your verified progress.
        </p>
      </section>

      <div className="zc-result-actions">
        <button type="button" className="zc-btn zc-btn--primary" onClick={onContinue}>
          Continue scrolling
        </button>
        <button type="button" className="zc-btn zc-btn--ghost" onClick={onReviewMistakes}>
          Review mistakes
        </button>
        <button type="button" className="zc-btn zc-btn--ghost" onClick={onExploreWorld}>
          Explore my world
        </button>
        <button type="button" className="zc-btn zc-btn--ghost" onClick={onFinish}>
          Finish session
        </button>
      </div>
    </section>
  )
}
