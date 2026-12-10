import { house, Miniature, p, rock, rotunda, stoneBase, type XYZ } from './miniature'
import { LANDMARK_DOOR } from './buildingScale'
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
  {name:'River gauge and footbridge', build(m) {
    m.at(.208,0,.17,-.36,() => {
      boardwalk(m,.412,.116)
      // Piles reach the tidal bed below the raised deck.
      for (const x of [-.18, 0, .18]) for (const z of [-.047, .047]) {
        m.post(x,-.174,z,.010,.506,p.timber)
      }
      m.post(.174,.008,-.075,.015,.800,p.limestoneLight)
      for(let i=0;i<6;i++) m.box(.176,.12+i*.043,-.063,.027,.009,.012,p.clay)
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
  {name:'Tectonics observatory', build(m) {
    m.at(.70,0,.205,.27,() => {
      house(m,.31,.235,.19,p.slate,'#b8aca2')
      m.part('crystal',[.078,.326,-.032],[.068,.22,.068],p.dark)
    },.83)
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
  {name:'Climate instruments gallery', build(m) {
    m.at(-.78,0,.232,.245,() => {
      rotunda(m,.149,.205)
      m.part('sphere',[0,.431,0],[.07,.071,.07],p.glassLight)
    })
  }},
  {name:'Earth systems institute', build(m) {
    m.at(-.043,0,-.305,-.13,() => {
      house(m,.46,.244,.35,p.slate,p.chalk)
      m.at(.19,.305,-.023,0,() => rotunda(m,.093,.133))
    },.80)
  }},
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
  }},
  {name:'Botanical conservatory', build(m) {
    m.at(-.845,0,.28,.25,() => {
      stoneBase(m,.342,.224)
      m.box(0,.147,0,.335,.175,.212,p.glass)
      m.part('dome',[0,.233,0],[.194,.145,.136],p.glassLight)
      for(let i=0;i<5;i++) {
        m.box(-.153+i*.077,.146,.109,.013,.181,.014,p.chalk)
      }
      m.box(0,.23,0,.372,.024,.245,p.patina)
      m.box(0,.062 + LANDMARK_DOOR / 2,.119,.06,LANDMARK_DOOR,.016,p.patina)
    })
  }},
]
