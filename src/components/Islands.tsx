import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Html, useCursor } from '@react-three/drei'
import {
  BufferGeometry, Color, DodecahedronGeometry, DoubleSide, Euler, Float32BufferAttribute, FrontSide,
  IcosahedronGeometry, InstancedMesh, Matrix4, Quaternion, Vector3, CylinderGeometry,
  DataTexture, RepeatWrapping, LinearFilter, LinearMipmapLinearFilter
} from 'three'
import { stageFor, type Domain } from '../data/world'
import { useWorld } from '../store/worldStore'
import { brookPath, buildCoast, randomSource, stripGeometry, terrainGeometry, type Coast } from './islandTerrain'
import { Landmarks, landmarkStages } from './Landmarks'
import { Civilization } from './Civilization'
import { gwsPhaseFromXp, settlementShape } from '../data/rules'
import { buildSettlementLayout, LANDMARK_DISTRICT, type SettlementPlot } from './settlementLayout'

type Vec = [number,number,number]
type Sample = {p:Vec; s:Vec; r:Vec; color:string}
type Scatter = Record<'rocks'|'trunks'|'leaves'|'fronds'|'grass'|'pebbles'|'blooms',Sample[]>
type TreeStyle = 'scrub'|'oak'|'mangrove'|'cypress'|'orchard'|'olive'
type Biome = {
  grass: string[]; shrub: string[]; rocks: string[]; pebbles: string[]
  grassCount: number; treeCount: number; woodlandBonus: number
  treeStyle: TreeStyle; trunk: string; ferns: number; reeds: number; blooms: number
  bloomColors: string[]; skipCenter?: boolean; avoidBrook?: boolean
}
const tau=Math.PI*2
const homesByPhase = [0, 1, 3, 6, 10] as const
function soilGrain(){
  const size=256, data=new Uint8Array(size*size*4), random=randomSource(63794)
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const u=x/size*tau,v=y/size*tau
    const value=220+8*Math.sin(3*u+Math.sin(4*v))+6*Math.sin(7*v+Math.cos(3*u))+
      5*Math.sin(13*u+9*v)+(random()-.5)*26
    const i=(y*size+x)*4
    data[i]=data[i+1]=data[i+2]=value;data[i+3]=255
  }
  const map=new DataTexture(data,size,size)
  map.wrapS=map.wrapT=RepeatWrapping
  map.generateMipmaps=true;map.minFilter=LinearMipmapLinearFilter;map.magFilter=LinearFilter;map.needsUpdate=true
  return map
}
const soil=soilGrain()
const pick=(values:string[], random:()=>number)=>values[Math.floor(random()*values.length)]
const biomes: Record<string, Biome> = {
  'matter-energy': {
    grass:['#9a8d5a','#b09a62','#8a7b4e','#a89458'], shrub:['#6a6848','#7a7250','#8c7a45','#5c6048'],
    rocks:['#8a7468','#9a8070','#6e6a68','#b08a68'], pebbles:['#c4b090','#a89880','#8a8078'],
    grassCount:70, treeCount:2, woodlandBonus:0, treeStyle:'scrub', trunk:'#6a5848',
    ferns:0, reeds:0, blooms:18, bloomColors:['#74c8ce','#b9e5df','#dca65e','#74b9aa'],
  },
  'the-earth': {
    grass:['#6f8f58','#8fa86a','#7a965c','#9ab070'], shrub:['#4f7350','#628458','#73965e','#557848'],
    rocks:['#809190','#9a8878','#6e7878','#b09a80'], pebbles:['#d2c4a4','#c0b090','#8a9a90'],
    grassCount:210, treeCount:5, woodlandBonus:0, treeStyle:'oak', trunk:'#6e5640',
    ferns:10, reeds:28, blooms:8, bloomColors:['#c66949','#e7af58','#74b9aa'],
    avoidBrook:true,
  },
  'life-on-earth': {
    grass:['#4f7a48','#6a9458','#55885a','#7aa060'], shrub:['#3a6848','#4e7c50','#5f8c58','#356850'],
    rocks:['#6a8070','#819552','#598172','#8a9078'], pebbles:['#b8c4a0','#90a888','#c5b797'],
    grassCount:160, treeCount:0, woodlandBonus:10, treeStyle:'mangrove', trunk:'#4a4030',
    ferns:40, reeds:22, blooms:14, bloomColors:['#65a279','#e68b7f','#e7af58','#9bc26b'],
  },
  'human-life': {
    grass:['#7a9458','#9aac68','#88a060','#6e8c55'], shrub:['#5a7848','#6e8c58','#82a060','#4e7040'],
    rocks:['#9a9080','#aea99d','#8a8b80'], pebbles:['#d8d0b8','#c5b797','#b0a890'],
    grassCount:140, treeCount:4, woodlandBonus:0, treeStyle:'orchard', trunk:'#7a5a38',
    ferns:0, reeds:0, blooms:36, bloomColors:['#e68b7f','#e7af58','#f2dfbf','#74b9aa','#c66949'],
  },
  'human-history': {
    grass:['#9a9458','#b0a868','#8a8450','#a89860'], shrub:['#5a6840','#6e7850','#4a5838','#7a8058'],
    rocks:['#a98166','#b08b68','#8a7460','#cbab81'], pebbles:['#c8b898','#aea090','#908070'],
    grassCount:120, treeCount:6, woodlandBonus:0, treeStyle:'olive', trunk:'#5a4838',
    ferns:0, reeds:0, blooms:10, bloomColors:['#c66949','#dca65e','#8d6846'],
  },
  'human-society': {
    grass:['#6e8c58','#88a068','#7a945c','#9ab070'], shrub:['#3b8984','#4e7860','#5a8a68','#356858'],
    rocks:['#9b9283','#aea99d','#8a8b80'], pebbles:['#e8d9af','#c8b598','#ae987a'],
    grassCount:150, treeCount:5, woodlandBonus:0, treeStyle:'cypress', trunk:'#4a4034',
    ferns:0, reeds:0, blooms:22, bloomColors:['#3b8984','#74b9aa','#e7af58','#f7dca4'],
  },
}

