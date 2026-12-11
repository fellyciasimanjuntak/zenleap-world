// changed by Cursor: ZenCore shell with subject themes, session result, notices, floating tools
import { useEffect, useState } from 'react'
import { ThemeProvider } from './theme/ThemeProvider'
import { useZenCore } from './store/zencoreStore'
import { getWorldDiscovery } from './data/zencore/worldArtifacts'
import { BottomNavigation, type AppTab } from './components/zencore/BottomNavigation'
import { BrainFeed } from './components/zencore/BrainFeed'
import { ArtifactCollection } from './components/zencore/ArtifactCollection'
import { UserProfile } from './components/zencore/UserProfile'
import { WorldScreen } from './components/zencore/WorldScreen'
import { SessionResult } from './components/zencore/SessionResult'
import { ArtifactNoticeToast } from './components/zencore/ArtifactNotice'
import { FloatingDevTools } from './components/zencore/FloatingDevTools'
import { useWorld } from './store/worldStore'
import { selectDomain } from './data/objects'
import './style.css'

export default function App() {
  const [tab, setTab] = useState<AppTab>('feed')
  const [inspectDiscoveryId, setInspectDiscoveryId] = useState<string | null>(null)
  const themeId = useZenCore(s => s.settings.themeId)
  const updateSettings = useZenCore(s => s.updateSettings)
  const hydrate = useZenCore(s => s.hydrate)
  const reducedMotion = useZenCore(s => s.settings.reducedMotion)
  const unlockedArtifactIds = useZenCore(s => s.unlockedArtifactIds)
  const savedFactIds = useZenCore(s => s.savedFactIds)
  const activeSubject = useZenCore(s => s.activeSubject)
  const showSessionResult = useZenCore(s => s.showSessionResult)
  const openSessionResult = useZenCore(s => s.openSessionResult)
  const closeSessionResult = useZenCore(s => s.closeSessionResult)
  const notice = useZenCore(s => s.notice)
  const dismissNotice = useZenCore(s => s.dismissNotice)
  const session = useZenCore(s => s.session)
  const setFeedIndex = useZenCore(s => s.setFeedIndex)
  const ensureFeed = useZenCore(s => s.ensureFeed)

  useEffect(() => {
    hydrate()
  }, [hydrate])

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
    if (discovery?.kind === 'landmark') {
      const domain = useWorld.getState().domains.find(d => d.name === discovery.domainName)
      if (domain) useWorld.getState().set({ selected: selectDomain(domain) })
      setTab('world')
    } else {
      setTab('collection')
    }
  }

  return (
    <ThemeProvider
      themeId={themeId}
      subjectId={activeSubject}
      onThemeChange={id => updateSettings({ themeId: id })}
    >
      <main className="zc-app" data-tab={tab} data-subject={activeSubject}>
        <div className="zc-stage">
          {showSessionResult ? (
            <SessionResult
              onContinue={() => {
                closeSessionResult(true)
                setTab('feed')
                const feed = ensureFeed(activeSubject)
                const nextQ = feed.findIndex(
                  item => item.kind === 'question' && !useZenCore.getState().answers[item.questionId],
                )
                if (nextQ >= 0) setFeedIndex(activeSubject, nextQ)
              }}
              onReviewMistakes={reviewMistakes}
              onExploreWorld={() => {
                closeSessionResult(true)
                setTab('world')
              }}
              onFinish={() => {
                closeSessionResult(false)
                setTab('profile')
              }}
            />
          ) : (
            <>
              {tab === 'feed' && <BrainFeed onEndSession={openSessionResult} />}
              {tab === 'world' && <WorldScreen />}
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
        {!showSessionResult && <BottomNavigation active={tab} onChange={setTab} />}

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
              <p className="zc-kicker">Discovery</p>
              <h2>{getWorldDiscovery(inspectDiscoveryId)?.name}</h2>
              <p>{getWorldDiscovery(inspectDiscoveryId)?.description}</p>
              <button type="button" className="zc-btn zc-btn--primary" onClick={() => setInspectDiscoveryId(null)}>
                Close
              </button>
            </div>
          </div>
        )}

        <FloatingDevTools onOpenResult={openSessionResult} onJumpMistake={reviewMistakes} />
      </main>
    </ThemeProvider>
  )
}
