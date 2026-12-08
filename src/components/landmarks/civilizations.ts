import { Miniature, colonnade, gable, house, p, rock, rotunda, stoneBase, windows } from './miniature'

export type Unlock = { name: string; build: (m: Miniature) => void }

// Local x/z are in island space. Each period and institution owns its plot so
// an earlier neighbourhood remains legible after later buildings are unlocked.
export const society: Unlock[] = [
  { name: 'Courtyard houses', build(m) {
    m.at(-.69, 0, .22, .18, () => house(m, .40, .28, .17), .71)
    m.at(-.68, 0, -.19, -.58, () => house(m, .32, .24, .16, p.slate), .74)
    m.at(-.38, .005, .15, .1, () => {
      m.post(0, .018, 0, .115, .027, p.masonry)
      m.post(0, .08, 0, .065, .11, p.chalk)
      m.post(0, .14, 0, .076, .017, p.foot)
      m.post(0, .152, 0, .051, .012, p.water)
    })
  } },
  { name: 'Raised grain store', build(m) {
    m.at(-.29, 0, -.30, -.10, () => {
      for (const x of [-.13,.13]) for (const z of [-.09,.09]) {
        m.post(x, .055, z, .024, .12, p.foot)
      }
      m.at(0,.097,0,0, () => house(m,.31,.24,.19,'#be8c56','#d7ac77'))
      for (let i = 0; i < 3; i++) m.box(0,.018 + i*.027,.24-i*.035,.10,.034,.05,p.cedar)
    })
  } },
  { name: 'Textile market', build(m) {
    // A gravel lane and set-stone edging join the occupied lots as the market opens.
    m.at(-.34,.002,-.014,.055,()=>{
      m.box(0,0,0,.87,.011,.13,'#ae987a')
      for(let i=0;i<22;i++)for(let j=0;j<3;j++){
        const shifted=(j%2)*.012
        m.box(-.415+i*.039+shifted,.006,j*.038-.038,.036,.008,.034,
          ['#bbab90','#afa088','#c8b598'][(i*7+j)%3])
      }
    })
    m.at(-.15,0,.30,-.10, () => {
      stoneBase(m,.44,.22)
      for (const x of [-.19,.19]) for (const z of [-.09,.09]) m.post(x,.15,z,.012,.29,p.timber)
      for (let i=0;i<7;i++) {
        const x = -.21 + (i + .5) * .06
        const paint = i%2 ? p.canvas : p.clay
        m.part('block',[x,.286,0],[.061,.021,.28],paint,[.14,0,0])
        m.box(x,.239,.136,.061,.052,.02,paint)
        m.part('pebble',[x,.156,.054],[.026,.026,.033],i%2 ? p.mustard : p.patina)
      }
      m.box(0,.111,.05,.405,.052,.13,p.cedar)
    })
  } },
  { name: 'School and bell tower', build(m) {
    m.at(.10,0,-.27,.04, () => {
      house(m,.36,.25,.28,p.slate)
      m.at(-.182,0,-.07,0, () => {
        m.box(0,.25,0,.121,.50,.119,p.limestone)
        for (const x of [-.044,.044]) for (const z of [-.045,.045]) m.post(x,.555,z,.013,.12,p.cedar)
        m.part('sphere',[0,.546,0],[.034,.035,.034],p.brass)
        m.part('peak',[0,.66,0],[.114,.135,.114],p.slate)
      })
    })
  } },
  { name: 'Domed council hall', build(m) {
    m.at(.41,0,.13,-.12, () => {
      stoneBase(m,.42,.35)
      m.at(0,.06,-.024,0, () => rotunda(m,.174,.306))
      colonnade(m,.26,.205,.164,4)
      gable(m,.31,.135,.34,.065,p.patina)
    })
  } },
  { name: 'Court of law', build(m) {
    m.at(.69,0,-.28,-.09, () => {
      stoneBase(m,.36,.24)
      m.box(0,.18,-.034,.32,.25,.18,p.limestone)
      colonnade(m,.26,.203,.086,4)
      gable(m,.36,.25,.345,.083,p.slate)
    })
  } },
  { name: 'Harbour exchange', build(m) {
    m.at(.79,0,.25,-.22, () => {
      for (let i = 0; i < 10; i++) m.box(0,.029,i*.031-.137,.26,.042,.027,p.cedar)
      for (const x of [-.104,.104]) for (const z of [-.135,.135]) m.post(x,.052,z,.016,.119,p.timber)
      m.beam([-.07,.04,-.05],[-.07,.41,-.05],.022,p.timber)
      m.beam([-.07,.38,-.05],[.14,.38,.03],.017,p.cedar)
      m.beam([-.07,.21,-.05],[.09,.38,.01],.012,p.cedar)
      m.beam([.12,.38,.025],[.12,.16,.025],.005,p.brass)
      m.box(.12,.127,.025,.058,.062,.065,p.mustard)
    })
    // Long quay that continues past the shoreline into the harbour basin.
    m.at(.35,-.14,1.58,.4, () => {
      for (let i = 0; i < 14; i++) m.box(0,.05,i*.05-.32,.24,.035,.045,i%2?p.cedar:'#8a6540')
      for (const x of [-.1,.1]) for (const z of [-.28,-.05,.18,.4]) m.post(x,-.22,z,.016,.48,p.timber)
      m.box(0,.12,.4,.18,.1,.18,p.slate)
      m.part('sphere',[0,.06,.55],[.06,.025,.07],p.water)
    })
  } },
  { name: 'Transit arcade', build(m) {
    m.at(-.03,0,-.017,0, () => {
      for (let i=0;i<6;i++) {
        const x = -.39 + i*.141
        m.box(x,.097,0,.03,.19,.049,p.masonry)
        m.box(x,.177,0,.065,.035,.067,p.limestone)
      }
      m.box(-.036,.207,0,.804,.043,.087,p.chalk)
      m.box(-.036,.238,-.034,.804,.028,.011,p.patina)
    })
  } },
]