function scenery(coast:Coast, hasWoodland:boolean, occupied: SettlementPlot[]) {
  const out:Scatter={rocks:[],trunks:[],leaves:[],fronds:[],grass:[],pebbles:[],blooms:[]}
  const rnd=randomSource(coast.seed), {id,point,height}=coast
  const biome=biomes[id] ?? biomes['human-society']
  const brook = biome.avoidBrook ? brookPath() : []
  function add(key:keyof Scatter,p:Vec,s:Vec,color:string,r:Vec=[0,0,0]) {
    out[key].push({p,s,r,color})
  }
  function hasSpace(x: number, z: number, radius: number) {
    return occupied.every(plot => Math.hypot(plot.x - x, plot.z - z) > plot.radius + radius + .012)
  }
  function clearOfBrook(x: number, z: number, radius: number) {
    return brook.every(([bx, bz]) => Math.hypot(x - bx, z - bz) > radius + .07)
  }
  // Patchy intertidal rock shelves alternate with open sand on the other shore.
  for(let cluster=0;cluster<6;cluster++){
    const angle=coast.palette.cliff+(rnd()-.5)*3.5
    for(let i=0;i<5;i++){
      const [x,z]=point(angle+(rnd()-.5)*.28,.92+rnd()*.14)
      const size=(i===0?.14:.045)+rnd()*.042
      add('rocks',[x,Math.max(-size*.6,height(x,z)-size*.22),z],[size*1.3,size*.63,size],pick(biome.rocks,rnd),[rnd()*.45,rnd()*tau,rnd()*.46])
    }
  }
  for(let i=0;i<60;i++){
    const [x,z]=point(rnd()*tau,.89+rnd()*.12), v=.009+rnd()*.018
    add('pebbles',[x,height(x,z)+v*.1,z],[v*1.7,v*.58,v],pick(biome.pebbles,rnd),[0,rnd()*tau,0])
  }
  for(let i=0;i<biome.grassCount;i++){
    const [x,z]=point(rnd()*tau,.59+rnd()*.36)
    if(Math.abs(x)<1.05 && Math.abs(z)<.58) continue
    const y=height(x,z)
    if(y<.055) continue
    if(!clearOfBrook(x,z,.04)) continue
    const v=.024+rnd()*.032
    add('grass',[x,y-.005,z],[v,v*(1+rnd()),v],pick(biome.grass,rnd),[0,rnd()*tau,0])
  }
  const treeCount=biome.treeCount+(hasWoodland?biome.woodlandBonus:0)
  let placed=0
  for(let attempt=0;attempt<180 && placed<treeCount;attempt++){
    const [x,z]=point(rnd()*tau,.66+rnd()*.18)
    if(Math.abs(x)<1.04 && Math.abs(z)<.63) continue
    if(id==='life-on-earth' && z>.36) continue
    if(!clearOfBrook(x,z,.12)) continue
    const y=height(x,z)
    if(y<.135) continue
    const size=.68+rnd()*.52
    const style=biome.treeStyle
    const h=size*(style==='mangrove'?.26:style==='cypress'?.34:style==='scrub'?.14:.20)
    const crown=h*(style==='cypress'?.28:style==='scrub'?.85:.60)
    const addTreePart = hasSpace(x, z, 1.85 * Math.max(crown,.08)) ? add : () => {}
    if(style==='cypress'){
      addTreePart('trunks',[x,y+h*.52,z],[.016*size,h*1.08,.016*size],biome.trunk,[.02,rnd()*tau,.02])
      for(let j=0;j<4;j++){
        const t=j/3, cy=y+h*.35+t*h*.7, r=crown*(1.1-t*.7)
        addTreePart('leaves',[x,cy,z],[r*.55,r*1.15,r*.55],pick(biome.shrub,rnd),[0,rnd()*tau,0])
      }
    } else if(style==='scrub'){
      addTreePart('trunks',[x,y+h*.4,z],[.028*size,h*.7,.03*size],biome.trunk,[.08,rnd()*tau,.05])
      for(let j=0;j<4;j++){
        const a=j/4*tau+rnd(), spread=.35*crown
        addTreePart('leaves',[x+Math.cos(a)*spread,y+h*.7,z+Math.sin(a)*spread],
          [crown*.9,crown*.55,crown*.9],pick(biome.shrub,rnd),[rnd()*.4,rnd()*tau,rnd()*.3])
      }
    } else if(style==='olive' || style==='orchard'){
      addTreePart('trunks',[x,y+h*.48,z],[.018*size,h,.02*size],biome.trunk,[.03,rnd()*tau,.02])
      const yaw=rnd()*tau
      for(let j=0;j<(style==='orchard'?6:4);j++){
        const a=j/(style==='orchard'?5:3)*tau+yaw, spread=.4*crown
        addTreePart('leaves',[x+Math.cos(a)*spread,y+h+crown*.35,z+Math.sin(a)*spread],
          [crown*.7,crown*(style==='orchard'?.5:.65),crown*.7],pick(biome.shrub,rnd),[0,a,.15])
      }
      addTreePart('leaves',[x,y+h+crown*.55,z],[crown*.85,crown*.7,crown*.85],pick(biome.shrub,rnd),[0,yaw,0])
    } else {
      addTreePart('trunks',[x,y+h*.51,z],[.021*size,h*1.05,.024*size],biome.trunk,[.04,rnd()*tau,.025])
      const yaw=rnd()*tau
      const crownColor=pick(biome.shrub,rnd)
      for(let j=0;j<5;j++){
        const a=j/4*tau+yaw, spread=j===4?0:.55*crown
        const cy=y+h+(j===4?crown*.62:Math.sin(a)*.026)
        addTreePart('leaves',[x+Math.cos(a)*spread,cy,z+Math.sin(a)*spread],[crown*(.77+rnd()*.12),crown*(.69+rnd()*.2),crown*.85],j===4?pick(biome.grass,rnd):crownColor,[rnd()*.25,rnd()*tau,rnd()*.22])
        for(let k=0;k<3;k++){
          const b=a+k*2.1, reach=crown*.47
          addTreePart('leaves',[x+Math.cos(a)*spread+Math.cos(b)*reach,cy+crown*(.3+.15*Math.sin(b)),z+Math.sin(a)*spread+Math.sin(b)*reach],
            [crown*.51,crown*(.39+.14*rnd()),crown*.55],pick(biome.shrub,rnd),[0,b,.23])
        }
      }
    }
    placed++
  }
  for(let i=0;i<biome.ferns;i++){
    const [x,z]=point(id==='life-on-earth'?.77+rnd()*1.67:rnd()*tau,.62+rnd()*.16)
    const y=height(x,z),size=.044+rnd()*.062
    // Keep fronds on solid bank — creek cuts and open water make them float.
    if(y<.07 || !clearOfBrook(x,z,.05)) continue
    add('fronds',[x,y,z],[size,size,size],pick(biome.shrub,rnd),[0,rnd()*tau,0])
  }
  for(let i=0;i<biome.reeds;i++){
    const [x,z]=point(rnd()*tau,.74+rnd()*.12)
    const y=height(x,z)
    if(y<.06 || y>.18) continue
    if(!clearOfBrook(x,z,.03) && rnd()>.35) continue
    const size=.035+rnd()*.05
    add('fronds',[x,y,z],[size*.7,size*1.35,size*.7],pick(biome.grass,rnd),[0,rnd()*tau,.12])
  }
  for(let i=0;i<biome.blooms;i++){
    const [x,z]=point(rnd()*tau,.62+rnd()*.28)
    const y=height(x,z)
    if(y<.08 || !clearOfBrook(x,z,.04) || !hasSpace(x,z,.04)) continue
    const v=.018+rnd()*.02
    add('blooms',[x,y+v*.4,z],[v,v*.7,v],pick(biome.bloomColors,rnd),[rnd()*.5,rnd()*tau,rnd()*.4])
  }
  for (const kind of ['rocks', 'pebbles', 'grass', 'fronds', 'blooms'] as const) {
    out[kind] = out[kind].filter(({p, s}) => hasSpace(p[0], p[2], Math.max(...s)))
  }
  return out
}

