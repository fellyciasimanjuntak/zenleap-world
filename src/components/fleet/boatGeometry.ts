import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

type P = [number, number, number]
type Sail = 'spritsail' | 'gaff' | 'square'
type Spar = { x: number; height: number; width: number; sail: Sail }
type Design = { name: string; length: number; beam: number; depth: number; spars: Spar[]; details: string[] }

// Distances are in world units. Bow is +X, waterline is Y=0.
export const designs: Design[] = [
  {name:'Bamboo raft', length:.72, beam:.35, depth:.06, spars:[], details:['Lashed bamboo floats', 'Crossbeams', 'Flagstaff']},
  {name:'Rowboat', length:.87, beam:.37, depth:.20, spars:[], details:['Clinker-built hull', 'Three thwarts', 'Pair of oars']},
  {name:'Sailing dinghy', length:.96, beam:.40, depth:.22, spars:[{x:.16,height:.73,width:.44,sail:'spritsail'}], details:['Open cockpit', 'Cotton spritsail', 'Tiller']},
  {name:'Gaff sloop', length:1.03, beam:.41, depth:.24, spars:[{x:.07,height:.87,width:.53,sail:'gaff'}], details:['Gaff mainsail', 'Forestay and jib', 'Foredeck']},
  {name:'Merchant schooner', length:1.17, beam:.42, depth:.25, spars:[{x:.25,height:.77,width:.40,sail:'gaff'},{x:-.19,height:.94,width:.39,sail:'gaff'}], details:['Two gaff-rigged masts', 'Freight hatches', 'Bowsprit']},
  {name:'Trading brig', length:1.26, beam:.46, depth:.28, spars:[{x:.28,height:.91,width:.57,sail:'square'},{x:-.18,height:1.04,width:.66,sail:'square'}], details:['Square-rigged foremast and mainmast', 'Topsails', 'Raised quarterdeck']},
  {name:'Ocean clipper', length:1.44, beam:.44, depth:.29, spars:[{x:.40,height:.96,width:.56,sail:'square'},{x:0,height:1.12,width:.66,sail:'square'},{x:-.39,height:.88,width:.46,sail:'square'}], details:['Fine entry bow', 'Three masts with topgallants', 'Copper-sheathed keel']},
  {name:'Grand sailing yacht', length:1.54, beam:.50, depth:.31, spars:[{x:.42,height:.99,width:.43,sail:'gaff'},{x:0,height:1.16,width:.46,sail:'gaff'},{x:-.42,height:.90,width:.40,sail:'gaff'}], details:['Three gaff rigs', 'Mahogany deckhouse and skylights', 'Brass stanchions and rails']},
]

const timber='#875032', teak='#c28d5f', rail='#dfb987', rope='#766c58', bronze='#d6aa64'
const v=(p:P)=>new T.Vector3(...p)
type Parts = T.BufferGeometry[]

function paint(parts:Parts, g:T.BufferGeometry, pigment:string) {
  const flat = g.index ? g.toNonIndexed() : g
  if (flat !== g) g.dispose()
  // Use a single vertex-colour batch for a whole vessel (including spars, running
  // rigging, canvas and fittings), so adding deck detail costs no draw calls.
  for (const key of Object.keys(flat.attributes)) if (key!=='position' && key!=='normal') flat.deleteAttribute(key)
  if (!flat.getAttribute('normal')) flat.computeVertexNormals()
  const color=new T.Color(pigment), colors=new Float32Array(flat.getAttribute('position').count*3)
  for(let i=0;i<colors.length;i+=3) color.toArray(colors,i)
  flat.setAttribute('color',new T.BufferAttribute(colors,3)); parts.push(flat)
}

function box(parts:Parts, at:P, scale:P, color:string, yaw=0) {
  paint(parts,new T.BoxGeometry(...scale).rotateY(yaw).translate(...at),color)
}
function rod(parts:Parts, a:P, b:P, radius:number, color:string, taper=radius) {
  const start=v(a), end=v(b), axis=end.clone().sub(start)
  const length=axis.length()
  if(length<.0001) return
  const g=new T.CylinderGeometry(taper,radius,length,radius>.01?9:5,1)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize()))
  start.lerp(end,.5); g.translate(start.x,start.y,start.z)
  paint(parts,g,color)
}
function sheet(parts:Parts, nx:number, ny:number, point:(u:number,t:number)=>P, color:string) {
  const coords:number[]=[], indices:number[]=[]
  for(let j=0;j<=ny;j++) for(let i=0;i<=nx;i++) coords.push(...point(i/nx,j/ny))
  for(let j=0;j<ny;j++) for(let i=0;i<nx;i++){
    const n=j*(nx+1)+i; indices.push(n,n+1,n+nx+1,n+1,n+nx+2,n+nx+1)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(coords,3)); g.setIndex(indices); g.computeVertexNormals()
  paint(parts,g,color)
}
const mix=(a:number,b:number,t:number)=>a+(b-a)*t

