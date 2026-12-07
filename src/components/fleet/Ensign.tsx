import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { useWorld } from '../../store/worldStore'
import { ensignMount } from './boatGeometry'

function star(ctx:CanvasRenderingContext2D,x:number,y:number,r:number,angle:number) {
  ctx.beginPath()
  for(let i=0;i<10;i++){
    const a=angle+i*Math.PI/5, radius=i%2===0?r:r*.381966
    const px=x+radius*Math.cos(a),py=y+radius*Math.sin(a)
    if(i===0) ctx.moveTo(px,py); else ctx.lineTo(px,py)
  }
  ctx.closePath(); ctx.fill()
}

function flagMap(code:string) {
  const aspect=code==='GB'?2:code==='DE'?5/3:1.5
  const canvas=document.createElement('canvas')
  canvas.height=192; canvas.width=Math.round(aspect*canvas.height)
  const ctx=canvas.getContext('2d')!
  // Work in flag-height units, so the markings keep their proportions on
  // canvases of different widths. Ensign and vessel are interchangeable.
  ctx.scale(canvas.height,canvas.height)
  const stripe=(color:string,y:number,h:number)=>{
    ctx.fillStyle=color; ctx.fillRect(0,y,aspect,h)
  }
  if(code==='GB'){
    stripe('#012169',0,1)
    const line=(x:number,y:number,xx:number,yy:number,w:number,c:string)=>{
      ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(xx,yy);ctx.stroke()
    }
    line(-.1,-.05,2.1,1.05,.2,'white');line(-.1,1.05,2.1,-.05,.2,'white')
    // Offset St Patrick's saltire counterchanges at the centre of the flag.
    ctx.save();ctx.beginPath();ctx.rect(0,0,1,1);ctx.clip()
    line(-.1,-.014,1.2,.636,.0667,'#C8102E');line(-.1,1.014,1.2,.364,.0667,'#C8102E');ctx.restore()
    ctx.save();ctx.beginPath();ctx.rect(1,0,1,1);ctx.clip()
    line(.8,.364,2.1,1.014,.0667,'#C8102E');line(.8,.636,2.1,-.014,.0667,'#C8102E');ctx.restore()
    stripe('white',1/3,1/3);ctx.fillRect(5/6,0,1/3,1)
    stripe('#C8102E',.4,.2);ctx.fillRect(.9,0,.2,1)
  } else if(code==='CN'){
    stripe('#EE1C25',0,1);ctx.fillStyle='#FFDE00'
    star(ctx,.25,.25,.15,-Math.PI/2)
    for(const [x,y] of [[.5,.1],[.6,.2],[.6,.35],[.5,.45]])star(ctx,x,y,.05,Math.atan2(.25-y,.25-x))
  } else if(code==='JP'){
    stripe('#ffffff',0,1);ctx.fillStyle='#BC002D';ctx.beginPath();ctx.arc(aspect/2,.5,.30,0,Math.PI*2);ctx.fill()
  } else if(code==='DE'){
    stripe('#000000',0,1);stripe('#DD0000',1/3,2/3);stripe('#FFCC00',2/3,1/3)
  } else {
    // Spanish civil flag (the uncharged red–yellow–red variant flown at sea).
    stripe('#AA151B',0,1);stripe('#F1BF00',.25,.5)
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace; map.anisotropy=4
  return {map,aspect}
}

export function Ensign({code,stage}:{code:string;stage:number}){
  const group=useRef<T.Group>(null)
  const time=useRef(0), view=useMemo(()=>new T.Vector3(),[])
  const {map,aspect}=useMemo(()=>flagMap(code),[code])
  const width=.36+stage*.012, height=width/aspect
  const cloth=useMemo(()=>{
    const g=new T.PlaneGeometry(width,height,16,4)
    // Cloth extends toward the stern, with the hoist at local X=0.
    g.translate(-width/2,-height/2,0)
    const uv=g.attributes.uv
    for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i))
    return g
  },[width,height])
  useEffect(()=>()=>map.dispose(),[map])
  useEffect(()=>()=>cloth.dispose(),[cloth])
  useFrame(({camera},delta)=>{
    if(!group.current?.parent) return
    camera.getWorldPosition(view)
    group.current.parent.worldToLocal(view)
    const mount=ensignMount(stage)
    // A swivelling gaff keeps the fabric legible when orbiting broadside or
    // along the keel. The hoist stays fixed to the physical aft staff.
    const yaw=Math.atan2(view.x-mount.x,view.z)
    const targetYaw=Math.atan2(Math.sin(2*yaw),Math.cos(2*yaw))/2
    group.current.rotation.y=T.MathUtils.damp(group.current.rotation.y,targetYaw,8,Math.min(.1,delta))
    if(!useWorld.getState().paused) time.current+=Math.min(delta,.08)
    const p=cloth.attributes.position
    for(let i=0;i<p.count;i++){
      const u=-p.getX(i)/width
      p.setZ(i,u*(.022*Math.sin(8*u-1.85*time.current)+.009*Math.sin(15*u-time.current)))
    }
    p.needsUpdate=true
  })
  const mount=ensignMount(stage)
  return <group position={[mount.x,mount.height,0]} ref={group}>
    <mesh geometry={cloth}><meshBasicMaterial map={map} side={T.DoubleSide} toneMapped={false}/></mesh>
  </group>
}