function bladeCluster(fern:boolean){
  const positions:number[]=[], ix:number[]=[]
  const blades=fern?9:7
  for(let i=0;i<blades;i++){
    const a=i*2.399963,dx=Math.cos(a),dz=Math.sin(a),w=fern?.14:.075
    const len=.62+.34*Math.sin(i*1.6)**2, reach=fern?.9:.45
    const root=positions.length/3
    for(let j=0;j<=4;j++){
      const t=j/4,x=dx*reach*t,z=dz*reach*t
      const width=w*(.13+Math.sin(t*Math.PI)*.87)*(j===4?.05:1)
      const y=fern?Math.sin(t*2.23)*len:t*len
      positions.push(x+dz*width,y,z-dx*width,x-dz*width,y,z+dx*width)
      if(j)ix.push(root+j*2-2,root+j*2-1,root+j*2,root+j*2,root+j*2-1,root+j*2+1)
    }
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(positions,3));g.setIndex(ix);g.computeVertexNormals()
  return g
}

function Batch({geometry,samples,double=false,shadow=false}:{geometry:BufferGeometry;samples:Sample[];double?:boolean;shadow?:boolean}){
  const ref=useRef<InstancedMesh>(null)
  useLayoutEffect(()=>{
    const m=ref.current
    if(!m) return
    const matrix=new Matrix4(), q=new Quaternion(), rot=new Euler(),p=new Vector3(),s=new Vector3(),color=new Color()
    samples.forEach(({r,s:size,p:pos,color:tint},i)=>{
      rot.set(...r); q.setFromEuler(rot)
      matrix.compose(p.set(...pos),q,s.set(...size));m.setMatrixAt(i,matrix);m.setColorAt(i,color.set(tint))
    })
    m.instanceMatrix.needsUpdate=true
    if(m.instanceColor)m.instanceColor.needsUpdate=true
    m.computeBoundingSphere()
  },[samples])
  if(!samples.length)return null
  return <instancedMesh ref={ref} args={[geometry,undefined,samples.length]} castShadow={shadow} receiveShadow>
    <meshStandardMaterial roughness={.94} side={double?DoubleSide:FrontSide}/>
  </instancedMesh>
}

