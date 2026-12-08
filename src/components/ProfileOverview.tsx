import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useWorld } from '../store/worldStore'
import { gwsCourses, gwsLevelFromXp, gwsPhaseFromXp, settlementPhaseNames, nearestLevelUp, shipTier, xpToNextLevel } from '../data/rules'
import { findWorldCanvas, shareWorldStory } from '../lib/shareStory'

function Bar({ value, color='yellow' }: { value:number; color?:'yellow'|'green'|'mint' }) {
  return <span className={'profile-bar '+color}><i style={{ width: `${Math.min(100, Math.max(0, value))}%` }} /></span>
}

export function ProfileOverview({ children, onFullscreen, onDeveloper }: { children: ReactNode; onFullscreen:()=>void; onDeveloper:()=>void }) {
  const w=useWorld()
  const [tab,setTab]=useState<'sky'|'islands'|'civilization'|'ships'|'passport'>('sky')
  const [storyBusy,setStoryBusy]=useState(false)
  const [storyNote,setStoryNote]=useState('')
  const statsRef=useRef<HTMLElement>(null)
  useEffect(()=>{ if(statsRef.current) statsRef.current.scrollTop=0 },[])
  const critical=Math.round((w.thinking[0]+w.thinking[1]+w.thinking[2])/3)
  const closest=useMemo(()=>{
    const items=[{name:'Reading Comprehension',xp:w.reading*100},{name:'Mathematical Framework',xp:w.math*100},...w.domains.map(d=>({name:d.name,xp:d.xp}))]
    return nearestLevelUp(items)
  },[w.reading,w.math,w.domains])
  // changed by Cursor: Bagikan ke Story capture canvas dunia ke kartu 9:16
  async function shareStory(){
    if(storyBusy) return
    const canvas=findWorldCanvas()
    if(!canvas){ setStoryNote('Canvas dunia belum siap.'); return }
    setStoryBusy(true)
    setStoryNote('Menyiapkan story…')
    try{
      const result=await shareWorldStory(canvas)
      setStoryNote(result==='shared'?'Story dibagikan.':result==='cancelled'?'Dibatalkan.':'Story tersimpan. Upload ke IG/WA Story ya.')
    }catch{
      setStoryNote('Gagal buat story. Coba lagi.')
    }finally{
      setStoryBusy(false)
    }
  }
  return <section className="profile-page">
    <div className="profile-breadcrumb"><span>Home</span><b>›</b><strong>Profile</strong></div>
    <div className="profile-head">
      <div className="avatar">B</div>
      <div><h2>Nurul Salsabila (Bila) <small>✓ Terverifikasi</small></h2><p>Username: @billa</p></div>
      <button className="edit-profile">Edit profile</button>
    </div>
    <div className="profile-card">
      <div className="profile-scene" id="profile-scene-slot">{children}<button className="profile-dev-button" onClick={onDeveloper}>Developer playground</button></div>
      <aside className="profile-stats" ref={statsRef}>
        <h1>Dunia Bila</h1>
        <p className="profile-intro">Tiap skill yang lo selesaiin ngebentuk dunia ini. Bintang makin terang, pulau makin tinggi, laut makin dalam.</p>
        <div className="profile-actions"><button className="primary-action" onClick={()=>void shareStory()} disabled={storyBusy}>{storyBusy?'Menyiapkan…':'Bagikan ke Story'}</button><button>Download gambar</button><button onClick={onFullscreen}>Buka dunia penuh</button></div>
        {storyNote&&<p className="story-note">{storyNote}</p>}
        <div className="near-level"><span>Paling dekat naik level</span><b>{closest?xpToNextLevel(closest.xp):0} XP lagi, {closest?.name ?? 'semua skill'} naik ke Lv {closest?Math.floor(closest.xp/100)+1:100}</b></div>
        <nav className="profile-tabs" aria-label="Peta dunia"><button className={tab==='sky'?'active':''} onClick={()=>setTab('sky')}>Langit</button><button className={tab==='islands'?'active':''} onClick={()=>setTab('islands')}>Pulau</button><button className={tab==='civilization'?'active':''} onClick={()=>setTab('civilization')}>Peradaban</button><button className={tab==='ships'?'active':''} onClick={()=>setTab('ships')}>Kapal</button><button className={tab==='passport'?'active':''} onClick={()=>setTab('passport')}>Passport</button></nav>
        {tab==='sky'&&<section><h3 className="section-title sky-title">Langit · Peta Kemampuan</h3><div className="critical-row"><b>Rasi Critical Thinking</b><strong>Lv {critical}</strong></div>{w.thinking.map((v,i)=><div className="stat-row" key={i}><span>{['Scientific Thinking','Logical Reasoning','Analytical Thinking'][i]}</span><Bar value={v} /><strong>Lv {v}</strong></div>)}<div className="subsection">Skill dasar</div><div className="stat-row"><span>Quantitative Reasoning <em>· matahari redup</em></span><Bar value={w.math}/><strong>Lv {w.math}</strong></div><div className="stat-row"><span>Reading Comprehension <em>· bulan separuh</em></span><Bar value={w.reading}/><strong>Lv {w.reading}</strong></div></section>}
        {tab==='islands'&&<section><h3 className="section-title land-title">Pulau · Peta Realita</h3>{w.domains.map(d=><div className="stat-row" key={d.id}><span>{d.name}</span><Bar value={d.level} color="green"/><strong>Lv {d.level}</strong></div>)}<p className="muted-note">1 wilayah masih berkabut, belum ada latihannya</p></section>}
        {tab==='civilization'&&<section><h3 className="section-title land-title">Peradaban · General Working Skills</h3><div className="civilization-empty"><b>{settlementPhaseNames[gwsPhaseFromXp(w.gwsXp)]}</b><span>{gwsPhaseFromXp(w.gwsXp)?`Skala permukiman global · GWS level ${gwsLevelFromXp(w.gwsXp)}.`:'Bangunan muncul setelah course General Working Skills pertama selesai.'}</span></div>{gwsCourses.map(course=><div className="stat-row" key={course}><span>{course}</span><Bar value={Math.min(100,(w.gwsXp[course]??0)/100)} color="green"/><strong>Lv {Math.floor((w.gwsXp[course]??0)/100)}</strong></div>)}</section>}
        {tab==='ships'&&<section><h3 className="section-title ocean-title">Lautan · Bahasa</h3>{w.languages.map(l=><div className="stat-row" key={l.id}><span>{l.name} <em>· {l.scale}</em></span><Bar value={shipTier(l)*16.666} color="mint"/><strong>{l.proficiency}</strong></div>)}</section>}
        {tab==='passport'&&<section><h3 className="section-title passport-title">Passport · Wilayah dunia</h3><div className="passport-grid">{['Indonesia','Asia','Afrika','Eropa','Amerika','Oseania','Kutub'].map(region=><div className="passport-stamp" key={region}><b>?</b><span>{region}</span></div>)}</div><p className="muted-note">Stamp muncul setelah lesson pertama di wilayah tersebut.</p></section>}
        <div className="profile-bottom-space" />
      </aside>
    </div>
  </section>
}
