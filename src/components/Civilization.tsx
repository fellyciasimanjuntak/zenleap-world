import { useMemo } from 'react'
import { gwsPhaseFromXp, settlementPhaseNames, settlementShape } from '../data/rules'
import { useWorld } from '../store/worldStore'

export function Civilization({islandLevel}:{islandLevel:number}){
  const xp=useWorld(s=>s.gwsXp), phase=gwsPhaseFromXp(xp), shape=settlementShape(islandLevel)
  const buildings=useMemo(()=>Array.from({length:[0,1,3,6,10][phase]},(_,i)=>i),[phase])
  if(!buildings.length)return null
  const name=settlementPhaseNames[phase]
  return <group>
    <mesh position={[0,.18,0]} castShadow><cylinderGeometry args={[.42,.5,.16,10]}/><meshStandardMaterial color="#b78e5a"/></mesh>
    {buildings.map(i=>{
      const a=i*2.15+.35, x=Math.cos(a)*(.3+i*.08), z=Math.sin(a)*(.3+i*.08), h=.22+i*.11
      const height=h*(1+shape*.08)
      return <group key={i} position={[x,.28+height/2,z]}>
        <mesh castShadow><boxGeometry args={[.22+shape*.025+i*.012,height,.2+shape*.025+i*.012]}/><meshStandardMaterial color={shape<2?'#b76f45':shape<4?'#9cabb6':'#c6cbd0'} roughness={.8}/></mesh>
        {i>=2&&<mesh position={[0,h*.28,.105]}><boxGeometry args={[.07,.07,.012]}/><meshStandardMaterial color="#ffd45c" emissive="#a46c1c" emissiveIntensity={.4}/></mesh>}
        {i>=3&&<mesh position={[0,height+.06,0]}><cylinderGeometry args={[.025,.025,.12,6]}/><meshStandardMaterial color="#525867"/></mesh>}
      </group>
    })}
    <group userData={{label:name}} />
  </group>
}
