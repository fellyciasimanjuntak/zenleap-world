import type { Coast } from './islandTerrain'
import { brookPath, LANDMARK_DISTRICT, type SettlementPlot } from './settlementLayout'

type Point = [number, number]
export type SettlementRoad = { points: Point[]; widths: number[]; doorstep: boolean }
const pitch = .024
const columns = 151
const rows = 105
const normalWidth = .034
const minimumWidth = .009
const stream = brookPath()
const directions = [[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]
const length = (a:Point,b:Point) => Math.hypot(a[0]-b[0],a[1]-b[1])
const mix = (a:Point,b:Point,t:number):Point => [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]

function segmentDistance(x:number,z:number,a:Point,b:Point) {
  const dx=b[0]-a[0], dz=b[1]-a[1]
  const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz || 1)))
  return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)
}

function local(plot:SettlementPlot, x:number, z:number):Point {
  return [plot.x+Math.cos(plot.yaw)*x+Math.sin(plot.yaw)*z,
    plot.z-Math.sin(plot.yaw)*x+Math.cos(plot.yaw)*z]
}

function groundClearance(coast:Coast,x:number,z:number) {
  const distanceToShore = coast.radius(Math.atan2(z,x)) - Math.hypot(x,z)
  const aboveBeach = coast.height(x,z) - .13
  if (distanceToShore < minimumWidth || aboveBeach < minimumWidth) return 0
  const {scale,z:offset}=LANDMARK_DISTRICT
  const dx=Math.max(0,Math.abs(x)-scale)
  const dz=Math.max(0,offset-.50*scale-z,z-offset-.56*scale)
  let free=Math.min(distanceToShore,aboveBeach,Math.hypot(dx,dz)-.006)
  if (coast.id==='the-earth' && z>.48 && x<.45 && x>-.95) {
    for (const [sx,sz] of stream) free=Math.min(free,Math.hypot(x-sx,z-sz)-.059)
  }
  return free
}

function clearance(coast:Coast,obstacles:SettlementPlot[],[x,z]:Point,except?:SettlementPlot) {
  let free=groundClearance(coast,x,z)
  for (const plot of obstacles) {
    if(plot!==except) free=Math.min(free,Math.hypot(x-plot.x,z-plot.z)-plot.radius)
  }
  return free
}

function cellPoint(id:number):Point {
  return [((id%columns)-(columns-1)/2)*pitch,(Math.floor(id/columns)-(rows-1)/2)*pitch]
}
function nearestCell([x,z]:Point) {
  return Math.round(x/pitch+(columns-1)/2)+columns*Math.round(z/pitch+(rows-1)/2)
}

// Attach each entrance to the existing street at the shortest walkable cost.
// Cells next to an obstruction cost more, encouraging shared, reasonably wide lanes.
class Frontier {
  items:{id:number;cost:number}[]=[]
  add(id:number,cost:number) {
    const entry={id,cost}, heap=this.items
    let at=heap.length
    heap.push(entry)
    while (at>0) {
      const parent=(at-1)>>1
      if(heap[parent].cost<=cost)break
      heap[at]=heap[parent]; at=parent
    }
    heap[at]=entry
  }
  pop() {
    const heap=this.items, result=heap[0], last=heap.pop()!
    if(heap.length) {
      let at=0
      while(at*2+1<heap.length) {
        let child=at*2+1
        if(child+1<heap.length && heap[child+1].cost<heap[child].cost) child++
        if(heap[child].cost>=last.cost) break
        heap[at]=heap[child]; at=child
      }
      heap[at]=last
    }
    return result
  }
}

function routeToStreet(start:number,network:Set<number>,space:Float32Array) {
  const costs=new Float64Array(space.length).fill(Infinity)
  const previous=new Int32Array(space.length).fill(-1)
  const queue=new Frontier()
  costs[start]=0; queue.add(start,0)
  while(queue.items.length) {
    const {id,cost}=queue.pop()
    if(cost!==costs[id]) continue
    if(network.has(id)) {
      const path:number[]=[]
      for(let at=id;at!==-1;at=previous[at]) path.push(at)
      return path.reverse()
    }
    for(const [dx,dz] of directions) {
      const next=id+dx+dz*columns
      if(!(space[next]>=minimumWidth+pitch*.65))continue
      const step=pitch*Math.hypot(dx,dz)
      const extra=Math.max(0,(normalWidth+.014-space[next])/normalWidth)
      const nextCost=cost+step*(1+3*extra)
      if(nextCost>=costs[next])continue
      costs[next]=nextCost; previous[next]=id; queue.add(next,nextCost)
    }
  }
  return []
}

