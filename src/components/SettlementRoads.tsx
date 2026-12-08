import { useEffect, useMemo } from 'react'
import { BufferGeometry, Color, Float32BufferAttribute } from 'three'
import type { Coast } from './islandTerrain'
import type { SettlementRoad } from './settlementRoads'

type Props = { coast: Coast; roads: SettlementRoad[]; shape: number }
const paving = [
  ['#93734e', '#d4b585'],
  ['#907253', '#ccac78'],
  ['#8b8275', '#cbbca1'],
  ['#8d8780', '#c3bab0'],
  ['#c8bfa7', '#535d60'],
]

function roadMesh({coast, roads, shape}: Props) {
  const positions:number[]=[], colors:number[]=[], faces:number[]=[]
  const [edge,pavement]=paving[shape].map(tint=>new Color(tint))
  const paint=new Color('#edcd79')
  function vertex(x:number,z:number,lift:number,c:Color) {
    positions.push(x,coast.surfaceHeight(x,z)+lift,z)
    colors.push(c.r,c.g,c.b)
    return positions.length/3-1
  }
  function cap(x:number,z:number,radius:number,y:number,c:Color) {
    const center=vertex(x,z,y,c)
    for(let s=0;s<12;s++) {
      const a=s*Math.PI/6, next=a+Math.PI/6
      faces.push(center, vertex(x+Math.cos(next)*radius,z+Math.sin(next)*radius,y,c),
        vertex(x+Math.cos(a)*radius,z+Math.sin(a)*radius,y,c))
    }
  }
  for(const road of roads) {
    const {points,widths}=road
    if(points.length<2)continue
    for(const [factor,lift,tint] of [[1,.003,edge],[.79,.0048,pavement]] as const) {
      let previous=0
      points.forEach(([x,z],i)=>{
        const a=points[Math.max(0,i-1)], b=points[Math.min(i+1,points.length-1)]
        const dx=b[0]-a[0], dz=b[1]-a[1], len=Math.hypot(dx,dz)||1
        const w=widths[i]*factor
        const left=vertex(x+dz/len*w,z-dx/len*w,lift,tint)
        const right=vertex(x-dz/len*w,z+dx/len*w,lift,tint)
        if(i)faces.push(previous,previous+1,left,left,previous+1,right)
        previous=left
      })
      for(const i of [0,points.length-1])cap(...points[i],widths[i]*factor,lift,tint)
    }
    if(shape!==4 || road.doorstep)continue
    // Small amber dashes mark only the public carriageway, away from its junctions.
    let progress=0
    for(let i=1;i<points.length-2;i++) {
      const a=points[i],b=points[i+1],dx=b[0]-a[0],dz=b[1]-a[1]
      const len=Math.hypot(dx,dz)
      progress+=len
      if(progress<.11 || Math.min(widths[i],widths[i+1])<.026 || len<.01)continue
      progress=0
      const x=dz/len*.0022,z=-dx/len*.0022,y=.0064
      const l=vertex(a[0]+x,a[1]+z,y,paint),r=vertex(a[0]-x,a[1]-z,y,paint)
      const l2=vertex(b[0]+x,b[1]+z,y,paint),r2=vertex(b[0]-x,b[1]-z,y,paint)
      faces.push(l,r,l2,l2,r,r2)
    }
  }
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new Float32BufferAttribute(positions,3))
  geometry.setAttribute('color',new Float32BufferAttribute(colors,3))
  geometry.setIndex(faces)
  geometry.computeVertexNormals()
  return geometry
}

export function SettlementRoads({coast,roads,shape}:Props) {
  const geometry=useMemo(()=>roadMesh({coast,roads,shape}),[coast,roads,shape])
  useEffect(()=>()=>geometry.dispose(),[geometry])
  if(!roads.length)return null
  return <mesh geometry={geometry} receiveShadow>
    <meshStandardMaterial vertexColors roughness={.96} polygonOffset polygonOffsetFactor={-1}/>
  </mesh>
}
