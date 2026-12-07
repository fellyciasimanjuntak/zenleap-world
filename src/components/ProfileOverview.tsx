import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import { useWorld } from '../store/worldStore'

function Bar({ value, color='yellow' }: { value:number; color?:'yellow'|'green'|'mint' }) {
  return <span className={'profile-bar '+color}><i style={{ width: `${Math.min(100, Math.max(0, value))}%` }} /></span>
}

export function ProfileOverview({ children, onFullscreen }: { children: ReactNode; onFullscreen:()=>void }) {
  const w=useWorld()
  const statsRef=useRef<HTMLElement>(null)
  useEffect(()=>{ if(statsRef.current) statsRef.current.scrollTop=0 },[])
  const critical=Math.round((w.thinking[0]+w.thinking[1]+w.thinking[2])/3)
  const closest=useMemo(()=>{
    const items: [string, number][]=[['Reading Comprehension',w.reading],['Mathematical Framework',w.math],...w.domains.map(d=>[d.name,d.level] as [string,number])]
    return items.sort((a,b)=>a[1]-b[1])[0]
  },[w.reading,w.math,w.domains])
  return <section className="profile-page">
    <div className="profile-breadcrumb"><span>Home</span><b>›</b><strong>Profile</strong></div>
    <div className="profile-head">
      <div className="avatar">B</div>
      <div><h2>Nurul Salsabila (Bila) <small>✓ Terverifikasi</small></h2><p>Username: @billa</p></div>
      <button className="edit-profile">Edit profile</button>
    </div>
    <div className="profile-card">
      <div className="profile-scene" id="profile-scene-slot">{children}</div>
      <aside className="profile-stats" ref={statsRef}>
        <h1>Dunia Bila</h1>
        <p className="profile-intro">Tiap skill yang lo selesaiin ngebentuk dunia ini. Bintang makin terang, pulau makin tinggi, laut makin dalam.</p>
        <div className="profile-actions"><button className="primary-action">Bagikan ke Story</button><button>Download gambar</button><button onClick={onFullscreen}>Buka dunia penuh</button></div>
        <div className="near-level"><span>Paling dekat naik level</span><b>{Math.max(0,40-((closest?.[1]??0)%5))} XP lagi, {closest?.[0]} naik ke Lv {(closest?.[1]??0)+1}</b></div>
        <h3 className="section-title sky-title">Langit · Peta Kemampuan</h3>
        <div className="critical-row"><b>Rasi Critical Thinking</b><strong>Lv {critical}</strong></div>
        {w.thinking.map((v,i)=><div className="stat-row" key={i}><span>{['Scientific Thinking','Logical Reasoning','Analytical Thinking'][i]}</span><Bar value={v} /><strong>Lv {v}</strong></div>)}
        <div className="subsection">Skill dasar</div>
        <div className="stat-row"><span>Quantitative Reasoning <em>· matahari redup</em></span><Bar value={w.math}/><strong>Lv {w.math}</strong></div>
        <div className="stat-row"><span>Reading Comprehension <em>· bulan separuh</em></span><Bar value={w.reading}/><strong>Lv {w.reading}</strong></div>
        <h3 className="section-title land-title">Pulau · Peta Realita</h3>
        {w.domains.map(d=><div className="stat-row" key={d.id}><span>{d.name}</span><Bar value={d.level} color="green"/><strong>Lv {d.level}</strong></div>)}
        <p className="muted-note">1 wilayah masih berkabut, belum ada latihannya</p>
        <h3 className="section-title ocean-title">Lautan · Bahasa</h3>
        {w.languages.map(l=><div className="stat-row" key={l.id}><span>{l.name}</span><Bar value={l.stage*12.5} color="mint"/><strong>{l.proficiency}</strong></div>)}
        <div className="profile-bottom-space" />
      </aside>
    </div>
  </section>
}
