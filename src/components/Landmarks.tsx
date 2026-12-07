import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Mesh } from 'three'
import type { Domain } from '../data/world'
import { useWorld } from '../store/worldStore'
import { history, society, type Unlock } from './landmarks/civilizations'
import { ecology, earth } from './landmarks/naturalSystems'
import { humanLife, matter, millLocation, millRotor } from './landmarks/sciences'
import { Miniature } from './landmarks/miniature'

const plans: Record<string, Unlock[]> = {
  'matter-energy': matter, 'the-earth': earth, 'life-on-earth': ecology,
  'human-life': humanLife, 'human-history': history, 'human-society': society,
}
export const landmarkStages: Record<string,string[]> = Object.fromEntries(
  Object.entries(plans).map(([id,unlocks])=>[id,unlocks.map(u=>u.name)])
)

function Model({build,rotor=false}:{build:Unlock['build'];rotor?:boolean}) {
  const mesh=useRef<Mesh>(null)
  const geometry=useMemo(()=>{
    const model=new Miniature()
    build(model)
    return model.geometry()
  },[build])
  useEffect(()=>()=>geometry.dispose(),[geometry])
  useFrame((_,dt)=>{
    if(!mesh.current) return
    const scale=mesh.current.scale
    if(scale.y<1) scale.y=Math.min(1,scale.y+Math.min(.1,dt)*2.8)
    if(rotor&&!useWorld.getState().paused) mesh.current.rotation.z-=Math.min(.1,dt)*.65
  })
  return <mesh ref={mesh} geometry={geometry} scale={[1,.04,1]} position={rotor?millLocation:undefined}
    castShadow receiveShadow><meshStandardMaterial vertexColors roughness={.81}/></mesh>
}
export function Landmarks({domain,stage}:{domain:Domain;stage:number}){
  return <>{plans[domain.id].slice(0,stage+1).map(unlock=><Model key={unlock.name} build={unlock.build}/>)}
    {domain.id==='matter-energy'&&stage>=3&&<Model build={millRotor} rotor/>}
  </>
}
