// changed by Cursor: World tab reusing original renderer with portrait-friendly framing
import { useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { AdaptiveDpr } from '@react-three/drei'
import { PCFSoftShadowMap } from 'three'
import { useZenCore } from '../../store/zencoreStore'
import { useWorld } from '../../store/worldStore'
import { Island } from '../Islands'
import { Ship } from '../Fleet'
import { Ocean } from '../Ocean'
import { Heavens } from '../Heavens'
import { WorldCamera } from '../WorldCamera'
import { WorldHUD } from '../WorldHUD'
import { MobileWorldHUD } from './MobileWorldHUD'

function Archipelago() {
  const lightMode = useZenCore(s => s.settings.lightMode)
  const domains = useWorld(s => s.domains)
  const languages = useWorld(s => s.languages)
  const math = useWorld(s => s.math)
  const night = useWorld(s => s.night)
  return (
    <>
      <hemisphereLight args={['#edf5ff', '#b8a993', night ? 0.96 : 1.75]} />
      <directionalLight
        position={[-5, 9, 5]}
        intensity={(night ? 0.67 : 1.62) + math * 0.007}
        color="#fff0d6"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-normalBias={0.009}
        shadow-bias={-0.00015}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={6.8}
        shadow-camera-bottom={-6.8}
      />
      <directionalLight position={[4, 5, -5]} intensity={night ? 0.65 : 1.02} color="#b6d9ff" />
      <Ocean />
      <Heavens daylight={lightMode && !night} />
      {domains.map(d => (
        <Island key={d.id} d={d} />
      ))}
      {languages.map(l => (
        <Ship key={l.id} l={l} />
      ))}
    </>
  )
}

export function WorldScreen() {
  const [cameraReset, resetCamera] = useState(0)
  const [full, setFull] = useState(false)
  const [developer, setDeveloper] = useState(false)
  const [portrait, setPortrait] = useState(
    typeof window !== 'undefined' ? window.innerHeight > window.innerWidth : true,
  )
  const viewport = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const updateFs = () => setFull(document.fullscreenElement === viewport.current)
    const updatePortrait = () => setPortrait(window.innerHeight >= window.innerWidth)
    document.addEventListener('fullscreenchange', updateFs)
    window.addEventListener('resize', updatePortrait)
    return () => {
      document.removeEventListener('fullscreenchange', updateFs)
      window.removeEventListener('resize', updatePortrait)
    }
  }, [])

  function overview() {
    useWorld.getState().set({ selected: null })
    resetCamera(n => n + 1)
  }

  function toggleFullscreen() {
    if (full || document.fullscreenElement) {
      void document.exitFullscreen()
      setFull(false)
      return
    }
    setFull(true)
    void viewport.current?.requestFullscreen?.().catch(() => undefined)
  }

  // Portrait mobile framing: slightly wider FOV; WorldCamera already aspect-fits distance.
  const fov = portrait ? 48 : 40

  return (
    <div className={`zc-world-screen ${full ? 'is-fullscreen' : ''}`} ref={viewport}>
      <Canvas
        shadows={{ type: PCFSoftShadowMap }}
        dpr={[1, 1.65]}
        gl={{ antialias: true, alpha: false }}
        camera={{ position: [2, 8, 14], fov, near: 0.07, far: 160 }}
      >
        <Archipelago />
        <WorldCamera reset={cameraReset} />
        <AdaptiveDpr />
      </Canvas>
      <MobileWorldHUD
        onOverview={overview}
        onFullscreen={toggleFullscreen}
        onOpenDeveloper={() => setDeveloper(true)}
      />
      <div className="zc-world-legacy-hud">
        <WorldHUD
          overview={overview}
          onFullscreen={toggleFullscreen}
          developerOpen={developer}
          onDeveloperChange={setDeveloper}
        />
      </div>
    </div>
  )
}
