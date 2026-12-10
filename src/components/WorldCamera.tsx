import { useLayoutEffect, useRef, type ElementRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { MathUtils, Vector3 } from 'three'
import { useWorld } from '../store/worldStore'

const homeDirection = new Vector3(.17,.61,.92).normalize()
const viewDirection = new Vector3(.48,.42,.96).normalize()
const islandDirection = new Vector3(.19,1.12,.96).normalize()
const vesselDirection = new Vector3(.29,.44,1).normalize()
const vertical = new Vector3(0,1,0)

export function WorldCamera({reset}:{reset:number}) {
  const controls=useRef<ElementRef<typeof OrbitControls>>(null)
  const {camera,size,scene}=useThree()
  const moving=useRef(false), ready=useRef(false)
  const goal=useRef(new Vector3()), eye=useRef(new Vector3())
  const selection=useWorld(s=>s.selected)
  useLayoutEffect(()=>{
    const orbit=controls.current
    if(!orbit) return
    const aspect=size.width/size.height
    const vessel=selection && useWorld.getState().languages.find(l=>selection.title.toLowerCase().includes(l.name.toLowerCase()))
    const subject=vessel?scene.getObjectByName('vessel-'+vessel.id):undefined
    // Leave room for the compact inspector below the subject on a portrait display.
    const aim=goal.current
    if(selection) aim.set(...selection.target)
    else aim.set(0,.52,0)
    const direction=(selection?viewDirection:homeDirection).clone()
    if (selection && useWorld.getState().domains.some(d => d.name === selection.title)) {
      direction.copy(islandDirection)
    }
    if(vessel){
      if(subject){
        subject.getWorldPosition(aim)
        direction.copy(vesselDirection).applyAxisAngle(vertical,subject.rotation.y)
      }
      aim.y=.55
    }
    const fit = selection ? Math.max(vessel?3.4:3.9,(vessel?1.50:2.05)/(.36*aspect)) : Math.max(13.6,9.65/(.36*aspect))
    if(selection && aspect<1) aim.y -= .28
    if(selection && aspect>1.2) aim.addScaledVector(new Vector3(direction.z,0,-direction.x).normalize(),vessel?.28:.55)
    eye.current.copy(aim).addScaledVector(direction,fit)
    if(!ready.current){
      camera.position.copy(eye.current); orbit.target.copy(aim);orbit.update();ready.current=true
    } else moving.current=true
  },[camera,size.width,size.height,selection,reset,scene])
  useFrame((_,delta)=>{
    const orbit=controls.current
    if(!moving.current || !orbit) return
    const a=1-Math.exp(-5.5*Math.min(delta,.1))
    orbit.target.lerp(goal.current,a)
    camera.position.lerp(eye.current,a)
    orbit.update()
    if(camera.position.distanceToSquared(eye.current)<.000012) moving.current=false
  })
  return <OrbitControls ref={controls} makeDefault enableDamping dampingFactor={.095}
    onStart={()=>{moving.current=false}} enablePan={false} rotateSpeed={.64} zoomSpeed={.87}
    minPolarAngle={MathUtils.degToRad(16)} maxPolarAngle={MathUtils.degToRad(77)}
    minDistance={1.2} maxDistance={Math.max(23,size.height/size.width*25)}/>
}
