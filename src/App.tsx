import { navigate, startNavigation, useRoute } from './navigation'
import { WORLD_ENABLED } from './features'
import { useEffect, useState } from 'react'
import { ThemeProvider } from './theme/ThemeProvider'
import { useZenCore } from './store/zencoreStore'
import { getWorldDiscovery } from './data/zencore/worldArtifacts'
import { AppHeader, BottomNavigation, type AppTab } from './components/zencore/BottomNavigation'
import { BrainFeed } from './components/zencore/BrainFeed'
import { ArtifactCollection } from './components/zencore/ArtifactCollection'
import { UserProfile } from './components/zencore/UserProfile'
import { WorldScreen } from './components/zencore/WorldScreen'
import { ArtifactUnlock } from './components/zencore/ArtifactUnlock'
import { SessionResult } from './components/zencore/SessionResult'
import { ArtifactNoticeToast } from './components/zencore/ArtifactNotice'
import { useWorld } from './store/worldStore'
import { selectDomain } from './data/objects'
import './style.css'

export default function App() {
  const tab = useRoute(s => s.tab)
  const setTab = (next: AppTab) => navigate({ tab: next })
  const [inspectDiscoveryId, setInspectDiscoveryId] = useState<string | null>(null)
  const lightMode = useZenCore(s => s.settings.lightMode)
  const themeId = useZenCore(s => s.settings.themeId)
  const updateSettings = useZenCore(s => s.updateSettings)
  const reducedMotion = useZenCore(s => s.settings.reducedMotion)
  const unlockedArtifactIds = useZenCore(s => s.unlockedArtifactIds)
  const savedFactIds = useZenCore(s => s.savedFactIds)
  const activeSubject = useZenCore(s => s.activeSubject)
  const rewardId = useZenCore(s => s.rewardQueue[0])
  const advanceReward = useZenCore(s => s.advanceReward)
  const checkpoint = useZenCore(s => s.checkpoint)
  const showSessionResult = useZenCore(s => s.showSessionResult)
  const focused = Boolean(rewardId || showSessionResult)
  const openSessionResult = useZenCore(s => s.openSessionResult)
  const closeSessionResult = useZenCore(s => s.closeSessionResult)
  const notice = useZenCore(s => s.notice)
  const dismissNotice = useZenCore(s => s.dismissNotice)
  const session = useZenCore(s => s.session)
  const setFeedIndex = useZenCore(s => s.setFeedIndex)
  const ensureFeed = useZenCore(s => s.ensureFeed)

  useEffect(startNavigation, [])

  useEffect(() => {
    document.documentElement.dataset.reducedMotion = reducedMotion ? 'true' : 'false'
  }, [reducedMotion])

  function reviewMistakes() {
    closeSessionResult(true)
    setTab('feed')
    const feed = ensureFeed(activeSubject)
    const mistakeQ = session.incorrectIds[0]
    if (!mistakeQ) return
    const idx = feed.findIndex(item => item.kind === 'question' && item.questionId === mistakeQ)
    if (idx >= 0) setFeedIndex(activeSubject, idx)
  }

  function inspectDiscovery(id: string) {
    dismissNotice()
    setInspectDiscoveryId(id)
    const discovery = getWorldDiscovery(id)
    if (WORLD_ENABLED && discovery?.kind === 'landmark') {
      const domain = useWorld.getState().domains.find(d => d.name === discovery.domainName)
      if (domain) useWorld.getState().set({ selected: selectDomain(domain) })
      setTab('world')
    } else {
      setTab('collection')
    }
  }

  return (
    <ThemeProvider
      lightMode={lightMode}
      themeId={themeId}
      subjectId={activeSubject}
      onThemeChange={id => updateSettings({ themeId: id })}
    >
      <main className="zc-app" data-tab={tab} data-subject={activeSubject}>
        <AppHeader onChange={setTab} focused={focused} />
        <div className="zc-stage">
          {showSessionResult ? (
            <SessionResult
              onContinue={() => {
                closeSessionResult(true)
                setTab('feed')
                if (checkpoint) {
                  if (checkpoint.nextIndex >= 0) setFeedIndex(activeSubject, checkpoint.nextIndex)
                  else if (useZenCore.getState().activeLessonId) navigate({ mode: undefined }, true)
                  return
                }
                const feed = ensureFeed(activeSubject)
                const nextQ = feed.findIndex(
                  item => item.kind === 'question' && !useZenCore.getState().answers[item.questionId],
                )
                if (nextQ >= 0) setFeedIndex(activeSubject, nextQ)
              }}
              onReviewMistakes={reviewMistakes}
              onExploreWorld={WORLD_ENABLED ? () => {
                closeSessionResult(true)
                setTab('world')
              } : undefined}
              onFinish={() => {
                closeSessionResult(false)
                setTab('profile')
              }}
            />
          ) : rewardId ? (
            <div className="zc-feed-item">
              <ArtifactUnlock key={rewardId} id={rewardId} onDismiss={advanceReward} />
            </div>
          ) : (
            <>
              {tab === 'feed' && <BrainFeed />}
              {WORLD_ENABLED && tab === 'world' && <WorldScreen />}
              {tab === 'collection' && (
                <ArtifactCollection unlockedIds={unlockedArtifactIds} savedFactIds={savedFactIds} />
              )}
              {tab === 'profile' && (
                <UserProfile
                  onOpenCollection={() => setTab('collection')}
                  onEndSession={openSessionResult}
                />
              )}
            </>
          )}
        </div>
        {!focused && <BottomNavigation active={tab} onChange={setTab} />}

        {notice && (
          <ArtifactNoticeToast
            notice={notice}
            onDismiss={dismissNotice}
            onInspect={inspectDiscovery}
          />
        )}

        {inspectDiscoveryId && (
          <div className="zc-inspect-modal" role="dialog" aria-label="Discovery">
            <div>
              <p className="zc-kicker">Penemuan</p>
              <h2>{getWorldDiscovery(inspectDiscoveryId)?.name}</h2>
              <p>{getWorldDiscovery(inspectDiscoveryId)?.description}</p>
              <button type="button" className="zc-btn zc-btn--primary" onClick={() => setInspectDiscoveryId(null)}>
                Tutup
              </button>
            </div>
          </div>
        )}
      </main>
    </ThemeProvider>
  )
}
