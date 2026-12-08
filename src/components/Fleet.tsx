import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html, useCursor } from '@react-three/drei'
import * as T from 'three'
import { type Language } from '../data/world'
import { shipNames, shipTier } from '../data/rules'
import { useWorld } from '../store/worldStore'
import { designs, vesselGeometry } from './fleet/boatGeometry'
import { Ensign } from './fleet/Ensign'

// The five local circuits occupy separate channels. Their starting headings
// show the full beam or a three-quarter view as the atlas opens.
const phases:Record<string,number>={en:.04,de:2.90,ja:.15,zh:2.85,es:.18}

function wakeGeometry(length:number,beam:number){
  const positions:number[]=[], colors:number[]=[], indices:number[]=[]
  for(const side of [-1,1]){
    const first=positions.length/3
    for(let j=0;j<=24;j++){
      const t=j/24, x=length*(-.20-.73*t)
      const z=side*beam*(.43+.52*t+.09*t*t)
      for (const edge of [-1,1]){
        positions.push(x,.009,z+edge*.014*(1-.6*t))
        colors.push(.69,.88,.91,Math.sin(Math.PI*(.06+.94*t))*.57*(1-.55*t))
      }
      const i=first+j*2
      if(j)indices.push(i-2,i-1,i,i-1,i+1,i)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,4))
  g.setIndex(indices); return g
}

export function Ship({l}:{l:Language}){
  const hull=useRef<T.Group>(null), craft=useRef<T.Group>(null)
  const [hover,setHover]=useState(false)
  const labels=useWorld(s=>s.labels)
  const title=l.name+' voyage'
  const tier=shipTier(l)
  const visualStage=[1,2,4,5,6,8][tier-1]
  const body=useMemo(()=>vesselGeometry(visualStage),[visualStage])
  const design={...designs[visualStage-1],name:shipNames[tier-1]}
  const wake=useMemo(()=>wakeGeometry(design.length,design.beam),[design])
  const clock=useRef(0)
  useEffect(()=>()=>body.dispose(),[body])
  useEffect(()=>()=>wake.dispose(),[wake])
  useCursor(hover)
  useFrame((_,delta)=>{
    if(!hull.current || !craft.current) return
    const world=useWorld.getState()
    if(!world.paused && world.selected?.title!==title)clock.current+=Math.min(.08,delta)
    const t=clock.current, theta=(phases[l.id]??0)+t*.036
    const reach=.17+.021*tier
    // Reserve enough clear water for the whole hull on the inside turn.
    const x=l.position[0]+reach*Math.sin(theta)
    const z=l.position[2]+.42*reach*Math.cos(theta)
    hull.current.position.set(x,0,z)
    hull.current.rotation.y=Math.atan2(.42*Math.sin(theta),Math.cos(theta))
    craft.current.position.y=.006*Math.sin(1.5*t+l.position[0])
    craft.current.rotation.set(.023*Math.sin(1.3*t+theta),0,.014*Math.cos(t+theta))
  })
  return <group name={'vessel-'+l.id} ref={hull} position={[l.position[0],0,l.position[2]]}>
    <mesh geometry={wake} raycast={()=>{}}><meshBasicMaterial vertexColors transparent depthWrite={false} side={T.DoubleSide}/></mesh>
    <group ref={craft} onPointerOver={e=>{e.stopPropagation();setHover(true)}} onPointerOut={()=>setHover(false)}
      onClick={e=>{
        e.stopPropagation()
        if(e.delta>4 || !hull.current)return
        const p=hull.current.position
        useWorld.getState().set({selected:{
          title,subtitle:l.proficiency+' · '+design.name,stage:tier-1,
          description:'A wooden sailing vessel for '+l.name+'. '+Math.round(l.progress*100)+'% progress through the current proficiency.',
          discoveries:design.details, target:[p.x,design.depth+.16,p.z],
        }})
      }}>
      <mesh geometry={body} castShadow receiveShadow>
        <meshStandardMaterial vertexColors side={T.DoubleSide} roughness={.82} emissive="#e8c483" emissiveIntensity={hover?.10:0}/>
      </mesh>
      <Ensign code={l.flag} stage={visualStage}/>
      {labels&&<Html center position={[0,design.depth+(design.spars.at(-1)?.height??.45)+.14,0]} style={{pointerEvents:'none'}}><span className="tag">{l.name}</span></Html>}
    </group>
  </group>
}
