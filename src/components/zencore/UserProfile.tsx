// changed by Cursor: ZenCore profile with stats, saved facts, appearance settings
import { mockZenCoreAdapter } from '../../data/zencore/adapter'
import { artifacts } from '../../data/zencore/feed'
import { subjectTabs } from '../../data/zencore/subjects'
import type { SubjectId } from '../../data/zencore/types'
import { accuracyPercent, useZenCore } from '../../store/zencoreStore'
import { getTheme, themes, type ThemeId } from '../../theme/tokens'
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
        <h1>Profil</h1>
        <span>Level {stats.level}</span>
      </header>

      <div className="zc-stat-grid">
        <div className="zc-stat"><span>XP</span><strong>{stats.xp}</strong></div>
        <div className="zc-stat"><span>Dijawab</span><strong>{stats.answered}</strong></div>
        <div className="zc-stat"><span>Akurasi</span><strong>{accuracy}%</strong></div>
        <div className="zc-stat"><span>Kombo terbaik</span><strong>{stats.bestStreak}</strong></div>
        <div className="zc-stat"><span>Dilewati</span><strong>{stats.skipped}</strong></div>
        <div className="zc-stat"><span>Artefak</span><strong>{unlockedArtifactIds.length}/{artifacts.length}</strong></div>
      </div>

      <div className="zc-columns">
        <div className="zc-stack">
          <section className="zc-panel">
            <h2>Akurasi per pelajaran</h2>
            <p className="zc-muted">Berdasarkan jawaban latihan, terpisah dari XP.</p>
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
              <h2>Koleksi artefak</h2>
              <button type="button" className="zc-btn zc-btn--ghost" onClick={onOpenCollection}>
                Lihat koleksi
              </button>
            </div>
            <p className="zc-muted">{unlockedArtifactIds.length} artefak terbuka.</p>
          </section>

          <SavedFacts savedFactIds={savedFactIds} onToggleSave={toggleSaveFact} />

        </div>
        <div className="zc-stack">
          <section className="zc-panel">
            <h2>Tampilan</h2>
            <label className="zc-toggle">
              <input
                type="checkbox"
                checked={settings.lightMode}
                onChange={e => updateSettings({ lightMode: e.target.checked })}
              />
              Mode terang
            </label>
            <div className="zc-theme-grid">
              {(Object.keys(themes) as ThemeId[]).map(id => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={settings.themeId === id}
                  className={`zc-theme-swatch ${settings.themeId === id ? 'is-active' : ''}`}
                  onClick={() => updateSettings({ themeId: id })}
                >
                  <span style={{ background: getTheme(id, settings.lightMode).primary }} />
                  {themes[id].label}
                </button>
              ))}
            </div>
          </section>

          <section className="zc-panel">
            <h2>Preferensi latihan</h2>
            <label className="zc-toggle">
              <input
                type="checkbox"
                checked={settings.sound}
                onChange={e => updateSettings({ sound: e.target.checked })}
              />
              Efek suara
            </label>
            <label className="zc-toggle">
              <input
                type="checkbox"
                checked={settings.haptics}
                onChange={e => updateSettings({ haptics: e.target.checked })}
              />
              Getaran
            </label>
            <label className="zc-toggle">
              <input
                type="checkbox"
                checked={settings.reducedMotion}
                onChange={e => updateSettings({ reducedMotion: e.target.checked })}
              />
              Kurangi animasi
            </label>
            <label className="zc-slider-field">
              Jeda fakta mulai soal ke-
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
              Jeda paling lambat soal ke-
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
                Lihat hasil sesi
              </button>
            )}
            <button type="button" className="zc-btn zc-btn--ghost zc-danger" onClick={() => {
              if (window.confirm('Hapus semua progres belajar ZenMax? Tindakan ini tidak bisa dibatalkan.')) resetProgress()
            }}>
              Hapus progres ZenMax
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
