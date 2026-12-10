import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useWorld } from '../store/worldStore'
import { stageFor, stages } from '../data/world'
import { gwsCourses, gwsPhaseFromXp, settlementShape, nextShipInfo, shipNames, shipTier } from '../data/rules'
import { boats, selectDomain, selectLanguage, selectSky, skyNames } from '../data/objects'
import { STOREY_METRES } from './landmarks/buildingScale'
import { landmarkHeightMetres, landmarkStages } from './Landmarks'

function Slider({label,value,max=100,min=0,onChange}:{label:string;value:number;max?:number;min?:number;onChange:(v:number)=>void}) {
  return <label className="slider"><span>{label}</span><output>{value}</output>
    <input aria-label={label} type="range" min={min} max={max} value={value} onChange={e=>onChange(e.currentTarget.valueAsNumber)}/>
  </label>
}
function Inspect({close}:{close:()=>void}){
  const w=useWorld(),s=w.selected
  if(!s) return null
  const domain=w.domains.find(d=>d.name===s.title)
  const ship=w.languages.find(l=>s.title.toLowerCase().includes(l.name.toLowerCase()))
  const skyId=skyNames.indexOf(s.title)
  const level=domain?.level??[w.math,w.reading,...w.thinking][skyId]??0
  const tier=ship?shipTier(ship):0
  const stage=ship?tier-1:stageFor(level)
  const series=domain?landmarkStages[domain.id]:ship?boats:undefined
  const value=ship?tier:level
  function change(v:number){
    if(domain) w.setDomain(domain.id,v)
    else if(ship) w.setShip(ship.id,v)
    else if(skyId===0) w.setMath(v)
    else if(skyId===1) w.setReading(v)
    else if(skyId>=2) w.setThinking(skyId-2,v)
  }
  return <motion.aside className="inspector sheet" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:8}}>
    <button className="x" onClick={close} aria-label="Close inspector">×</button>
    <span className="kicker">{domain?'Knowledge island':ship?'Language vessel':'Cognitive ability'}</span>
    <h2>{domain?.name??ship?.name??s.title}</h2>
    <div className="stage-line"><span>{ship?ship.proficiency:'Level '+level}</span><span>Stage {ship?stage+1:stage} / {ship?6:9}</span></div>
    <div className="ticks" aria-hidden="true">{stages.map((n,i)=><i key={n} className={i<=stage?'on':''}/>)}</div>
    {series&&<h3>{series[Math.min(stage,series.length-1)]}</h3>}
    {domain && <p className="next">Tinggi dari tanah ≈ {landmarkHeightMetres(domain.id, stage).toLocaleString('id-ID', {maximumFractionDigits: 1})} m
      {!domain.locked && settlementShape(level) >= 2 && gwsPhaseFromXp(w.gwsXp) > 0 && <> · Permukiman {STOREY_METRES} m per lantai</>}
    </p>}
    <Slider label={ship?'Simulate vessel tier':'Simulate level'} value={value} min={ship?1:0} max={ship?6:100} onChange={change}/>
    {ship&&<p className="next">Next · {nextShipInfo(ship).nextStep} · {shipNames[nextShipInfo(ship).nextTier-1]}{nextShipInfo(ship).sameTier?' · masih tier yang sama':''}</p>}
    {!ship&&series&&stage<series.length-1&&<p className="next">Next · {series[Math.min(stage+1,series.length-1)]} (level {stages[stage+1]})</p>}
    {!series&&<p className="next">{s.description}</p>}
  </motion.aside>
}
function Playground({close}:{close:()=>void}){
  const w=useWorld()
  const levels=[w.math,w.reading,...w.thinking]
  function setSky(i:number,v:number){ if(!i)w.setMath(v); else if(i===1)w.setReading(v); else w.setThinking(i-2,v) }
  function preset(level:number,stage:number){
    w.set({domains:w.domains.map(d=>({...d,level})),languages:w.languages.map(l=>({...l,stage})),
      math:level,reading:level,thinking:[level,level,level]})
  }
  return <motion.aside className="playground sheet" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:8}}>
    <button className="x" onClick={close} aria-label="Close playground">×</button><h2>Developer playground</h2>
    <div className="presets"><button onClick={()=>preset(1,1)}>Beginner</button><button onClick={()=>preset(32,4)}>Intermediate</button>
      <button onClick={()=>preset(70,8)}>Advanced</button><button onClick={()=>w.reset()}>Reset to Bila</button></div>
    <div className="toggles"><button aria-pressed={w.night} onClick={()=>w.set({night:!w.night})}>Night</button>
      <button aria-pressed={w.labels} onClick={()=>w.set({labels:!w.labels})}>Labels</button>
      <button aria-pressed={w.paused} onClick={()=>w.set({paused:!w.paused})}>Pause motion</button></div>
    <h3>Knowledge islands</h3>{w.domains.map(d=><Slider key={d.id} label={d.name} value={d.level} onChange={v=>w.setDomain(d.id,v)}/>)}
    <h3>Language vessels</h3>{w.languages.map(l=><Slider key={l.id} label={l.name} value={shipTier(l)} min={1} max={6} onChange={v=>w.setShip(l.id,v)}/>)}
    <h3>Peradaban · General Working Skills</h3>{gwsCourses.map(course=><Slider key={course} label={course} value={w.gwsXp[course]??0} max={10000} onChange={v=>w.setGws(course,v)}/>)}
    <h3>Sky</h3>{skyNames.map((name,i)=><Slider key={name} label={name} value={levels[i]} onChange={v=>setSky(i,v)}/>)}
  </motion.aside>
}
export function WorldHUD({overview,onFullscreen,developerOpen=false,onDeveloperChange}:{overview:()=>void;onFullscreen:()=>void;developerOpen?:boolean;onDeveloperChange?:(open:boolean)=>void}){
  const w=useWorld(),[lab,showLab]=useState(developerOpen),[index,showIndex]=useState(false)
  useEffect(()=>{if(developerOpen) showLab(true)},[developerOpen])
  const home=()=>{showIndex(false);showLab(false);overview()}
  function pick(s:NonNullable<typeof w.selected>){showIndex(false);showLab(false);w.set({selected:s})}
  return <>
    <header className="masthead"><div className="kicker">ZenLeap · Personal atlas</div><h1>Dunia Bila</h1></header>
    <nav className="tools"><button onClick={home}>Overview</button>
      <button aria-label="Toggle fullscreen" title="Fullscreen" onClick={onFullscreen}>⛶</button>
    </nav>
    <AnimatePresence>{lab?<Playground close={()=>showLab(false)} key="lab"/>:w.selected&&!index&&<Inspect close={home} key="inspector"/>}</AnimatePresence>
    {index&&<div className="index sheet"><button className="x" aria-label="Close world index" onClick={()=>showIndex(false)}>×</button>
      <h2>World index</h2><h3>Knowledge islands</h3>{w.domains.map(d=><button key={d.id} onClick={()=>pick(selectDomain(d))}>{d.name}</button>)}
      <h3>Language vessels</h3>{w.languages.map(l=><button key={l.id} onClick={()=>pick(selectLanguage(l))}>{l.name} <small>{l.proficiency}</small></button>)}
      <h3>Sky</h3>{skyNames.map((n,i)=><button key={n} onClick={()=>pick(selectSky(i,[w.math,w.reading,...w.thinking][i]))}>{n}</button>)}
    </div>}
    <footer><div className="dock"><button aria-expanded={index} onClick={()=>{showIndex(!index);showLab(false)}}>World index</button>
      <button aria-expanded={lab} onClick={()=>{showLab(!lab);showIndex(false);onDeveloperChange?.(!lab)}}>Developer playground</button></div>
      <span className="hint">Drag to orbit · Scroll to zoom</span></footer>
  </>
}
