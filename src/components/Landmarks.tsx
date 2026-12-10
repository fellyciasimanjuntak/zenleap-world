import { useEffect, useMemo, useRef } from 'react'
import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { Mesh } from 'three'
import type { Domain } from '../data/world'
import { useWorld } from '../store/worldStore'
import { history, society, type Unlock } from './landmarks/civilizations'
import { ecology, earth } from './landmarks/naturalSystems'
import { humanLife, matter, millLocation, millRotor } from './landmarks/sciences'
import { LANDMARK_SCALE, UNITS_PER_METRE } from './landmarks/buildingScale'
import { Miniature } from './landmarks/miniature'

const plans: Record<string, Unlock[]> = {
  'matter-energy': matter, 'the-earth': earth, 'life-on-earth': ecology,
  'human-life': humanLife, 'human-history': history, 'human-society': society,
}
export const landmarkStages: Record<string,string[]> = Object.fromEntries(
  Object.entries(plans).map(([id,unlocks])=>[id,unlocks.map(u=>u.name)])
)

// Heights are measured from the terrace to the highest rendered point, including the roof.
const heights = new Map<Unlock, number>()
export function landmarkHeightMetres(domainId: string, stage: number) {
  const plan = plans[domainId]
  const unlock = plan[Math.min(stage, plan.length - 1)]
  const cached = heights.get(unlock)
  if (cached !== undefined) return cached
  const model = new Miniature()
  unlock.build(model)
  const geometry = model.geometry()
  geometry.computeBoundingBox()
  const metres = geometry.boundingBox!.max.y * LANDMARK_SCALE / UNITS_PER_METRE
  geometry.dispose()
  heights.set(unlock, metres)
  return metres
}

function Model({build,rotor=false,label}:{build:Unlock['build'];rotor?:boolean;label?:string}) {
  const mesh=useRef<Mesh>(null)
  const geometry=useMemo(()=>{
    const model=new Miniature()
    build(model)
    const result = model.geometry()
    result.computeBoundingBox()
    return result
  },[build])
  useEffect(()=>()=>geometry.dispose(),[geometry])
  useFrame((_,dt)=>{
    if(!mesh.current) return
    const scale=mesh.current.scale
    if(scale.y<1) scale.y=Math.min(1,scale.y+Math.min(.1,dt)*2.8)
    if(rotor&&!useWorld.getState().paused) mesh.current.rotation.z-=Math.min(.1,dt)*.65
  })
  const bounds = geometry.boundingBox!
  return <><mesh ref={mesh} geometry={geometry} scale={[1,.04,1]} position={rotor?millLocation:undefined}
    castShadow receiveShadow><meshStandardMaterial vertexColors roughness={.81}/></mesh>
    {label && <Html center zIndexRange={[2, 0]} style={{pointerEvents:'none'}}
      position={[(bounds.min.x + bounds.max.x) / 2, bounds.max.y + .035, (bounds.min.z + bounds.max.z) / 2]}>
      <span className="landmark-caption">{label}</span>
    </Html>}
  </>
}
export function Landmarks({domain,stage}:{domain:Domain;stage:number}){
  const focused = useWorld(s => s.selected?.title === domain.name)
  const unlocked = plans[domain.id].slice(0, stage + 1)
  return <>{unlocked.map((unlock, i) => <Model key={unlock.name} build={unlock.build}
    label={focused && i === unlocked.length - 1 ? unlock.name : undefined}/>)}
    {domain.id==='matter-energy'&&stage>=3&&<Model build={millRotor} rotor/>}
  </>
}
