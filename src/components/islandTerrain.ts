import { BufferGeometry, CatmullRomCurve3, Color, Float32BufferAttribute, MathUtils, Vector3 } from 'three'

type XZ = [number, number]
type Landscape = {
  outline: XZ[]
  grass: string
  meadow: string
  stone: string
  sand: string
  cliff: number
}

// Control points follow each shore counter-clockwise in map coordinates. Deliberate
// coves and headlands survive at a distance; short wavelength ripples soften them.
const landscapes: Record<string, Landscape> = {
  'matter-energy': {
    outline: [[1.63,.06],[1.39,.33],[1.46,.68],[.99,.68],[.57,1.02],[.08,.85],[-.29,.72],[-.82,.98],[-1.29,.68],[-1.6,.21],[-1.47,-.18],[-1.75,-.54],[-1.38,-.78],[-.91,-.6],[-.46,-.86],[.08,-.98],[.57,-.85],[1.05,-.66],[1.35,-.34]],
    grass:'#a69b70', meadow:'#b5aa83', stone:'#998377',sand:'#e2cda4',cliff:2.25
  },
  'the-earth': {
    outline:[[1.46,.07],[1.4,.47],[1.1,.7],[.65,.77],[.19,.95],[-.11,1.17],[-.56,.94],[-.68,.72],[-1.14,.75],[-1.58,.48],[-1.42,.04],[-1.62,-.35],[-1.23,-.71],[-.65,-.84],[-.39,-1.1],[.22,-1.15],[.82,-.94],[1.15,-.73],[1.68,-.57],[1.73,-.32]],
    grass:'#7f9b69', meadow:'#a9b584',stone:'#809190',sand:'#dbccaa',cliff:-1.55
  },
  'life-on-earth': {
    outline:[[1.72,.02],[1.71,.39],[1.44,.75],[1.03,.91],[1.14,.55],[.6,.67],[.09,.87],[-.46,1.01],[-1.1,.89],[-1.27,.54],[-1.65,.26],[-1.47,-.02],[-1.09,-.18],[-1.4,-.54],[-1.34,-.89],[-.86,-.91],[-.23,-.73],[.31,-.97],[.87,-1.02],[1.25,-.63],[1.4,-.32]],
    grass:'#658858', meadow:'#99ac76',stone:'#829183',sand:'#e2d6aa',cliff:-2.6
  },
  'human-life': {
    outline:[[1.39,.09],[1.55,.46],[1.35,.82],[.81,.9],[.27,1.05],[-.12,.9],[-.46,.73],[-.84,.78],[-1.39,.59],[-1.57,.19],[-1.35,-.08],[-1.53,-.51],[-1.27,-.77],[-.73,-.83],[-.14,-1.12],[.29,-.97],[.59,-.78],[1.15,-.8],[1.43,-.51]],
    grass:'#91a477', meadow:'#b0b48c',stone:'#a79985',sand:'#e7d6b1',cliff:.3
  },
  'human-history': {
    outline:[[1.38,.01],[1.59,.41],[1.42,.68],[.99,.74],[.57,.64],[.32,.82],[-.14,1.03],[-.58,.95],[-1.04,.77],[-1.34,.53],[-1.76,.43],[-1.75,.08],[-1.39,-.19],[-1.36,-.6],[-.93,-.9],[-.4,-.8],[.11,-.96],[.71,-.91],[1.15,-.58]],
    grass:'#aba477',meadow:'#c2b58b',stone:'#b09474',sand:'#e3cfaa',cliff:2.9
  },
  'human-society': {
    outline:[[1.66,.01],[1.48,.28],[1.34,.67],[.84,.72],[.39,.98],[-.09,1.09],[-.64,.91],[-1.01,.61],[-1.31,.65],[-1.61,.42],[-1.46,-.02],[-1.56,-.43],[-1.1,-.67],[-.83,-.94],[-.34,-.83],[.1,-.94],[.56,-.8],[.97,-.97],[1.41,-.72],[1.29,-.37]],
    grass:'#8d9f73',meadow:'#b0b58c',stone:'#9b9283',sand:'#e8d9af',cliff:-.7
  }
}