function planform(t:number,beam:number) {
  // Rounded transom, fuller aft shoulders, tapered stem.
  return beam*.5*(.60*(1-t)**4 + Math.sin(Math.PI*t)**.83*(1.12-.25*t))
}
function sheer(t:number,depth:number) {
  return depth*(.49+.27*(1-t)**4+.47*t**5)
}
function hull(parts:Parts, design:Design, stage:number){
  const {length,beam,depth}=design
  const section=(t:number,h:number,side:number):P=>[
    (t-.5)*length*(.87+.13*h), mix(-depth*.48,sheer(t,depth),h),
    side*planform(t,beam)*(.08+.92*Math.sin(h*Math.PI*.5)**.88)
  ]
  const planks=stage===8?['#734432','#91583e','#97603e','#925238','#874d35','#613929']:
    ['#744434','#87543d','#a26c4b','#a66c46','#95613e','#825338']
  for(const side of [-1,1]) {
    planks.forEach((color,i)=>sheet(parts,32,2,(t,s)=>section(t,(i+s)/planks.length,side),color))
    sheet(parts,32,2,(t,s)=>{
      const [x,y,z]=section(t,.77+s*.055,side)
      return [x,y,z+side*.0018]
    },stage>=6?'#d8b878':'#ead1a1')
    sheet(parts,32,1,(t,s)=>{
      const [x,y,z]=section(t,1,side); return [x,y+.002,z-side*s*.014]
    },rail)
  }
  // Solid transom and a fine brass cutwater.
  sheet(parts,10,10,(s,h)=>{
    const [x,y,z]=section(0,h,1); return [x,y,(s*2-1)*z]
  },timber)
  rod(parts,section(.999,0,1),section(.999,1,1),.009,rail,.006)
  const deckY=stage<4?depth*.07:depth*.46
  sheet(parts,32,8,(t,s)=>{
    const y=deckY+.016*Math.abs(2*t-1)**3
    const h=(y+depth*.48)/(sheer(t,depth)+depth*.48)
    const [x,,width]=section(t,h,1)
    return [x,y,(s*2-1)*width*.986]
  },stage<4?'#8f633f':teak)
  if(stage<4) {
    for(const t of [.23,.51,.74]) box(parts,[(t-.5)*length,.094,0],[.066,.026,planform(t,beam)*1.91],rail)
  } else {
    for(let k=-2;k<=2;k++){
      const z=k*beam*.128
      for(let i=1;i<14;i++){
        const t=i/14, next=(i+1)/14
        if(Math.abs(z)+.012>Math.min(planform(t,beam),planform(next,beam))) continue
        rod(parts,[(t-.5)*length,deckY+.009,z],[(next-.5)*length,deckY+.009,z],.002,'#996a46')
      }
    }
  }
  if(stage<6) return
  const cabinX=-length*.28, floor=depth*.52
  const width=beam*.61, cabinHeight=stage===8?.133:.079
  box(parts,[cabinX,floor+cabinHeight/2,0],[length*.27,cabinHeight,width],stage===8?'#9d5834':timber)
  box(parts,[cabinX,floor+cabinHeight+.007,0],[length*.29,.024,width+.027],stage===8?'#f3dfba':teak)
  for(const side of [-1,1]) {
    for(let i=0;i<4;i++)box(parts,[cabinX+(i-1.5)*length*.06,floor+cabinHeight*.62,side*(width*.5+.002)],[.043,cabinHeight*.47,.006],'#304b55')
    if(stage===8){
      for(let j=1;j<=12;j++){
        const p=section(j/14,1,side), q=section((j+1)/14,1,side)
        rod(parts,p,[p[0],p[1]+.073,p[2]],.005,bronze)
        rod(parts,[p[0],p[1]+.073,p[2]],[q[0],q[1]+.073,q[2]],.005,bronze)
      }
    }
  }
}

