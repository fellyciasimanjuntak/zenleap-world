import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  CanvasTexture, Curve, Group, RepeatWrapping, SRGBColorSpace, Vector2, Vector3,
} from 'three'
import { useWorld } from '../store/worldStore'
import type { Coast } from './islandTerrain'

const gardenSites: Record<string, {x: number; z: number; radius: number}> = {
  'the-earth': {x: -.94, z: .39, radius: .18},
  'life-on-earth': {x: .90, z: .255, radius: .15},
}
export const gardenSite = (id: string) => gardenSites[id]

// Simplified equirectangular coastlines for the enamel on the small teaching globe.
const continents = [
  [[-168,67],[-151,71],[-128,70],[-109,76],[-88,75],[-80,67],[-63,62],[-55,53],[-66,45],[-74,40],[-81,25],[-84,30],[-96,27],[-98,20],[-88,21],[-86,15],[-80,9],[-77,8],[-83,8],[-93,16],[-105,20],[-114,28],[-124,41],[-125,50],[-140,60],[-158,56],[-168,60]],
  [[-82,12],[-69,12],[-59,8],[-50,1],[-35,-5],[-40,-20],[-51,-32],[-63,-42],[-67,-55],[-73,-50],[-76,-26],[-81,-5]],
  [[-73,82],[-44,84],[-18,77],[-28,69],[-44,60],[-53,66]],
  [[-17,15],[-16,29],[-6,36],[9,37],[23,32],[33,31],[43,13],[51,12],[46,2],[41,-10],[37,-20],[28,-34],[18,-35],[11,-18],[9,-4],[5,4],[-8,5]],
  [[-10,36],[-9,44],[1,49],[-5,58],[5,56],[11,63],[25,71],[32,70],[28,60],[42,67],[66,72],[98,77],[135,72],[171,68],[179,65],[169,58],[149,54],[158,62],[141,49],[130,42],[127,34],[122,39],[119,25],[108,20],[105,10],[99,17],[101,3],[95,13],[92,22],[81,8],[76,12],[70,24],[59,25],[56,16],[45,12],[35,29],[25,39],[21,37],[14,45],[16,39],[9,44],[3,41]],
  [[112,-22],[115,-15],[130,-12],[137,-15],[142,-10],[153,-26],[148,-38],[137,-35],[130,-32],[115,-35]],
  [[47,-13],[50,-15],[47,-25],[44,-23]], [[95,6],[106,-5],[103,-6],[96,1]],
  [[106,-6],[115,-8],[113,-9],[106,-8]], [[109,1],[116,7],[119,4],[116,-4],[109,-3]],
  [[131,-2],[141,-3],[151,-9],[142,-9]], [[167,-46],[176,-38],[178,-38],[172,-45]],
  [[130,32],[140,41],[145,44],[141,36],[133,32]], [[-10,50],[-6,58],[1,52]],
  [[-180,-75],[-120,-73],[-73,-70],[-63,-63],[-60,-75],[0,-71],[72,-67],[140,-66],[180,-77],[180,-90],[-180,-90]],
]
function atlasTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 768
  canvas.height = 384
  const ctx = canvas.getContext('2d')!
  const x = (lon: number) => (lon + 180) / 360 * canvas.width
  const y = (lat: number) => (90 - lat) / 180 * canvas.height
  ctx.fillStyle = '#24698e'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  for (const coast of continents) {
    ctx.beginPath()
    coast.forEach(([lon, lat], i) => i ? ctx.lineTo(x(lon), y(lat)) : ctx.moveTo(x(lon), y(lat)))
    ctx.closePath()
    ctx.fillStyle = coast[0][1] > 80 || coast[0][1] < -70 ? '#e0e5cf' : '#a9bd79'
    ctx.fill()
    ctx.strokeStyle = '#d6d3a2'
    ctx.lineWidth = 1.1
    ctx.stroke()
  }
  ctx.beginPath()
  for (let lon = -180; lon <= 180; lon += 30) { ctx.moveTo(x(lon), 0); ctx.lineTo(x(lon), canvas.height) }
  for (let lat = -60; lat <= 60; lat += 30) { ctx.moveTo(0, y(lat)); ctx.lineTo(canvas.width, y(lat)) }
  ctx.strokeStyle = 'rgba(223,238,227,.32)'
  ctx.lineWidth = 1
  ctx.stroke()
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.wrapS = RepeatWrapping
  return texture
}

