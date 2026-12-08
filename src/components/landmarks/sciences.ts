import { Miniature, colonnade, house, p, rock, rotunda, stoneBase, type XYZ } from './miniature'
import type { Unlock } from './civilizations'

export const millLocation: XYZ = [.16,.251,.224]
export function millRotor(m: Miniature) {
  for (const z of [-.026,.026]) {
    m.part('hoop',[0,0,z],[.204,.204,.204],p.timber)
    for (let i=0;i<8;i++) {
      const a = i*Math.PI/4
      m.beam([0,0,z],[Math.cos(a)*.203,Math.sin(a)*.203,z],.009,p.cedar)
    }
  }
  for (let i=0;i<14;i++) {
    const a=i*Math.PI/7
    m.part('block',[Math.cos(a)*.208,Math.sin(a)*.208,0],[.041,.018,.088],p.brass,[0,0,a])
  }
  m.beam([0,0,-.077],[0,0,.077],.031,p.copper)
}

export const matter: Unlock[] = [
  {name:'Mineral survey', build(m) {
    for (let i=0;i<5;i++) {
      const a=i*2.4
      rock(m,[-.73+Math.cos(a)*.13,.062,-.18+Math.sin(a)*.10],
        [.13-i*.008,.095+i*.006,.091],['#86736c','#c19969','#747b7c'][i%3])
    }
  }},
  {name:'Crystal beds', build(m) {
    m.at(-.63,0,.22,.13, () => {
      rock(m,[0,.04,0],[.19,.06,.14],p.foot)
      for(let i=0;i<5;i++) {
        const a=i*2.4, h=.18+(i%3)*.07
        const x=Math.cos(a)*.088,z=Math.sin(a)*.075
        m.part('drum',[x,h/2+.039,z],[.039,h,.039],i%2 ? p.glass : p.patinaLight,[.08*Math.cos(a),a,.1*Math.sin(a)])
        m.part('crystal',[x,h+.059,z],[.04,.063,.04],p.glassLight)
      }
    })
  }},
  {name:'Beam crane and pulley', build(m) {
    m.at(-.25,0,.19,-.12, () => {
      m.box(0,.029,0,.22,.057,.17,p.masonry)
      for(const z of [-.061,.061]) {
        m.beam([-.08,.047,z],[0,.38,z],.02,p.cedar)
        m.beam([.08,.047,z],[0,.38,z],.02,p.cedar)
      }
      m.beam([-.14,.31,0],[.15,.46,0],.021,p.timber)
      m.part('hoop',[.11,.40,0],[.048,.048,.048],p.brass)
      m.beam([.143,.40,.008],[.143,.178,.008],.006,p.copper)
      m.box(.143,.146,.008,.058,.056,.064,p.foot)
    })
  }},
  {name:'Waterwheel engine house', build(m) {
    m.at(.16,0,-.02,0, () => {
      house(m,.40,.36,.32,p.tile,'#d1ad85')
      m.box(0,.26,.183,.146,.115,.057,p.cedar)
      m.beam([0,.251,.156],[0,.251,.266],.03,p.timber)
    })
  }},
  {name:'Optical instrument terrace', build(m) {
    m.at(.65,0,.225,.36, () => {
      stoneBase(m,.30,.20)
      m.post(0,.136,0,.057,.159,p.masonry)
      m.part('hoop',[0,.27,0],[.117,.117,.117],p.brass,[.07,.43,0])
      m.part('sphere',[0,.27,0],[.099,.101,.018],p.glass,[.07,.43,0])
      m.part('crystal',[-.095,.103,.056],[.031,.09,.031],p.glassLight)
    })
  }},
  {name:'Copper induction works', build(m) {
    m.at(-.26,0,-.264,-.16, () => {
      house(m,.39,.258,.27,p.patina,'#c5886c')
      m.part('taper',[-.12,.35,-.04],[.048,.70,.048],p.clay)
      for(let j=0;j<5;j++) m.post(-.12,.14+j*.128,-.04,.048-j*.002,.021,p.masonry)
      m.post(.134,.26,-.01,.05,.43,p.dark)
      for(let i=0;i<9;i++) m.post(.134,.19+i*.031,-.01,.065,.015,p.copper)
      m.part('sphere',[.134,.50,-.01],[.049,.049,.049],p.brass)
    })
  }},
  {name:'Molecular observatory', build(m) {
    m.at(.53,0,-.24,0, () => {
      m.post(0,.04,0,.21,.083,p.masonry)
      m.at(0,.077,0,0,() => rotunda(m,.158,.302))
      const points: XYZ[] = [[0,.61,0],[-.092,.703,-.028],[.104,.68,.06],[.027,.738,.028]]
      for(const point of points.slice(1)) m.beam(points[0],point,.014,p.brass)
      points.forEach((point,i) => m.part('sphere',point,i? [.034,.034,.034] : [.045,.045,.045],i ? p.patinaLight : p.copper))
    })
  }},
  {name:'Integrated science galleries', build(m) {
    m.at(.014,0,-.395,0, () => {
      m.box(0,.124,0,.80,.052,.118,p.limestone)
      for(let i=0;i<7;i++) {
        const x=-.368+i*.123
        m.post(x,.068,0,.021,.137,p.foot)
        m.post(x,.221,0,.011,.17,p.timber)
      }
      m.box(0,.317,0,.82,.032,.147,p.patina)
    })
  }},
]

