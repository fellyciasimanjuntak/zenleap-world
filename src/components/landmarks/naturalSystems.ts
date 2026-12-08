import { house, Miniature, p, rock, rotunda, stoneBase, type XYZ } from './miniature'
import type { Unlock } from './civilizations'

function boardwalk(m: Miniature, length: number, width: number) {
  const planks = Math.ceil(length/.045)
  for(let i=0;i<planks;i++) {
    m.box(-length/2+(i+.5)*length/planks,.083,0,length/planks-.004,.026,width,i%3 ? p.cedar : '#ac835f')
  }
  for(const x of [-length*.44,0,length*.44]) {
    for(const z of [-width*.41,width*.41]) m.post(x,.084,z,.010,.16,p.timber)
  }
  m.beam([-length*.44,.153,-width*.41],[length*.44,.153,-width*.41],.007,p.timber)
}

export const earth: Unlock[] = [
  {name:'Exposed sediment beds', build(m) {
    m.at(-.64,0,-.20,.29,() => {
      for(let i=0;i<5;i++) {
        m.part('stone',[i*.009,.041+i*.034,0],[.216-i*.016,.045,.122-i*.009],
          ['#a87960','#d2a875','#8f7769','#e1c694','#a9896f'][i],[.01,.17,-.002])
      }
    })
  }},
  {name:'Topographic survey camp', build(m) {
    m.at(-.27,0,.19,-.17,() => {
      m.at(0,0,0,0,() => house(m,.33,.24,.17,p.patina,'#d9be8d'),.82)
      for(let i=0;i<3;i++) {
        const a=i*Math.PI*2/3
        m.beam([.264+Math.cos(a)*.07,.014,.071+Math.sin(a)*.07],[.264,.235,.071],.012,p.cedar)
      }
      m.beam([.218,.245,.069],[.31,.263,.074],.021,p.brass)
    })
  }},
  {name:'Tide pier into the sea', build(m) {
    // High +Z lands near the southern shore after LANDMARK_DISTRICT scale/offset.
    m.at(.15,-.12,1.55,0,() => {
      for(let i=0;i<14;i++) m.box(0,.06,i*.055-.35,.2,.035,.05,i%2?p.cedar:'#8a6540')
      for(const z of [-.32,-.1,.12,.34]) {
        for(const x of [-.08,.08]) m.post(x,-.2,z,.016,.42,p.timber)
      }
      m.box(0,.12,.42,.16,.06,.14,p.cedar)
      m.post(0,.28,.42,.025,.28,p.limestoneLight)
      for(let i=0;i<5;i++) m.box(0,.18+i*.04,.44,.035,.01,.016,p.clay)
      m.part('sphere',[0,.05,.55],[.06,.025,.07],p.water)
    })
  }},
  {name:'Volcanic cone observatory', build(m) {
    m.at(.55,0,-.05,.15,() => {
      // Broad stratified cone — readable as a volcano from overview distance.
      for(let i=0;i<6;i++) {
        const t=i/5, r=.34-t*.22, y=.05+i*.11
        m.part('drum',[0,y,0],[r,.12,r],
          ['#7a4a38','#8f553f','#a45f44','#6a3d32','#4a2c28','#2e1e1c'][i])
      }
      m.part('peak',[0,.78,0],[.14,.22,.14],'#241818')
      m.part('dome',[0,.72,0],[.09,.05,.09],'#1a1210')
      m.part('sphere',[0,.78,0],[.07,.045,.07],p.coral)
      m.part('crystal',[0,.9,0],[.045,.16,.045],'#e49368')
      m.part('crystal',[.04,.86,-.03],[.028,.1,.028],p.mustard)
      rock(m,[-.28,.04,.18],[.1,.06,.08],'#6a4538')
      rock(m,[.26,.03,.14],[.09,.05,.07],'#8a5540')
      m.at(-.32,0,.22,0,() => {
        stoneBase(m,.18,.14)
        m.box(0,.14,0,.16,.16,.12,p.slate)
        m.box(0,.22,.065,.05,.06,.02,p.glass)
      })
    })
  }},
  {name:'Planetary globe pavilion', build(m) {
    m.at(-.72,0,.05,.15,() => {
      stoneBase(m,.42,.34)
      m.post(0,.09,0,.14,.07,p.masonry)
      for(let i=0;i<8;i++) {
        const a=i*Math.PI/4
        m.beam([Math.cos(a)*.2,.02,Math.sin(a)*.2],[0,.26,0],.01,p.brass)
      }
      // Oversized globe so it reads from overview distance.
      m.part('sphere',[0,.48,0],[.2,.2,.2],'#2f6f84')
      m.part('sphere',[0,.52,.05],[.14,.12,.1],'#4f9a62')
      m.part('sphere',[-.07,.46,-.04],[.09,.07,.07],'#c8b070')
      m.part('sphere',[.08,.5,.02],[.05,.04,.06],'#d9c49a')
      m.part('hoop',[0,.48,0],[.22,.22,.22],p.brass,[.35,0,.15])
      m.part('hoop',[0,.48,0],[.22,.22,.22],p.copper,[1.15,.55,0])
      m.post(0,.7,0,.018,.05,p.brass)
    })
  }},
  {name:'Geology sampling station', build(m) {
    m.at(.42,0,-.23,-.11,() => {
      stoneBase(m,.31,.21)
      for(let i=0;i<4;i++) {
        const h=.24+i*.08
        m.part('drum',[-.099+i*.062,h/2+.067,0],[.037,h,.037],['#be8461','#cda16f','#9f8d7d','#e0c8a7'][i])
        m.post(-.099+i*.062,h+.05,0,.039,.016,p.chalk)
      }
    })
  }},
  {name:'Weather mast', build(m) {
    m.at(-.465,0,-.25,.12,() => {
      m.post(0,.04,0,.086,.082,p.masonry)
      m.part('taper',[0,.35,0],[.026,.611,.026],p.chalk)
      for(let i=0;i<3;i++) {
        const a=i*Math.PI*2/3
        const point: XYZ = [Math.cos(a)*.102,.654,Math.sin(a)*.102]
        m.beam([0,.654,0],point,.009,p.copper)
        m.part('dome',point,[.038,.032,.037],p.brass,[Math.PI/2,a,0])
        m.beam([0,.49,0],[Math.cos(a)*.12,.016,Math.sin(a)*.12],.004,p.masonry)
      }
    })
  }},
  {name:'Cliffside earth systems institute', build(m) {
    m.at(-.04,0,-.28,-.1,() => {
      house(m,.46,.244,.35,p.slate,p.chalk)
      m.at(.19,.305,-.023,0,() => rotunda(m,.093,.133))
    },.80)
    // Glass wing on stilts reaching the southern waterline.
    m.at(.2,-.14,1.62,.2,() => {
      for(const x of [-.14,.14]) for(const z of [-.12,.08,.32,.52]) m.post(x,-.22,z,.018,.5,p.timber)
      m.box(0,.12,.2,.32,.05,.72,p.cedar)
      m.box(0,.26,.2,.28,.2,.66,p.glass)
      m.box(0,.38,.2,.34,.04,.72,p.patina)
      m.part('sphere',[0,.18,.55],[.08,.04,.09],p.water)
      for(let i=0;i<5;i++) m.box(-.1+i*.05,.22,.48,.025,.14,.012,p.chalk)
    })
  }}
]