function TeachingGlobe() {
  const earth = useRef<Group>(null)
  const atlas = useMemo(atlasTexture, [])
  useEffect(() => () => atlas.dispose(), [atlas])
  useFrame((_, dt) => {
    if (earth.current && !useWorld.getState().paused) earth.current.rotation.y += Math.min(.08, dt) * .13
  })
  return <>
    <mesh position-y={.012} receiveShadow><cylinderGeometry args={[.127,.141,.038,32]}/><meshStandardMaterial color="#cbbb98"/></mesh>
    <mesh position-y={.053} castShadow><cylinderGeometry args={[.045,.073,.079,24]}/><meshStandardMaterial color="#586f70"/></mesh>
    <mesh position-y={.098}><cylinderGeometry args={[.033,.044,.044,24]}/><meshStandardMaterial color="#ad8451"/></mesh>
    <group position-y={.248} rotation-z={-.409}>
      <mesh castShadow><torusGeometry args={[.150,.0055,8,72]}/><meshStandardMaterial color="#caa567" metalness={.36} roughness={.38}/></mesh>
      <mesh><cylinderGeometry args={[.0045,.0045,.317,12]}/><meshStandardMaterial color="#b78853"/></mesh>
      <group ref={earth} rotation-y={-1.74}><mesh castShadow><sphereGeometry args={[.133,64,32]}/><meshStandardMaterial map={atlas} roughness={.51}/></mesh></group>
    </group>
  </>
}

class FountainJet extends Curve<Vector3> {
  constructor(private angle: number) { super() }
  getPoint(t: number, out = new Vector3()) {
    const r = .018 + .08 * t
    return out.set(r * Math.cos(this.angle), .095 - .067 * t + .268 * t * (1-t), r * Math.sin(this.angle))
  }
}
const jets = Array.from({length: 6}, (_,i) => new FountainJet(i * Math.PI / 3))
const rim = [[.114,.006],[.128,.010],[.128,.033],[.124,.038],[.115,.038],[.112,.029],[.110,.017]]
  .map(([r,y]) => new Vector2(r,y))
function GardenFountain() {
  const drops = useRef<Group>(null)
  const rings = useRef<Group>(null)
  const elapsed = useRef(0)
  useFrame((_, dt) => {
    if (useWorld.getState().paused || !drops.current || !rings.current) return
    elapsed.current += Math.min(.08, dt)
    jets.forEach((jet, i) => {
      const t = (elapsed.current * .88 + i * .31) % 1
      jet.getPoint(t, drops.current!.children[i].position)
      rings.current!.children[i].scale.setScalar(.4 + 1.1 * t)
    })
  })
  return <>
    <mesh receiveShadow><cylinderGeometry args={[.139,.146,.021,48]}/><meshStandardMaterial color="#ab9c81"/></mesh>
    <mesh castShadow><latheGeometry args={[rim,56]}/><meshStandardMaterial color="#d1c2a1" roughness={.76}/></mesh>
    <mesh rotation-x={-Math.PI/2} position-y={.027}><circleGeometry args={[.115,56]}/><meshPhysicalMaterial color="#4bacbf" roughness={.22} clearcoat={.7}/></mesh>
    <mesh position-y={.058}><cylinderGeometry args={[.017,.032,.076,20]}/><meshStandardMaterial color="#548e84"/></mesh>
    <mesh position-y={.093}><cylinderGeometry args={[.030,.019,.014,24]}/><meshStandardMaterial color="#c2aa78"/></mesh>
    {jets.map((jet,i)=><mesh key={i}><tubeGeometry args={[jet,24,.0028,7,false]}/><meshPhysicalMaterial color="#93e1e9" roughness={.16} clearcoat={1}/></mesh>)}
    <group ref={drops}>{jets.map((jet,i)=><mesh key={i} position={jet.getPoint(i/6)}><sphereGeometry args={[.0042,7,5]}/><meshBasicMaterial color="#d2f5f3"/></mesh>)}</group>
    <group ref={rings}>{jets.map((jet,i)=><group key={i} position={jet.getPoint(1)}><mesh rotation-x={Math.PI/2}>
      <torusGeometry args={[.007,.0008,5,22]}/><meshBasicMaterial color="#9edfe4"/>
    </mesh></group>)}</group>
  </>
}

export function IslandGarden({coast}:{coast:Coast}) {
  const site = gardenSite(coast.id)
  if (!site) return null
  return <group position={[site.x, coast.surfaceHeight(site.x, site.z), site.z]}>
    {coast.id === 'the-earth' ? <TeachingGlobe/> : <GardenFountain/>}
  </group>
}
