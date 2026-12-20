import { useMemo, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Line, useCursor, Html } from '@react-three/drei'
import * as THREE from 'three'
import { useWorld } from '../store/worldStore'
import { selectSky, skyNames, skyPoints } from '../data/objects'
import { stageFor } from '../data/world'

const noise = `
float hash(vec3 p) { p=fract(p*.3183099+vec3(.11,.32,.53));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float noise3(vec3 p) {
  vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
    mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);
}`
const sphereVertex = `varying vec3 n; varying vec3 v; void main(){ n=normal;v=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`
const skyFrag = `varying vec3 n;
${noise}
void main(){
  vec3 d=normalize(n);
  float band=exp(-3.8*abs(d.y+d.x*.28+.29));
  float clouds=noise3(d*4.8)*.64+noise3(d*12.5)*.26+noise3(d*31.)*.1;
  vec3 col=vec3(.0028,.0072,.017)+band*clouds*vec3(.023,.039,.073)
    +smoothstep(.55,.85,clouds)*vec3(.024,.007,.029);
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
}`
const bodyFrag = `varying vec3 n; varying vec3 v;
uniform float sun, phase, t;
${noise}
void main(){
  vec3 p=normalize(n),nv=normalize(v);
  float coarse=noise3(p*8.+t*.018*sun),grain=noise3(p*41.+coarse*2.+t*.06*sun);
  vec3 col;
  if(sun>.5){
    float cells=.52*coarse+.34*grain+.14*noise3(p*98.);
    col=mix(vec3(1.,.24,.026),vec3(1.,.93,.57),smoothstep(.13,.86,cells+.13*nv.z));
  } else {
    float a=3.14159*(1.-phase);
    float light=dot(nv,vec3(sin(a),.045,cos(a)));
    float maria=smoothstep(.34,.62,coarse);
    float crater=length(fract(p*12.+coarse*.36)-.5);
    float relief=(smoothstep(.21,.26,crater)-smoothstep(.27,.34,crater))*.12;
    col=mix(vec3(.034,.056,.099),vec3(.56,.68,.77)*(.74+.26*maria+relief+.11*grain),smoothstep(-.065,.14,light));
  }
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
}`
function starField(){
  let seed = 84179
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const p=[],c=[]
  for(let i=0;i<4800;i++){
    const z=rand()*2-1, a=rand()*Math.PI*2, r=Math.sqrt(1-z*z)*65
    p.push(r*Math.cos(a), z*65, r*Math.sin(a))
    const intensity=.20+rand()**3*.8
    c.push(intensity*(.79+.21*rand()),intensity*.88,intensity)
  }
  const g=new THREE.BufferGeometry()
  g.setAttribute('position',new THREE.Float32BufferAttribute(p,3))
  g.setAttribute('color',new THREE.Float32BufferAttribute(c,3))
  return g
}
function glowTexture() {
  const canvas=document.createElement('canvas'); canvas.width=canvas.height=128
  const ctx=canvas.getContext('2d')!
  const g=ctx.createRadialGradient(64,64,0,64,64,64)
  for (const [at,alpha] of [[0,1],[.18,.8],[.32,.3],[.53,.084],[.78,.02],[1,0]]) {
    g.addColorStop(at,'rgba(255,255,255,'+alpha+')')
  }
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
  return new THREE.CanvasTexture(canvas)
}
function Celestial({i,level,glow}:{i:number;level:number;glow:THREE.Texture}){
  const [hovered,hover]=useState(false)
  useCursor(hovered)
  const labels=useWorld(s=>s.labels)
  const stage=Math.min(7,stageFor(level))
  const u=useMemo(()=>({sun:{value:i===0?1:0},t:{value:0},phase:{value:0}}),[i])
  u.phase.value=[0,.15,.3,.5,.67,.82,.97,1][stage]
  useFrame((_,dt)=>{if(!useWorld.getState().paused)u.t.value+=Math.min(dt,.08)})
  const radius=i===0?.29+level*.003:i===1?.28:.046+level*.0008
  const color=['#ffbf60','#a4cfff','#b5d8ff','#fff0ba','#d7d1ff'][i]
  return <group position={skyPoints[i]} onPointerOver={e=>{e.stopPropagation();hover(true)}} onPointerOut={()=>hover(false)}
    onClick={e=>{e.stopPropagation();useWorld.getState().set({selected:selectSky(i,level)})}}>
    <sprite scale={radius*(i===0?6:5)}><spriteMaterial map={glow} color={color} opacity={i===1?.24:.8}
      blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false}/></sprite>
    <mesh><sphereGeometry args={[radius,48,32]}/>
      {i<2?<shaderMaterial vertexShader={sphereVertex} fragmentShader={bodyFrag} uniforms={u}/>:<meshBasicMaterial color={color}/>}
    </mesh>
    {(labels||hovered)&&<Html center position={[0,radius+.17,0]} style={{pointerEvents:'none'}}><span className="tag">{skyNames[i]}</span></Html>}
  </group>
}
export function Heavens({ daylight }: { daylight: boolean }){
  const field=useMemo(starField,[]), glow=useMemo(glowTexture,[])
  const math=useWorld(s=>s.math),read=useWorld(s=>s.reading),thinking=useWorld(s=>s.thinking)
  return <>
    {daylight ? <color attach="background" args={['#c4e7ff']} /> : <>
    <mesh renderOrder={-4}><sphereGeometry args={[92,48,32]}/><shaderMaterial side={THREE.BackSide} depthWrite={false} vertexShader={sphereVertex} fragmentShader={skyFrag}/></mesh>
    <points geometry={field} renderOrder={-3}><pointsMaterial size={.115} vertexColors sizeAttenuation transparent opacity={.8} depthWrite={false}/></points>
    </>}
    {[0,1,2].map(i=><Line key={i} points={[skyPoints[2+i],skyPoints[2+(i+1)%3]]} color={daylight ? '#37618a' : '#b8d8ff'} transparent
      opacity={.12+Math.min(thinking[i],thinking[(i+1)%3])*.006} lineWidth={.85}/>)}
    {[math,read,...thinking].map((level,i)=><Celestial key={i} i={i} level={level} glow={glow}/>)}
  </>
}
