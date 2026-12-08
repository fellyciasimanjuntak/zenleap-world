import { useMemo } from 'react'
import { settlementPhase } from '../data/rules'
import { useWorld } from '../store/worldStore'

export function Civilization(){
  const level=useWorld(s=>s.gwsLevel), phase=settlementPhase(level)
  const buildings=useMemo(()=>Array.from({length:Math.max(0,phase)},(_,i)=>i),[phase])
  if(!buildings.length)return null
  return <group>
    <mesh position={[0,.18,0]} castShadow><cylinderGeometry args={[.42,.5,.16,10]}/><meshStandardMaterial color="#b78e5a"/></mesh>
    {buildings.map(i=>{
      const a=i*2.15+.35, x=Math.cos(a)*(.3+i*.08), z=Math.sin(a)*(.3+i*.08), h=.22+i*.11
      return <group key={i} position={[x,.28+h/2,z]}>
        <mesh castShadow><boxGeometry args={[.22+i*.035,h,.2+i*.035]}/><meshStandardMaterial color={i<2?'#b76f45':i<3?'#9cabb6':'#c6cbd0'} roughness={.8}/></mesh>
        {i>=2&&<mesh position={[0,h*.28,.105]}><boxGeometry args={[.07,.07,.012]}/><meshStandardMaterial color="#ffd45c" emissive="#a46c1c" emissiveIntensity={.4}/></mesh>}
        {i>=3&&<mesh position={[0,h+.06,0]}><cylinderGeometry args={[.025,.025,.12,6]}/><meshStandardMaterial color="#525867"/></mesh>}
      </group>
    })}
  </group>
}