function plinth(m: Miniature, r = .136) {
  m.post(0,.028,0,r,.06,p.masonry)
  m.post(0,.072,0,r*.89,.038,p.chalk)
  m.post(0,.106,0,r*.74,.039,p.limestone)
}

export const humanLife: Unlock[] = [
  {name:'Cell exhibit', build(m) {
    m.at(-.66,0,.12,0, () => {
      plinth(m,.176)
      m.part('sphere',[0,.22,0],[.12,.11,.12],p.patinaLight)
      m.part('sphere',[.035,.24,.089],[.053,.049,.052],p.coral)
      for(let i=0;i<5;i++) {
        const a=i*Math.PI*2/5
        m.part('sphere',[Math.sin(a)*.084,.26,Math.cos(a)*.084],[.018,.018,.018],p.glassLight)
      }
    })
  }},
  {name:'Skeletal study pavilion', build(m) {
    m.at(-.30,0,-.16,-.17, () => {
      plinth(m,.172)
      m.beam([0,.12,0],[.014,.48,0],.014,p.brass)
      for(let i=0;i<5;i++) {
        const y=.244+i*.047
        m.part('hoop',[0,y,0],[.052+i*.009,.031+i*.004,.064],p.chalk,[1.10,.1,0])
      }
      m.part('sphere',[.015,.50,0],[.05,.059,.048],p.chalk)
    })
  }},
  {name:'Metabolic pathway exhibit', build(m) {
    m.at(-.12,0,.26,-.24, () => {
      stoneBase(m,.22,.17)
      m.box(0,.19,0,.187,.245,.037,p.patina)
      m.ridge([[-.055,.267,.025],[.05,.248,.025],[.048,.213,.025],[-.044,.194,.025],
        [-.04,.152,.025],[.05,.142,.025]],.013,p.brass)
    })
  }},
  {name:'Cardiopulmonary gallery', build(m) {
    m.at(.40,0,-.23,.12,() => {
      stoneBase(m,.43,.27)
      colonnade(m,.33,.275,-.103,4)
      m.box(0,.407,-.101,.441,.038,.112,p.patina)
      for(const side of [-1,1]) {
        m.part('sphere',[side*.065,.228,0],[.048,.091,.048],p.coral,[0,0,side*.22])
        m.beam([0,.364,0],[side*.058,.245,0],.012,p.copper)
      }
      m.part('sphere',[.012,.163,.038],[.042,.052,.036],p.clay)
    })
  }},
  {name:'Immune and endocrine exhibits', build(m) {
    m.at(.73,0,.185,0, () => {
      plinth(m,.125)
      m.beam([0,.12,0],[0,.285,0],.02,p.copper)
      for(const side of [-1,1]) m.beam([0,.26,0],[side*.075,.378,.012],.021,p.brass)
      m.part('sphere',[0,.431,0],[.054,.054,.054],p.patina)
    })
  }},
  {name:'Double helix atrium', build(m) {
    m.at(.224,0,.216,.07, () => {
      plinth(m,.19)
      const n=26
      const strand = (i:number,off:number): XYZ => {
        const a=i/n*Math.PI*3.7 + off
        return [.102*Math.cos(a),.15+.61*i/n,.102*Math.sin(a)]
      }
      for(const offset of [0, Math.PI]) m.ridge(Array.from({length:n+1},(_,i)=>strand(i,offset)),.017,offset ? p.patina : p.copper)
      for(let i=0;i<=n;i+=2) m.beam(strand(i,0),strand(i,Math.PI),.011,i%4 ? p.brass : p.limestoneLight)
    })
  }},
  {name:'Neuroscience rotunda', build(m) {
    m.at(-.68,0,-.263,0, () => {
      rotunda(m,.139,.227)
      for(const side of [-1,1]) {
        m.part('stone',[side*.031,.418,0],[.047,.059,.068],p.coral)
      }
    })
  }},
  {name:'Connected medical colonnade', build(m) {
    m.at(-.007,0,-.396,.032,() => {
      stoneBase(m,.92,.094)
      colonnade(m,.818,.221,0,8)
      m.box(0,.366,0,.948,.037,.149,p.patina)
    })
    // Sea-facing recovery pavilion on stilts — the island's advanced waterfront wing.
    m.at(.35,-.12,1.55,.25,() => {
      for(const x of [-.14,.14]) for(const z of [-.12,.1,.32,.52]) m.post(x,-.2,z,.016,.48,p.timber)
      m.box(0,.12,.2,.32,.045,.72,p.cedar)
      m.box(0,.24,.2,.28,.18,.66,p.glassLight)
      m.box(0,.36,.2,.34,.035,.72,p.patina)
      m.part('sphere',[0,.2,.52],[.06,.04,.06],p.coral)
      for(let i=0;i<4;i++) m.box(-.09+i*.06,.2,.48,.03,.12,.012,p.chalk)
    })
  }},
]