export type Coast = ReturnType<typeof buildCoast>
export const saltFor = (id:string) => [...id].reduce((a,c)=>Math.imul(a,31)+c.charCodeAt(0)|0, 41) >>> 0
export function randomSource(seed:number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

// Shared creek polyline for The Earth: used by terrain carving, scenery clearance, and the water strip.
export function brookPath(): [number, number][] {
  return Array.from({ length: 61 }, (_, i) => {
    const t = i / 60
    return [-.73 + t * .96 + Math.sin(t * 9) * .045, .62 + t * .49 + .048 * Math.sin(t * 11)]
  })
}
const earthBrook = brookPath()
const segments = 144
const terrainRings = [.12,.24,.36,.48,.56,.62,.68,.72,.76,.80,.835,.865,.895,.925,.95,.973,.992,1.015,1.045,1.085,1.145]
const smooth = MathUtils.smoothstep
function groundGrain(x:number, z:number, phase:number) {
  return (.48*Math.sin(x*7.9+z*5.6+phase)+.3*Math.cos(x*18-z*13+phase)+.22*Math.sin(x*34+z*29))
}

export function buildCoast(id:string) {
  const palette = landscapes[id]
  const seed = saltFor(id), phase=seed%100, tau=2*Math.PI
  const curve = new CatmullRomCurve3(palette.outline.map(([x,z])=>new Vector3(x,0,z)),true,'centripetal')
  const boundary=curve.getSpacedPoints(segments).slice(0,-1).map((v,i)=>{
    const ripple=1+.009*Math.sin(i*.91+phase)+.006*Math.sin(i*1.41)
    return v.multiplyScalar(ripple)
  })
  // The boundary can turn inward at a cove. Ray cast to its first intersection
  // to obtain a single-valued height function for both terrain and scenery.
  const radii = Array.from({length:segments},(_,i)=>{
    const a=tau*i/segments, dx=Math.cos(a), dz=Math.sin(a)
    let nearest=3
    boundary.forEach((v,j)=>{
      const end=boundary[(j+1)%segments], ex=end.x-v.x, ez=end.z-v.z
      const denominator=dx*ez-dz*ex
      if (Math.abs(denominator)<1e-8) return
      const dist=(v.x*ez-v.z*ex)/denominator, t=(v.x*dz-v.z*dx)/denominator
      if (dist>0 && t>=0 && t<=1) nearest=Math.min(nearest,dist)
    })
    return nearest
  })
  function radius(angle:number) {
    const i=(angle/tau+2)*segments, a=Math.floor(i)
    return MathUtils.lerp(radii[a%segments],radii[(a+1)%segments],i-a)
  }
  function point(a:number,r:number):XZ {
    const d=radius(a)*r
    return [Math.cos(a)*d, Math.sin(a)*d]
  }
  function height(x:number,z:number) {
    const a=Math.atan2(z,x), d=Math.hypot(x,z), coast=radius(a)
    const dx=Math.abs(Math.cos(a)), dz=Math.abs(Math.sin(a))
    const foundation=Math.min(1.055/(dx||.001),.565/(dz||.001),coast*.88)
    const t=Math.max(0,(d-foundation)/(coast-foundation))
    if(t<=0) return .27
    const headland=smooth(Math.cos(a-palette.cliff),-.25,.98)
    const beach=.27*(1-smooth(t,0,1.02))
    const bluff=.27*(1-smooth(t,.5,1.025))+.036*Math.sin(Math.PI*Math.min(t,1))
    const y=MathUtils.lerp(beach,bluff,headland)
    let elevation=y+.024*groundGrain(x,z,phase)*Math.sin(Math.PI*Math.min(t,1))-Math.max(0,t-.988)*.4
    if(id==='life-on-earth'){
      // A tidal creek curls through the southern marsh, cut down to the same
      // water plane as the ocean. The exhibition sites stay on the higher bank.
      const creekAxis=.79+.075*Math.cos((x+.36)*5.4)
      const creek=Math.exp(-(((z-creekAxis)/.12)**2))*Math.exp(-(((x+.36)/.73)**4))
      elevation-=.33*creek*smooth(z,.57,.72)
    }
    if(id==='the-earth'){
      // Cut a shallow channel under the rendered brook so the water strip sits
      // inside the terrain instead of floating as a ribbon over the beach.
      let nearest=9
      for(const [bx,bz] of earthBrook) nearest=Math.min(nearest,Math.hypot(x-bx,z-bz))
      const channel=Math.exp(-((nearest/.062)**2))
      elevation-=.14*channel*smooth(z,.52,1.05)
      elevation=Math.min(elevation,MathUtils.lerp(elevation,-.012,channel*smooth(z,.88,1.08)))
    }
    return elevation
  }
  const spokes = radii.map((r, index) => {
    const angle = tau * index / segments
    return { x: r * Math.cos(angle), z: r * Math.sin(angle) }
  })
  const elevations = terrainRings.map(r => spokes.map(s => height(s.x * r, s.z * r)))

  // Use the rendered triangle directly under the road. The analytical hill can
  // differ from its mesh between rings, especially along the banks of a creek.
  function surfaceHeight(x: number, z: number) {
    const angle = Math.atan2(z, x)
    const i = Math.floor((angle < 0 ? angle + tau : angle) * segments / tau) % segments
    const j = (i + 1) % segments
    const left = spokes[i], right = spokes[j]
    const det = left.x * right.z - right.x * left.z
    const u = (x * right.z - z * right.x) / det
    const v = (z * left.x - x * left.z) / det
    const r = u + v
    const ring = terrainRings.findIndex(outer => outer >= r)
    if (ring < 0) return height(x, z)
    const outer = terrainRings[ring], top = elevations[ring]
    if (ring === 0) return .27 + ((top[i] - .27) * u + (top[j] - .27) * v) / outer
    const inner = terrainRings[ring - 1], base = elevations[ring - 1]
    const t = (r - inner) / (outer - inner)
    const edge = v - t * outer
    if (edge <= 0) {
      return (1 - t) * base[i] + t * top[i] + v / outer * (top[j] - top[i])
    }
    return (1 - t) * base[i] + t * top[j] + edge / inner * (base[j] - base[i])
  }
  return {id,palette,phase,seed,segments,radius,point,height,surfaceHeight,spokes,elevations}
}

export function terrainGeometry(coast:Coast) {
  const {segments:n,palette,phase,spokes,elevations} = coast
  const pos:number[]=[0,.27,0], colors:number[]=[], ix:number[]=[]
  const meadow=new Color(palette.meadow), grass=new Color(palette.grass), sand=new Color(palette.sand)
  const rock=new Color(palette.stone), wet=new Color('#9caa99'), tmp=new Color()
  const colorAt=(x:number,z:number,r:number,y:number)=>{
    const shade=groundGrain(x,z,phase)
    const a=Math.atan2(z,x),cliff=smooth(Math.cos(a-palette.cliff),-.25,.98)
    tmp.copy(grass).lerp(meadow,.33+.24*shade)
    tmp.lerp(rock,smooth(r+.016*shade,.75,.94)*cliff)
    tmp.lerp(sand,(1-smooth(y,.018,.145))*(1-.48*cliff))
    tmp.lerp(wet,(1-smooth(y,-.08,.005))*.6)
    tmp.multiplyScalar(1+.065*shade+.055*cliff*Math.sin(y*125+a*.55)*smooth(r,.8,.93))
    colors.push(tmp.r,tmp.g,tmp.b)
  }
  colorAt(0,0,0,.27)
  terrainRings.forEach((r,k)=>{
    for(let j=0;j<n;j++){
      const x=spokes[j].x*r, z=spokes[j].z*r, y=elevations[k][j]
      pos.push(x,y,z);colorAt(x,z,r,y)
      const curr=1+k*n+j, next=1+k*n+(j+1)%n
      if(k===0) ix.push(0,next,curr)
      else ix.push(curr-n,next,curr, curr-n,next-n,next)
    }
  })
  const geo=new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new Float32BufferAttribute(colors,3))
  const uv:number[]=[]
  for(let i=0;i<pos.length;i+=3) uv.push(pos[i]*.86,pos[i+2]*.86)
  geo.setAttribute('uv',new Float32BufferAttribute(uv,2))
  geo.setIndex(ix);geo.computeVertexNormals()
  return geo
}

export function stripGeometry(coast:Coast, path:XZ[], widths:number[], surfaceOffset:number, flat=false) {
  const pts:number[]=[], ix:number[]=[]
  path.forEach(([x,z],i)=>{
    const before=path[Math.max(i-1,0)], after=path[Math.min(i+1,path.length-1)]
    const dx=after[0]-before[0], dz=after[1]-before[1], length=Math.hypot(dx,dz)||1
    for(const sign of [-1,1]){
      const xx=x+sign*dz/length*widths[i], zz=z-sign*dx/length*widths[i]
      // Follow the rendered mesh (surfaceHeight), not the analytical hill —
      // otherwise ribbons like the Earth brook clip through beach slopes.
      const y=flat?surfaceOffset:Math.max(coast.surfaceHeight(xx,zz),-.005)+surfaceOffset
      pts.push(xx,y,zz)
    }
    if(i) ix.push(i*2-2,i*2-1,i*2, i*2,i*2-1,i*2+1)
  })
  const geo=new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(pts,3));geo.setIndex(ix);geo.computeVertexNormals()
  return geo
}