export const history: Unlock[] = [
  { name: 'Rock shelter', build(m) {
    m.at(-.73,0,-.03,.23, () => {
      rock(m,[-.13,.114,0],[.118,.137,.151],'#a98166')
      rock(m,[.13,.11,0],[.123,.134,.158],'#b08b68')
      rock(m,[0,.234,-.011],[.239,.096,.157],'#cbab81')
      rock(m,[0,.09,-.08],[.171,.093,.059],'#54575a')
      for (let i=0;i<7;i++) {
        const a = i * 2*Math.PI/7
        rock(m,[Math.sin(a)*.05,.018,.215+Math.cos(a)*.05],[.025,.019,.021],p.masonry)
      }
      m.beam([-.041,.02,.19],[.035,.034,.225],.013,p.timber)
    })
  } },
  { name: 'River farming settlement', build(m) {
    m.at(-.33,0,.14,.22, () => {
      m.at(0,0,0,0,() => house(m,.31,.25,.16,'#ad7d4d','#d1aa77'),.76)
      for (let i = 0; i < 6; i++) {
        m.box(-.18+i*.061,.016,.25,.048,.022,.123,i%2 ? '#98a462' : '#bd9958')
      }
    })
    m.at(-.38,0,-.253,-.54, () => house(m,.27,.192,.16,'#a8744a'),.76)
  } },
  { name: 'Terraced ziggurat', build(m) {
    m.at(.05,0,-.252,-.13, () => {
      for (let i=0;i<5;i++) {
        const side=.44-i*.063
        m.box(0,.052+i*.083,0,side,.104,side*.87,i%2 ? '#c59569' : '#d8b184')
        m.box(0,.096+i*.083,0,side+.010,.014,side*.87+.01,p.limestone)
      }
      m.box(0,.482,0,.103,.097,.085,p.patina)
      for (let i=0;i<9;i++) m.box(0,.017+i*.034,.28-i*.019,.077,.044,.029,p.masonry)
    })
  } },
  { name: 'Classical portico', build(m) {
    m.at(.24,0,.223,-.17, () => {
      stoneBase(m,.40,.25)
      m.box(0,.166,-.047,.32,.20,.15,p.chalk)
      colonnade(m,.30,.232,.096,4)
      gable(m,.399,.273,.368,.097,p.tile)
    })
  } },
  { name: 'Fortified gateway', build(m) {
    m.at(.59,0,-.27,.2, () => {
      for (const x of [-.135,.135]) {
        m.part('drum',[x,.207,0],[.086,.415,.086],p.masonry)
        m.post(x,.396,0,.092,.059,p.limestone)
        m.box(x,.297,.073,.022,.071,.014,p.dark)
        for(let i=0;i<7;i++) {
          const a=i*Math.PI*2/7
          m.box(x+Math.cos(a)*.072,.449,Math.sin(a)*.072,.035,.063,.034,p.limestone)
        }
      }
      m.box(0,.245,0,.257,.135,.10,p.masonry)
      m.box(0,.32,0,.261,.026,.123,p.limestone)
    })
  } },
  { name: 'Printers’ guild', build(m) {
    m.at(.753,0,.17,-.4, () => {
      house(m,.24,.23,.31,p.patina)
      m.box(0,.245,.118,.245,.027,.018,p.timber)
      for (const x of [-.074,.074]) m.beam([x-.032,.215,.126],[x+.034,.279,.126],.009,p.timber)
    })
  } },
  { name: 'Rail workshop', build(m) {
    m.at(-.76,0,.35,.16, () => {
      house(m,.28,.16,.155,p.slate,'#bf8366')
      m.part('taper',[-.111,.27,-.057],[.032,.53,.032],p.clay)
      m.post(-.111,.525,-.057,.03,.023,p.limestone)
      for(const z of [.137,.172]) m.box(.02,.038,z,.38,.012,.012,p.dark)
    })
  } },
  { name: 'Communications pavilion', build(m) {
    m.at(.90,0,-.20,-.05, () => {
      m.box(0,.144,0,.158,.288,.162,p.glass)
      for(let i=0;i<5;i++) m.box(0,i*.063+.04,0,.17,.017,.174,p.chalk)
      m.beam([0,.27,0],[0,.65,0],.009,p.chalk)
      for(const x of [-.066,.066]) m.beam([x,.27,0],[0,.50,0],.005,p.cedar)
      m.part('sphere',[0,.65,0],[.022,.022,.022],p.brass)
      windows(m,.132,.187,.083,2)
    })
  } },
]