function Ecology({coast,woodland,occupied}:{coast:Coast;woodland:boolean;occupied:SettlementPlot[]}){
  const plants=useMemo(()=>scenery(coast,woodland,occupied),[coast,woodland,occupied])
  const geometries=useMemo(()=>({
    rocks:new DodecahedronGeometry(1,0),trunks:new CylinderGeometry(.64,1,1,7),
    leaves:new IcosahedronGeometry(1,1),grass:bladeCluster(false),fronds:bladeCluster(true),
    blooms:new IcosahedronGeometry(1,0)
  }),[])
  useEffect(()=>()=>Object.values(geometries).forEach(g=>g.dispose()),[geometries])
  return <group>
    <Batch geometry={geometries.rocks} samples={plants.rocks} shadow/>
    <Batch geometry={geometries.rocks} samples={plants.pebbles}/>
    <Batch geometry={geometries.trunks} samples={plants.trunks} shadow/>
    <Batch geometry={geometries.leaves} samples={plants.leaves} shadow/>
    <Batch geometry={geometries.grass} samples={plants.grass} double/>
    <Batch geometry={geometries.fronds} samples={plants.fronds} double/>
    <Batch geometry={geometries.blooms} samples={plants.blooms}/>
  </group>
}

function Brook({coast}:{coast:Coast}){
  const geometry=useMemo(()=>{
    const path=brookPath()
    // Sit slightly inside the carved channel so the strip never floats over sand.
    return stripGeometry(coast,path,path.map((_,i)=>.028+.02*Math.sin(i/60*5)**2),.004)
  },[coast])
  useEffect(()=>()=>geometry.dispose(),[geometry])
  return <mesh geometry={geometry}><meshPhysicalMaterial color="#5aaec8" emissive="#1f5f78" emissiveIntensity={.12} roughness={.28} side={DoubleSide}/></mesh>
}

