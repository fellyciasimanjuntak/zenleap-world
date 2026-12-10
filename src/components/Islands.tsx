import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Html, useCursor } from '@react-three/drei'
import {
  BufferGeometry, Color, DodecahedronGeometry, DoubleSide, Euler, Float32BufferAttribute, FrontSide,
  IcosahedronGeometry, InstancedMesh, Matrix4, Quaternion, Vector3, CylinderGeometry,
  DataTexture, RepeatWrapping, LinearFilter, LinearMipmapLinearFilter
} from 'three'
import { stageFor, type Domain } from '../data/world'
import { useWorld } from '../store/worldStore'
import { buildCoast, randomSource, flatStripGeometry, terrainGeometry, type Coast } from './islandTerrain'
import { Landmarks, landmarkStages } from './Landmarks'
import { IslandGarden, gardenSite } from './IslandGardens'
import { UNITS_PER_METRE } from './landmarks/buildingScale'
import { Civilization } from './Civilization'
import { SettlementStreets } from './SettlementStreets'
import { buildSettlementRoads, roadClearance, type SettlementRoad } from './settlementRoads'
import { gwsPhaseFromXp, settlementShape } from '../data/rules'
import { buildSettlementLayout, LANDMARK_DISTRICT, type SettlementPlot } from './settlementLayout'

type Vec = [number,number,number]
type Sample = {p:Vec; s:Vec; r:Vec; color:string}
type Scatter = Record<'rocks'|'trunks'|'leaves'|'fronds'|'grass'|'pebbles',Sample[]>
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
const shrubColors=['#476e59','#557955','#678755','#708b60','#7e986c']
const grassColors=['#788c5d','#99a76c','#84965e','#778f65']
const rocks=['#96948a','#979c92','#aea99d','#8a8b80','#a3a095']
const pick=(values:string[], random:()=>number)=>values[Math.floor(random()*values.length)]

