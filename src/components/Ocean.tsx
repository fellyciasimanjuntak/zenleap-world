import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { domainSeed } from '../data/world'
import { useWorld } from '../store/worldStore'

// A single perimeter bounds both the water and the cut face beneath it.
// The waterline is world Y=0, including when the animation is running.
function makeBasin() {
  const stepCount = 220
  const surface = [0, 0, 0]
  const cut: number[] = [], colors: number[] = [], face: number[] = [], top: number[] = []
  const strata = [
    [0, 1, '#24749c'], [-.055, 1, '#357895'], [-.12, .998, '#285064'],
    [-.22, .991, '#344554'], [-.255, .99, '#848579'], [-.29, .984, '#474d50'],
    [-.45, .968, '#34404b'], [-.53, .953, '#253744'], [-.58, .94, '#1a2b37'],
  ] as const
  for (let i = 0; i < stepCount; i++) {
    const a = i / stepCount * Math.PI * 2
    const r = 1 + .06 * Math.sin(3*a+.7) + .055 * Math.cos(5*a) + .026 * Math.sin(8*a+.3) + .014 * Math.cos(15*a)
    const x = 8.05 * Math.cos(a) * r, z = 5.95 * Math.sin(a) * r
    surface.push(x, 0, z)
    const next = (i + 1) % stepCount
    top.push(0, next + 1, i + 1)
    strata.forEach(([y, scale, tint], j) => {
      const relief = j ? Math.sin(a*4.2 + .7) * Math.sin(a*.5)**2 * .055 + .014 * Math.sin(12*a) : 0
      cut.push(x*scale, y+relief, z*scale)
      const c = new THREE.Color(tint).multiplyScalar(.88+.12*Math.sin(a*4+j*.5))
      colors.push(c.r,c.g,c.b)
      if(j === strata.length-1) return
      const k = i*strata.length+j, n = next*strata.length+j
      face.push(k,n,k+1,n,n+1,k+1)
    })
  }
  const geo = (vertices:number[], indices:number[]) => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(vertices,3))
    g.setIndex(indices)
    g.computeVertexNormals()
    return g
  }
  const side = geo(cut,face)
  side.setAttribute('color',new THREE.Float32BufferAttribute(colors,3))
  return {water:geo(surface,top), side}
}

const vertex = `
  varying vec2 p;
  void main(){ p=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }
`
const fragment = `
  varying vec2 p;
  uniform float uTime, uNight;
  uniform vec2 islands[6];
  float wave(vec2 u,float t){
    return sin(u.x*4.7+u.y*11.+t*.75 + sin(u.y*2.-t*.2)*1.5)
      + .48*sin(u.y*18.-u.x*6.-t*.6+sin(u.x*3.+u.y)*2.)
      + .24*sin(u.x*11.+u.y*27.+t*.93);
  }
  void main(){
    float t=uTime;
    float shelf=20.;
    for(int i=0;i<6;i++){
      vec2 d=p-islands[i];
      float a=atan(d.y,d.x);
      shelf=min(shelf,length(d/vec2(1.63,1.04))+.1*sin(3.*a+float(i))+.06*sin(5.*a));
    }
    float shallow=1.-smoothstep(.73,1.78,shelf);
    float drift=.5+.5*sin(p.x*1.24+sin(p.y*.74)+p.y*.63);
    vec3 deep=mix(vec3(.012,.113,.31),vec3(.028,.206,.42),drift*.55);
    vec3 water=mix(deep,vec3(.112,.468,.67),shallow);
    vec2 swell=p+vec2(.05*sin(p.y*4.+t*.31),.027*sin(p.x*6.-t*.22));
    float h=wave(swell*2.1,t);
    float fine=sin(swell.y*114.+swell.x*17.+2.1*sin(swell.x*23.+t*.27)-t*1.1);
    float crest=smoothstep(1.19,1.57,h+.19*fine);
    float scatter=.5+.5*sin(p.x*8.+p.y*2.+sin(p.y*7.));
    water += vec3(.13,.24,.27)*crest*scatter*(.35+.62*shallow);
    water += (.5+.5*fine)*vec3(.004,.007,.013);
    water += .007*h;
    water *= mix(1.,.62,uNight);
    gl_FragColor=vec4(water,1.);
    #include <colorspace_fragment>
  }
`

export function Ocean() {
  const basin = useMemo(makeBasin,[])
  const uniforms = useMemo(()=>({
    uTime:{value:0}, uNight:{value:0},
    islands:{value:domainSeed.map(d=>new THREE.Vector2(d.position[0],d.position[2]))},
  }),[])
  useEffect(()=>()=>{basin.water.dispose();basin.side.dispose()},[basin])
  useFrame((_,dt)=>{
    const {paused,night} = useWorld.getState()
    if (!paused) uniforms.uTime.value += Math.min(dt,.08)
    uniforms.uNight.value = THREE.MathUtils.damp(uniforms.uNight.value,Number(night),5,dt)
  })
  return <group>
    <mesh geometry={basin.side}><meshStandardMaterial vertexColors roughness={.97} side={THREE.DoubleSide}/></mesh>
    <mesh geometry={basin.water}><shaderMaterial vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms}/></mesh>
    <mesh geometry={basin.water} position-y={.001} receiveShadow raycast={()=>{}}>
      <shadowMaterial color="#122f47" transparent opacity={.31} depthWrite={false} polygonOffset polygonOffsetFactor={-1}/>
    </mesh>
  </group>
}
