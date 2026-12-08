import { create } from 'zustand'
import { domainSeed, languageSeed, type Domain } from '../data/world'
import { languageSpans, shipTier } from '../data/rules'
type Selected = { title:string; subtitle:string; stage:number; description:string; discoveries:string[]; target:[number,number,number] } | null
type Store = { domains:Domain[]; math:number; reading:number; thinking:[number,number,number]; languages:typeof languageSeed; gwsXp:Record<string,number>; night:boolean; labels:boolean; paused:boolean; selected:Selected; setDomain:(id:string,level:number)=>void; setMath:(v:number)=>void; setReading:(v:number)=>void; setThinking:(i:number,v:number)=>void; setShip:(id:string,stage:number)=>void; setGws:(course:string,v:number)=>void; set:(v:Partial<Store>)=>void; reset:()=>void }
const clone=()=>({domains:domainSeed.map(x=>({...x})),languages:languageSeed.map(x=>({...x}))})
export const useWorld = create<Store>((set)=>({ ...clone(), math:22,reading:46,thinking:[34,52,28],gwsXp:{},night:false,labels:false,paused:false,selected:null,
 setDomain:(id,level)=>set(s=>({domains:s.domains.map(d=>d.id===id?{...d,level,xp:level*100}:d)})),setMath:(math)=>set({math}),setReading:(reading)=>set({reading}),setThinking:(i,v)=>set(s=>({thinking:s.thinking.map((n,k)=>k===i?v:n) as [number,number,number]})),setShip:(id,tier)=>set(s=>({languages:s.languages.map(l=>{
   if(l.id!==id) return l
   const span=languageSpans[l.scale], index=Math.min(span-1,Math.max(0,Math.ceil(tier*span/6)-1))
   return {...l,index,stage:shipTier({...l,index})}
 })})),setGws:(course,v)=>set(s=>({gwsXp:{...s.gwsXp,[course]:v}})),set:(v)=>set(v),reset:()=>set({...clone(),math:22,reading:46,thinking:[34,52,28],gwsXp:{},night:false,labels:false,paused:false,selected:null}) }))