function scenery(coast:Coast, hasWoodland:boolean, occupied: SettlementPlot[], roads: SettlementRoad[]) {
  const out:Scatter={rocks:[],trunks:[],leaves:[],fronds:[],grass:[],pebbles:[]}
  const rnd=randomSource(coast.seed), {id,point,height}=coast
  function add(key:keyof Scatter,p:Vec,s:Vec,color:string,r:Vec=[0,0,0]) {
    out[key].push({p,s,r,color})
  }
  const garden = gardenSite(id)
  function hasSpace(x: number, z: number, radius: number) {
    if (garden && Math.hypot(x - garden.x, z - garden.z) < garden.radius + radius + .025) return false
    return occupied.every(plot => Math.hypot(plot.x - x, plot.z - z) > plot.radius + radius + .012)
      && roadClearance(roads, x, z) > radius + .01
  }
  // Patchy intertidal rock shelves alternate with open sand on the other shore.
  for(let cluster=0;cluster<6;cluster++){
    const angle=coast.palette.cliff+(rnd()-.5)*3.5
    for(let i=0;i<5;i++){
      const [x,z]=point(angle+(rnd()-.5)*.28,.92+rnd()*.14)
      const size=(i===0?.14:.045)+rnd()*.042
      add('rocks',[x,Math.max(-size*.6,height(x,z)-size*.22),z],[size*1.3,size*.63,size],pick(rocks,rnd),[rnd()*.45,rnd()*tau,rnd()*.46])
    }
  }
  for(let i=0;i<60;i++){
    const [x,z]=point(rnd()*tau,.89+rnd()*.12), v=.009+rnd()*.018
    add('pebbles',[x,height(x,z)+v*.1,z],[v*1.7,v*.58,v],pick(['#c3bcb0','#c5b797','#909e95'],rnd),[0,rnd()*tau,0])
  }
  const industrial=id==='matter-energy'
  const wetland=id==='life-on-earth'
  const earth=id==='the-earth'
  for(let i=0;i<180;i++){
    const [x,z]=point(rnd()*tau,.59+rnd()*.36)
    if(Math.abs(x)<1.05 && Math.abs(z)<.58) continue
    const y=height(x,z)
    if(y<.055 || (industrial && rnd()>.30)) continue
    if(earth && z>.45 && Math.abs(x)<.6) continue
    const v=.024+rnd()*.032
    add('grass',[x,y-.005,z],[v,v*(1+rnd()),v],pick(grassColors,rnd),[0,rnd()*tau,0])
  }
  const treeCount=wetland?(hasWoodland?10:0):industrial?2:earth?5:3
  const sites: {x:number; z:number; radius:number}[] = []
  for(let attempt=0;attempt<180 && sites.length<treeCount;attempt++){
    const [x,z]=point(rnd()*tau,.69+rnd()*.15)
    if(Math.abs(x)<1.04 && Math.abs(z)<.63) continue
    if(earth && z>.3 && Math.abs(x)<.6) continue
    if(wetland && z>.36)continue
    const y=coast.surfaceHeight(x,z)
    if(y<.135)continue
    const h = (3 + rnd() * (wetland ? 1.7 : 1.25)) * UNITS_PER_METRE
    const radius = h * (.21 + .045 * rnd())
    if (sites.some(t => Math.hypot(t.x-x, t.z-z) < t.radius + radius + .015)) continue
    sites.push({x,z,radius})
    const yaw = rnd()*tau, shade = pick(shrubColors,rnd)
    if (!hasSpace(x,z,radius)) continue
    const trunk = (.10 + h / UNITS_PER_METRE * .012) * UNITS_PER_METRE
    add('trunks',[x,y+h*.30,z],[trunk,h*.64,trunk],'#76614b')
    for(let j=0;j<3;j++){
      const a=yaw+j*tau/3, dx=Math.cos(a), dz=Math.sin(a)
      const reach=radius*.52, rise=h*.19
      const rotation=new Euler().setFromQuaternion(new Quaternion().setFromUnitVectors(
        new Vector3(0,1,0), new Vector3(dx*reach,rise,dz*reach).normalize()))
      add('trunks',[x+dx*reach/2,y+h*.38+rise/2,z+dz*reach/2],
        [trunk*.48,Math.hypot(reach,rise),trunk*.48],'#79664f',[rotation.x,rotation.y,rotation.z])
      add('leaves',[x+dx*radius*.40,y+h*(.61+j*.035),z+dz*radius*.40],
        [radius*.61,h*.192,radius*.55],shade,[.12,a,.09])
    }
    add('leaves',[x,y+h*.785,z],[radius*.71,h*.215,radius*.69],shade,[0,yaw,0])
  }
  if(wetland){
    for(let i=0;i<36;i++){
      const [x,z]=point(.77+rnd()*1.67,.7+rnd()*.16)
      const y=height(x,z),size=.044+rnd()*.062
      if(y<.012) continue
      add('fronds',[x,y,z],[size,size,size],pick(['#567e57','#6b8752','#768f5a'],rnd),[0,rnd()*tau,0])
    }
  }
  for (const kind of ['rocks', 'pebbles', 'grass', 'fronds'] as const) {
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

function Ecology({coast,woodland,occupied,roads}:{
  coast:Coast; woodland:boolean; occupied:SettlementPlot[]; roads:SettlementRoad[]
}){
  const plants=useMemo(()=>scenery(coast,woodland,occupied,roads),[coast,woodland,occupied,roads])
  const geometries=useMemo(()=>({
    rocks:new DodecahedronGeometry(1,0),trunks:new CylinderGeometry(.64,1,1,7),
    leaves:new IcosahedronGeometry(1,1),grass:bladeCluster(false),fronds:bladeCluster(true)
  }),[])
  useEffect(()=>()=>Object.values(geometries).forEach(g=>g.dispose()),[geometries])
  return <group>
    <Batch geometry={geometries.rocks} samples={plants.rocks} shadow/>
    <Batch geometry={geometries.rocks} samples={plants.pebbles}/>
    <Batch geometry={geometries.trunks} samples={plants.trunks} shadow/>
    <Batch geometry={geometries.leaves} samples={plants.leaves} shadow/>
    <Batch geometry={geometries.grass} samples={plants.grass} double/>
    <Batch geometry={geometries.fronds} samples={plants.fronds} double/>
  </group>
}

function CoastBreakers({coast}:{coast:Coast}){
  const patches=useMemo(()=>{
    const rnd=randomSource(coast.seed+34)
    return Array.from({length:5},(_,i)=>{
      const beginning=coast.palette.cliff+Math.PI+i*.67+rnd()*.28
      const arc=.21+rnd()*.46, r=.997+rnd()*.025
      const path:[number,number][]=Array.from({length:22},(_,j)=>coast.point(beginning+arc*j/21,r+.002*Math.sin(j*.5)))
      return flatStripGeometry(path,path.map((_,j)=>.001+.009*Math.sin(j/21*Math.PI)),.008)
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
  const riverOpen = d.id === 'the-earth' && stage >= 2
  const coast=useMemo(()=>buildCoast(d.id, riverOpen),[d.id, riverOpen])
  const phase = useWorld(state => d.locked ? 0 : gwsPhaseFromXp(state.gwsXp))
  const shape = settlementShape(d.level)
  const settled = phase > 0
  const layout = useMemo(() => settled ? buildSettlementLayout(coast) : null, [coast, settled])
  const plots = useMemo(() => layout?.plots.slice(0, homesByPhase[phase]) ?? [], [layout, phase])
  const hasLamp = phase === 3 && (shape === 2 || shape === 3)
  const marker = phase === 4 || hasLamp ? layout?.marker ?? null : null
  const occupied = useMemo(() => marker ? [...plots, marker] : plots, [plots, marker])
  const roads = useMemo(() => layout
    ? buildSettlementRoads(layout, plots, marker, shape, phase)
    : [], [plots, layout, marker, shape, phase])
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
    <Ecology coast={coast} woodland={d.id==='life-on-earth' && stage>=4} occupied={occupied} roads={roads}/>
    {roads.length > 0 && <SettlementStreets coast={coast} roads={roads} shape={shape}/>}
    <CoastBreakers coast={coast}/>
    {!d.locked && <IslandGarden coast={coast}/>}
    <group position={[0,.27,LANDMARK_DISTRICT.z]} scale={LANDMARK_DISTRICT.scale}>
      <Landmarks domain={d} stage={stage}/>
    </group>
    {settled && <Civilization domainId={d.id} plots={plots} marker={marker} phase={phase} shape={shape}/>}
    {(labels||hovered) && <Html center position={[0,1.32,0]} style={{pointerEvents:'none'}}><span className="tag">{d.name}</span></Html>}
  </group>
}