function entranceCell(plot:SettlementPlot,space:Float32Array,coast:Coast,obstacles:SettlementPlot[]) {
  const outward=local(plot,0,plot.radius+.041)
  const near=nearestCell(outward)
  let winner=-1, best=Infinity
  for(let dz=-5;dz<=5;dz++)for(let dx=-5;dx<=5;dx++) {
    const id=near+dx+dz*columns
    if(!(space[id]>=minimumWidth+pitch*.65))continue
    const point=cellPoint(id), distance=length(outward,point)
    if(distance>=best)continue
    const front=local(plot,0,.070*plot.scale)
    const vx=point[0]-plot.x,vz=point[1]-plot.z
    if(vx*Math.sin(plot.yaw)+vz*Math.cos(plot.yaw)<plot.radius*.83)continue
    let safe=true
    for(let i=1;i<=8;i++)if(clearance(coast,obstacles,mix(front,point,i/8),plot)<minimumWidth+.002)safe=false
    if(safe){best=distance;winner=id}
  }
  return winner
}

type StreetPlan = { routes:number[][]; anchor:number; obstacles:SettlementPlot[] }
const cache = new WeakMap<Coast,{lots:SettlementPlot[]; square:SettlementPlot; plan:StreetPlan}>()

function getStreetPlan(coast:Coast,lots:SettlementPlot[],square:SettlementPlot) {
  const previous=cache.get(coast)
  if(previous?.lots===lots && previous.square===square)return previous.plan
  const obstacles=[...lots,square]
  const space=new Float32Array(rows*columns)
  for(let i=0;i<space.length;i++)space[i]=clearance(coast,obstacles,cellPoint(i))
  const anchor=entranceCell(square,space,coast,obstacles)
  const network=new Set([anchor])
  const routes=lots.map(plot=>{
    const start=entranceCell(plot,space,coast,obstacles)
    if(start<0 || anchor<0)return []
    const path=routeToStreet(start,network,space)
    for(const cell of path) network.add(cell)
    return path
  })
  const plan={routes,anchor,obstacles}
  cache.set(coast,{lots,square,plan})
  return plan
}

function sampleLane(coast:Coast,obstacles:SettlementPlot[],corners:Point[],doorstep=false,except?:SettlementPlot) {
  const points:Point[]=[], widths:number[]=[]
  for(let i=1;i<corners.length;i++) {
    const steps=Math.max(1,Math.ceil(length(corners[i-1],corners[i])/.024))
    for(let n=i===1?0:1;n<=steps;n++) {
      const point=mix(corners[i-1],corners[i],n/steps)
      points.push(point)
      widths.push(Math.min(doorstep?.022:normalWidth, Math.max(.004, clearance(coast,obstacles,point,except)-.003)))
    }
  }
  return {points,widths,doorstep}
}

// String-pull short sections of the raster route; preserve every junction so a
// later dwelling meets the same physical road. Sample at terrain resolution.
function simplify(coast:Coast,obstacles:SettlementPlot[],cells:number[]) {
  const raw=cells.map(cellPoint), corners=[raw[0]]
  let i=0
  while(i<raw.length-1) {
    let end=i+1
    for(let j=i+2;j<Math.min(i+16,raw.length);j++) {
      if(length(raw[i],raw[j])>.28)break
      const steps=Math.ceil(length(raw[i],raw[j])/.014)
      let open=true
      for(let n=1;n<steps;n++) {
        if(clearance(coast,obstacles,mix(raw[i],raw[j],n/steps))<.027){open=false;break}
      }
      if(!open)break
      end=j
    }
    corners.push(raw[end]); i=end
  }
  return corners
}

export function buildSettlementRoads(coast:Coast,plots:SettlementPlot[],square:SettlementPlot|undefined|null,
  shape:number,phase:number,reserved=plots):SettlementRoad[] {
  if(!square || !plots.length || !phase)return []
  const plan=getStreetPlan(coast,reserved,square)
  const routes=plan.routes.slice(0,plots.length)
  const stops=new Set(routes.flatMap(path=>path.length ? [path[0],path[path.length-1]] : []))
  const lanes:SettlementRoad[]=[]
  routes.forEach((path,index)=>{
    if(!path.length)return
    const plot=plots[index], doorOffset=(shape===2||shape===3)?-.023:0
    const door=local(plot,doorOffset*plot.scale,.071*plot.scale)
    lanes.push(sampleLane(coast,plan.obstacles,[door,cellPoint(path[0])],true,plot))
    let from=0
    for(let i=1;i<path.length;i++)if(stops.has(path[i])) {
      lanes.push(sampleLane(coast,plan.obstacles,simplify(coast,plan.obstacles,path.slice(from,i+1))))
      from=i
    }
  })
  if(plan.anchor>=0) {
    const hasMarker=phase===4 || (phase===3 && (shape===2||shape===3))
    const gate=local(square,0,hasMarker && phase===4 ? .069*square.scale : .020*square.scale)
    lanes.push(sampleLane(coast,plan.obstacles,[gate,cellPoint(plan.anchor)],true,square))
  }
  return lanes
}

export function roadClearance(roads:SettlementRoad[],x:number,z:number) {
  let nearest=Infinity
  for(const {points,widths} of roads)for(let i=1;i<points.length;i++) {
    const distance=segmentDistance(x,z,points[i-1],points[i])-Math.max(widths[i],widths[i-1])
    nearest=Math.min(nearest,distance)
  }
  return nearest
}