function specimen(m: Miniature, x: number, z: number, height: number, hue: string) {
  m.at(x,0,z,x*1.8,() => {
    m.beam([0,.025,0],[0,height,0],.007,'#506d48')
    for(let i=0;i<7;i++){
      const a=i*2.40
      m.part('pebble',[Math.sin(a)*.031,height*(.3+i*.086),Math.cos(a)*.031],[.021,.049,.015],
        hue,[.50,a,.53])
    }
  })
}

export const ecology: Unlock[] = [
  {name:'Microbial pool margin', build(m) {
    m.at(-.72,0,-.06,.2,() => {
      for(let i=0;i<8;i++) {
        const a=i*2.4
        rock(m,[Math.cos(a)*.104,.022,Math.sin(a)*.074],[.062,.028,.047],
          i%2 ? '#819552' : '#598172')
      }
    })
  }},
  {name:'Cell sampling platform', build(m) {
    m.at(-.35,0,-.165,-.25,() => {
      boardwalk(m,.316,.158)
      m.post(.072,.135,0,.056,.08,p.foot)
      m.part('sphere',[.072,.189,0],[.045,.036,.045],p.glassLight)
    })
  }},
  {name:'Aquatic plant nursery', build(m) {
    m.at(.33,0,.16,.17,() => {
      for(let i=0;i<4;i++) {
        const z=-.098+i*.065
        m.box(0,.034,z,.291,.046,.056,'#6c9b84')
        m.box(0,.047,z-.026,.315,.036,.013,p.cedar)
        specimen(m,-.061+i*.037,z,.098+i*.013,'#65a279')
      }
      for(const side of [-1,1]) m.box(side*.151,.05,0,.018,.059,.273,p.cedar)
    })
  }},
  {name:'Fern study shelter', build(m) {
    m.at(-.25,0,.20,-.20,() => {
      house(m,.414,.269,.22,'#538774','#cfb58d')
      m.part('block',[0,.232,.18],[.424,.023,.132],p.canvas,[.17,0,0])
      for(const x of [-.181,.181]) m.post(x,.128,.227,.013,.236,p.timber)
      specimen(m,-.27,.029,.238,'#4e845b')
    })
  }},
  {name:'Canopy observation tower', build(m) {
    m.at(.65,0,-.237,-.27,() => {
      for(const x of [-.068,.068]) for(const z of [-.067,.067]) {
        m.beam([x*1.25,.005,z*1.25],[x,.49,z],.017,p.timber)
      }
      m.beam([-.08,.055,.083],[.068,.364,.068],.009,p.cedar)
      m.beam([.08,.055,.083],[-.068,.364,.068],.009,p.cedar)
      m.box(0,.364,0,.22,.032,.21,p.cedar)
      m.part('peak',[0,.51,0],[.171,.14,.171],p.patina)
    })
  }},
  {name:'Pollinator beds and apiary', build(m) {
    m.at(.718,0,.181,0,() => {
      for(let i=0;i<3;i++) {
        m.box(-.09,.074+i*.048,0,.119,.043,.119,i%2 ? p.mustard : p.canvas)
      }
      m.box(-.09,.202,0,.145,.021,.147,p.slate)
      for(let i=0;i<7;i++){
        const x=.073+Math.sin(i*2.4)*.092, z=Math.cos(i*2.4)*.078
        specimen(m,x,z,.106,'#64966b')
        m.part('sphere',[x,.111,z],[.027,.023,.027],i%2 ? p.mustard : p.coral)
      }
    })
  }},
  {name:'Linked habitat boardwalks', build(m) {
    m.at(.03,0,-.24,.055,() => boardwalk(m,.63,.106))
    m.at(.38,0,-.18,-.385,() => boardwalk(m,.26,.106))
    // Seaward spur that steps off the marsh into open water.
    m.at(.1,-.1,1.5,.05,() => {
      for(let i=0;i<12;i++) m.box(0,.05,i*.05-.28,.18,.03,.045,i%2?p.cedar:'#7a5a38')
      for(const z of [-.24,-.02,.2,.4]) for(const x of [-.07,.07]) m.post(x,-.18,z,.012,.4,p.timber)
      m.part('sphere',[0,.04,.48],[.05,.02,.06],p.water)
      specimen(m,-.09,.3,.12,'#4e845b')
      specimen(m,.08,.22,.1,'#65a279')
    })
  }},
  {name:'Botanical conservatory', build(m) {
    m.at(-.675,0,.223,.25,() => {
      stoneBase(m,.342,.224)
      m.box(0,.147,0,.335,.175,.212,p.glass)
      m.part('dome',[0,.233,0],[.194,.145,.136],p.glassLight)
      for(let i=0;i<5;i++) {
        m.box(-.153+i*.077,.146,.109,.013,.181,.014,p.chalk)
      }
      m.box(0,.23,0,.372,.024,.245,p.patina)
      m.box(0,.148,.119,.06,.128,.016,p.patina)
    })
  }},
]
