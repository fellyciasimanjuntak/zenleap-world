export const stages = [0, 5, 10, 20, 30, 40, 50, 65]
export const stageFor = (level: number) => Math.max(0, stages.filter((n) => level >= n).length - 1)
export const stageName = (stage: number) => ['Seed', 'Awakening', 'Growing', 'Flourishing', 'Advanced', 'Masterful', 'Exceptional', 'Zenith'][stage]
export type Domain = { id: string; name: string; level: number; position: [number, number, number]; color: string; accent: string; description: string; discoveries: string[] }
export const domainSeed: Domain[] = [
  { id:'matter-energy',name:'Matter & Energy',level:64,position:[-4.8,0,-1.3],color:'#a65b32',accent:'#f4ba55',description:'Physical phenomena, scientific mechanisms, and the materials that shape our world.',discoveries:['crystals','mechanical wheels','turbines','optics','electrical coils','molecular structures'] },
  { id:'the-earth',name:'The Earth',level:18,position:[-1.5,0,2.4],color:'#7b8f54',accent:'#b9d7b5',description:'Geological, atmospheric, and hydrological systems in motion.',discoveries:['soil','hills','valleys'] },
  { id:'life-on-earth',name:'Life on Earth',level:27,position:[2.25,0,1.85],color:'#397252',accent:'#9bc26b',description:'Biodiversity, evolution, ecology, and connected habitats.',discoveries:['primordial pools','cellular life','marine vegetation','ferns'] },
  { id:'human-life',name:'Human Life',level:47,position:[4.7,0,-.25],color:'#9c7658',accent:'#e2c18a',description:'An open-air exhibition of biology, physiology, and behaviour.',discoveries:['cell model','skeletal sculpture','metabolism','heart and lungs','immune systems'] },
  { id:'human-history',name:'Human History',level:9,position:[1.25,0,-2.75],color:'#8d6846',accent:'#d3a861',description:'A living historical timeline of many civilizations and changes.',discoveries:['prehistoric cave','stone tools'] },
  { id:'human-society',name:'Human Society',level:3,position:[-2.35,0,-3.1],color:'#748873',accent:'#c8b070',description:'The institutions and shared systems that help societies operate.',discoveries:['communal settlement'] },
]
export type Language = {id:string;name:string;flag:string;proficiency:string;stage:number;progress:number;position:[number,number,number]}
export const languageSeed: Language[] = [
  {id:'en',name:'English',flag:'GB',proficiency:'B1',stage:3,progress:.7,position:[-1.8,.04,-.4]},
  {id:'de',name:'German',flag:'DE',proficiency:'A2',stage:2,progress:.4,position:[1.1,0,-.4]},
  {id:'ja',name:'Japanese',flag:'JP',proficiency:'N4',stage:2,progress:.6,position:[.7,0,4.2]},
  {id:'zh',name:'Mandarin',flag:'CN',proficiency:'HSK 3',stage:3,progress:.3,position:[2.6,0,4.1]},
  {id:'es',name:'Spanish',flag:'ES',proficiency:'A2',stage:2,progress:.2,position:[-4.6,0,2.5]},
]