function bowedSail(parts:Parts, ll:P, lr:P, ul:P, ur:P, belly:P, color:string){
  const point=(u:number,t:number):P=>{
    const bow=Math.sin(Math.PI*u)*(.3+.7*Math.sin(t*Math.PI))
    return [0,1,2].map(k=>mix(mix(ll[k],lr[k],u),mix(ul[k],ur[k],u),t)+belly[k]*bow) as P
  }
  sheet(parts,8,8,point,color)
  for(const u of [.25,.50,.75]){
    for(let j=0;j<4;j++) rod(parts,point(u,j/4),point(u,(j+1)/4),.0018,'#c5af87')
  }
}
function rig(parts:Parts,s:Spar,design:Design,stage:number){
  const y=design.depth*.52, top=y+s.height
  rod(parts,[s.x,y,0],[s.x-.025,top,0],.014,timber,.008)
  for(const side of [-1,1]) rod(parts,[s.x-.10,y,side*design.beam*.40],[s.x-.018,top-.055,0],.0035,rope)
  if(s.sail==='square'){
    const count=stage===7?3:2
    for(let j=0;j<count;j++){
      const bottom=y+.15+(s.height-.19)*j/count, head=y+.15+(s.height-.19)*(j+1)/count-.026
      const width=s.width*(1-j*.19)/2
      rod(parts,[s.x+.018,head,-width*1.07],[s.x+.018,head,width*1.07],.009,timber,.009)
      bowedSail(parts,[s.x+.05,bottom,-width*.93],[s.x+.05,bottom,width*.93],[s.x+.02,head,-width],[s.x+.02,head,width],[.085,0,0],j===0?'#eeddbb':'#fcf2d9')
    }
  } else {
    const tack:P=[s.x,y+.10,.01], clew:P=[s.x-s.width,y+.13,.09]
    const throat:P=[s.x-.02,top-(s.sail==='gaff'?.21:.045),0]
    const peak:P=[s.x-s.width*(s.sail==='gaff'?.60:.09),top-.022,.04]
    bowedSail(parts,tack,clew,throat,peak,[0,0,.065],'#f6e7c9')
    rod(parts,tack,clew,.009,timber); rod(parts,throat,peak,.007,timber)
  }
}

export function vesselGeometry(stage:number) {
  const design=designs[stage-1], parts:Parts=[]
  const {length,beam,depth,spars}=design
  if(stage===1) {
    for(let i=-3;i<=3;i++){
      const ext=length/2-.012*Math.abs(i); const z=i*.049
      rod(parts,[-ext,.006,z],[ext,.006,z],.027,i%2===0?'#b89953':'#cfaf67')
      for(const x of [-.24,0,.245])rod(parts,[x-.005,.006,z],[x+.005,.006,z],.028,'#796338')
    }
    for(const x of [-.22,.22]) rod(parts,[x,.051,-beam*.53],[x,.051,beam*.53],.018,timber)
  } else {
    hull(parts,design,stage)
    spars.forEach(s=>rig(parts,s,design,stage))
    if(stage===2){
      for(const side of [-1,1]){
        rod(parts,[-.14,.14,-side*.015],[.13,.068,side*.39],.012,timber,.010)
        const blade=new T.SphereGeometry(1,12,8).scale(.03,.012,.095).rotateY(side*.49).translate(.15,.06,side*.42)
        paint(parts,blade,teak)
      }
    }
    if(stage>=4){
      const fore=spars[0], tip:P=[length*(stage>=5?.65:.52),depth*.95,0], end:P=[fore.x-.025,depth*.52+fore.height-.05,0]
      rod(parts,[length*.29,depth*.57,0],tip,.012,timber,.008)
      rod(parts,tip,end,.004,rope)
      bowedSail(parts,[fore.x+.075,depth*.67,.015],[tip[0]-.03,tip[1]+.025,.008],end,[end[0]+.002,end[1]-.002,.002],[0,0,.038],'#fcf3dd')
    }
    if(stage===5||stage===8){
      const x=stage===8?.18:.012
      box(parts,[x,depth*.54+.028,0],[.17,.055,.14],teak)
      for(let i=-1;i<=1;i++) box(parts,[x+i*.052,depth*.54+.061,0],[.044,.01,.107],stage===8?'#78a8b2':timber)
    }
  }
  const {x,height}=ensignMount(stage)
  rod(parts,[-length*.44,stage===1?.025:depth*.40,0],[x,height+.025,0],.009,'#69442c',.006)
  const result=mergeGeometries(parts)!
  parts.forEach(g=>g.dispose()); result.computeBoundingSphere()
  return result
}

export function ensignMount(stage:number) {
  const d=designs[stage-1]
  return {x:-d.length*(stage>=5?.66:.49), height:stage<=2?.41:d.depth*.85+.37}
}
