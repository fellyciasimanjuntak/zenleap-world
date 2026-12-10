import { useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { AdaptiveDpr } from '@react-three/drei'
import { PCFSoftShadowMap } from 'three'
import { useWorld } from './store/worldStore'
import { Island } from './components/Islands'
import { Ship } from './components/Fleet'
import { Ocean } from './components/Ocean'
import { Heavens } from './components/Heavens'
import { WorldCamera } from './components/WorldCamera'
import { WorldHUD } from './components/WorldHUD'
import { ProfileOverview } from './components/ProfileOverview'
import { ZencorePractice } from './components/practice/ZencorePractice'
import './style.css'

function Archipelago(){
  const domains=useWorld(s=>s.domains), languages=useWorld(s=>s.languages)
  const math=useWorld(s=>s.math), night=useWorld(s=>s.night)
  return <>
    <hemisphereLight args={['#edf5ff','#b8a993',night?.96:1.75]}/>
    <directionalLight position={[-5,9,5]} intensity={(night?.67:1.62)+math*.007}
      color="#fff0d6" castShadow shadow-mapSize={[2048,2048]} shadow-normalBias={.009}
      shadow-bias={-.00015} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={6.8} shadow-camera-bottom={-6.8}/>
    <directionalLight position={[4,5,-5]} intensity={night?.65:1.02} color="#b6d9ff"/>
    <Ocean/><Heavens/>
    {domains.map(d=><Island key={d.id} d={d}/>)}
    {languages.map(l=><Ship key={l.id} l={l}/>)}
  </>
}
export default function App(){
  const [cameraReset,resetCamera]=useState(0)
  const [full,setFull]=useState(false)
  const [developer,setDeveloper]=useState(false)
  const [practice,setPractice]=useState(()=>typeof window!=='undefined'&&new URLSearchParams(window.location.search).has('practice'))
  const viewport=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    const update=()=>setFull(document.fullscreenElement===viewport.current)
    document.addEventListener('fullscreenchange',update)
    return ()=>document.removeEventListener('fullscreenchange',update)
  },[])
  // changed by Cursor: keep ?practice=1 in sync so local open is obvious
  useEffect(()=>{
    const url=new URL(window.location.href)
    if(practice) url.searchParams.set('practice','1')
    else url.searchParams.delete('practice')
    window.history.replaceState({},'',url)
  },[practice])
  function overview(){useWorld.getState().set({selected:null}); resetCamera(n=>n+1)}
  function toggleFullscreen(){
    if(full || document.fullscreenElement) {
      void document.exitFullscreen()
      setFull(false)
      return
    }
    setFull(true)
    void viewport.current?.requestFullscreen?.().catch(()=>undefined)
  }
  return <main className={full?'is-fullscreen':''}>
    {practice&&<ZencorePractice onClose={()=>setPractice(false)}/>}
    {!practice&&!full&&<ProfileOverview onFullscreen={toggleFullscreen} onDeveloper={()=>setDeveloper(true)} onPractice={()=>setPractice(true)}><div className="world-viewport" ref={viewport}>
      <Canvas shadows={{type:PCFSoftShadowMap}} dpr={[1,1.65]}
        gl={{antialias:true,alpha:false}} camera={{position:[2,8,14],fov:40,near:.07,far:160}}>
        <color attach="background" args={['#0d192c']}/>
        <Archipelago/><WorldCamera reset={cameraReset}/><AdaptiveDpr/>
      </Canvas>
      <WorldHUD overview={overview} onFullscreen={toggleFullscreen} developerOpen={developer} onDeveloperChange={setDeveloper}/>
    </div></ProfileOverview>}
    {!practice&&full&&<div className="world-viewport" ref={viewport}>
      <Canvas shadows={{type:PCFSoftShadowMap}} dpr={[1,1.65]} gl={{antialias:true,alpha:false}} camera={{position:[2,8,14],fov:40,near:.07,far:160}}>
        <color attach="background" args={['#0d192c']}/><Archipelago/><WorldCamera reset={cameraReset}/><AdaptiveDpr/>
      </Canvas><WorldHUD overview={overview} onFullscreen={toggleFullscreen} developerOpen={developer} onDeveloperChange={setDeveloper}/>
    </div>}
  </main>
}
