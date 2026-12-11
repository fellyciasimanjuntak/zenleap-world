// changed by Cursor: ZenCore profile with stats, saved facts, appearance settings
import { mockZenCoreAdapter } from '../../data/zencore/adapter'
import { artifacts } from '../../data/zencore/feed'
import { subjectTabs } from '../../data/zencore/subjects'
import type { SubjectId } from '../../data/zencore/types'
import { accuracyPercent, useZenCore } from '../../store/zencoreStore'
import { themes, type ThemeId } from '../../theme/tokens'
import { SavedFacts } from './SavedFacts'

export function UserProfile({
  onOpenCollection,
  onEndSession,
}: {
  onOpenCollection?: () => void
  onEndSession?: () => void
}) {
  const stats = useZenCore(s => s.stats)
  const settings = useZenCore(s => s.settings)
  const updateSettings = useZenCore(s => s.updateSettings)
  const savedFactIds = useZenCore(s => s.savedFactIds)
  const unlockedArtifactIds = useZenCore(s => s.unlockedArtifactIds)
  const answers = useZenCore(s => s.answers)
  const toggleSaveFact = useZenCore(s => s.toggleSaveFact)
  const resetProgress = useZenCore(s => s.resetProgress)

  const accuracy = accuracyPercent(stats)
  const answerList = Object.values(answers)

  return (
    <section className="zc-profile-page">
      <header className="zc-page-header">
        <p className="zc-kicker">ZenCore</p>
        <h1>Profile</h1>
        <p className="zc-lede">
          Level {stats.level} · learning stats and collection summary. These are engagement metrics, not
          validated intelligence scores.
        </p>
      </header>

      <div className="zc-stat-grid">
        <div className="zc-stat"><span>XP</span><strong>{stats.xp}</strong></div>
        <div className="zc-stat"><span>Answered</span><strong>{stats.answered}</strong></div>
        <div className="zc-stat"><span>Accuracy</span><strong>{accuracy}%</strong></div>
        <div className="zc-stat"><span>Best streak</span><strong>{stats.bestStreak}</strong></div>
        <div className="zc-stat"><span>Skipped</span><strong>{stats.skipped}</strong></div>
        <div className="zc-stat"><span>Artifacts</span><strong>{unlockedArtifactIds.length}/{artifacts.length}</strong></div>
      </div>

      <section className="zc-panel">
        <h2>Subject mastery (practice accuracy)</h2>
        <p className="zc-muted">Mastery estimates stay separate from XP and engagement rewards.</p>
        <ul className="zc-mastery-list">
          {subjectTabs
            .filter(t => t.id !== 'for-you')
            .map(tab => {
              const subject = tab.id as Exclude<SubjectId, 'for-you'>
              const mastery = mockZenCoreAdapter.estimateMastery(subject, answerList)
              const answered = stats.subjectAnswered[subject] ?? 0
              return (
                <li key={tab.id}>
                  <span>{tab.label}</span>
                  <div className="zc-mastery-bar"><i style={{ width: `${mastery}%` }} /></div>
                  <strong>{answered ? `${mastery}%` : '—'}</strong>
                </li>
              )
            })}
        </ul>
      </section>

      <section className="zc-panel">
        <div className="zc-panel__row">
          <h2>Artifact collection</h2>
          <button type="button" className="zc-btn zc-btn--ghost" onClick={onOpenCollection}>
            Open Collection
          </button>
        </div>
        <p className="zc-muted">{unlockedArtifactIds.length} unlocked knowledge artifacts.</p>
      </section>

      <SavedFacts savedFactIds={savedFactIds} onToggleSave={toggleSaveFact} />

      <section className="zc-panel">
        <h2>Appearance</h2>
        <div className="zc-theme-grid">
          {(Object.keys(themes) as ThemeId[]).map(id => (
            <button
              key={id}
              type="button"
              className={`zc-theme-swatch ${settings.themeId === id ? 'is-active' : ''}`}
              onClick={() => updateSettings({ themeId: id })}
            >
              <span style={{ background: themes[id].primary }} />
              {themes[id].label}
            </button>
          ))}
        </div>
      </section>

      <section className="zc-panel">
        <h2>Accessibility & feedback</h2>
        <label className="zc-toggle">
          <input
            type="checkbox"
            checked={settings.sound}
            onChange={e => updateSettings({ sound: e.target.checked })}
          />
          Sound cues
        </label>
        <label className="zc-toggle">
          <input
            type="checkbox"
            checked={settings.haptics}
            onChange={e => updateSettings({ haptics: e.target.checked })}
          />
          Haptic feedback
        </label>
        <label className="zc-toggle">
          <input
            type="checkbox"
            checked={settings.reducedMotion}
            onChange={e => updateSettings({ reducedMotion: e.target.checked })}
          />
          Reduced motion
        </label>
        <label className="zc-slider-field">
          Curiosity every (min)
          <input
            type="range"
            min={3}
            max={8}
            value={settings.curiosityEveryMin}
            onChange={e =>
              updateSettings({
                curiosityEveryMin: e.target.valueAsNumber,
                curiosityEveryMax: Math.max(e.target.valueAsNumber, settings.curiosityEveryMax),
              })
            }
          />
          <output>{settings.curiosityEveryMin}</output>
        </label>
        <label className="zc-slider-field">
          Curiosity every (max)
          <input
            type="range"
            min={5}
            max={12}
            value={settings.curiosityEveryMax}
            onChange={e =>
              updateSettings({
                curiosityEveryMax: Math.max(e.target.valueAsNumber, settings.curiosityEveryMin),
              })
            }
          />
          <output>{settings.curiosityEveryMax}</output>
        </label>
      </section>

      <div className="zc-profile-actions-row">
        {onEndSession && (
          <button type="button" className="zc-btn zc-btn--primary" onClick={onEndSession}>
            View session result
          </button>
        )}
        <button type="button" className="zc-btn zc-btn--ghost zc-danger" onClick={resetProgress}>
          Reset ZenCore progress
        </button>
      </div>
    </section>
  )
}