function CoastBreakers({coast}:{coast:Coast}){
  const patches=useMemo(()=>{
    const rnd=randomSource(coast.seed+34)
    return Array.from({length:5},(_,i)=>{
      const beginning=coast.palette.cliff+Math.PI+i*.67+rnd()*.28
      const arc=.21+rnd()*.46, r=.997+rnd()*.025
      const path:[number,number][]=Array.from({length:22},(_,j)=>coast.point(beginning+arc*j/21,r+.002*Math.sin(j*.5)))
      return stripGeometry(coast,path,path.map((_,j)=>.001+.009*Math.sin(j/21*Math.PI)),.008,true)
    })
  },[coast])
  useEffect(()=>()=>patches.forEach(g=>g.dispose()),[patches])
  return <group>{patches.map((g,i)=><mesh key={i} geometry={g}>
    <meshBasicMaterial color="#cde7e1" transparent opacity={.50} depthWrite={false} side={DoubleSide}/>
  </mesh>)}</group>
}

export function Island({d}:{d:Domain}){
  const [hovered,setHovered]=useState(false)
  const labels=useWorld(s=>s.labels)
  const select=useWorld(s=>s.set)
  const stage=stageFor(d.level)
  const coast=useMemo(()=>buildCoast(d.id),[d.id])
  const phase = useWorld(state => d.locked ? 0 : gwsPhaseFromXp(state.gwsXp))
  const shape = settlementShape(d.level)
  const settled = phase > 0
  const layout = useMemo(() => settled ? buildSettlementLayout(coast) : null, [coast, settled])
  const plots = useMemo(() => layout?.plots.slice(0, homesByPhase[phase]) ?? [], [layout, phase])
  const hasLamp = phase === 3 && (shape === 2 || shape === 3)
  const marker = phase === 4 || hasLamp ? layout?.marker ?? null : null
  const occupied = useMemo(() => marker ? [...plots, marker] : plots, [plots, marker])
  const geometry=useMemo(()=>terrainGeometry(coast),[coast])
  useEffect(()=>()=>geometry.dispose(),[geometry])
  useCursor(hovered)
  const [x,,z]=d.position
  return <group position={d.position} onPointerOver={e=>{e.stopPropagation();setHovered(true)}} onPointerOut={()=>setHovered(false)}
    onClick={e=>{
      if(e.delta>5)return
      e.stopPropagation()
      select({selected:{title:d.name,subtitle:`Level ${d.level}`,stage,description:d.description,
        discoveries:landmarkStages[d.id].slice(0,stage+1),target:[x,.42,z]}})
    }}>
    <mesh geometry={geometry} castShadow receiveShadow>
      <meshStandardMaterial vertexColors map={soil} bumpMap={soil} bumpScale={.018}
        roughness={.94} emissive={hovered?'#0b0c06':'#000000'}/>
    </mesh>
    <Ecology coast={coast} woodland={d.id==='life-on-earth' && stage>=4} occupied={occupied}/>
    <CoastBreakers coast={coast}/>
    {d.id==='the-earth' && stage>=2 && <Brook coast={coast}/>}
    <group position={[0,.27,LANDMARK_DISTRICT.z]} scale={LANDMARK_DISTRICT.scale}>
      <Landmarks domain={d} stage={stage}/>
    </group>
    {settled && <Civilization plots={plots} marker={marker} phase={phase} shape={shape}/>}
    {(labels||hovered) && <Html center position={[0,1.32,0]} style={{pointerEvents:'none'}}><span className="tag">{d.name}</span></Html>}
  </group>
}
