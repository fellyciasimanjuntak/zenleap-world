import { Miniature, p } from './miniature'
import { settlementTheme, type SettlementTheme } from './settlementThemes'

// All dimensions are in island space. Foundations go below grade, and the
// broadest eaves, tent pegs and crane tip fit inside a .145-radius plot.
// changed by Cursor: storey lebih pendek + lantai tower dikurangi biar gak nutupin landmark
const storey = .052

function footing(m: Miniature, width: number, depth: number, color: string) {
  m.box(0, -.015, 0, width, .06, depth, color)
}

// Ridge runs toward the front door (+Z). The two planes meet at the peak.
function foldedRoof(m: Miniature, halfWidth: number, depth: number, eave: number, rise: number, color: string) {
  const angle = Math.atan2(rise, halfWidth)
  for (const side of [-1, 1]) {
    m.part('block', [side * halfWidth / 2, eave + rise / 2, 0],
      [Math.hypot(rise, halfWidth), .009, depth], color, [0, 0, -side * angle])
  }
  m.box(0, eave + rise, 0, .013, .012, depth + .004, color)
}

function tent(m: Miniature, variant: number, theme: SettlementTheme) {
  const ridge = variant % 2 === 0 ? .072 : .080
  footing(m, .142, .126, theme.footing)
  m.box(0, .017, 0, .145, .014, .143, theme.leather)
  foldedRoof(m, .082, .17, .018, ridge, theme.cloth)
  for (let i = 0; i < 6; i++) {
    const width = .145 * (1 - (i + .5) / 6)
    m.box(0, .022 + (i + .5) * ridge / 6, -.049, width, ridge / 6, .013, theme.leather)
  }
  m.post(0, ridge / 2 + .018, .070, .0045, ridge, theme.timber)
  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) {
      m.beam([side * .043, ridge * .48 + .02, end * .069],
        [side * .104, .005, end * .083], .0018, p.canvas)
      m.box(side * .104, -.008, end * .083, .007, .045, .007, theme.timber)
    }
  }
  // changed by Cursor: aksen kecil biar tiap civ kebaca dari tenda
  m.part('block', [0, ridge + .028, .02], [.034, .018, .004], theme.accent, [0, .12, 0])
}

function hut(m: Miniature, variant: number, theme: SettlementTheme) {
  for (const x of [-.046, .046]) for (const z of [-.046, .046]) {
    m.box(x, -.008, z, .017, .069, .017, theme.timber)
  }
  m.part('drum', [0, .024, 0], [.072, .019, .068], theme.cedar)
  m.part('drum', [0, .048, 0], [.068, .052, .062], theme.wood)
  m.box(0, .048, .056, .032, .042, .01, theme.timber)
  const rise = .040 + .003 * (variant % 3)
  const eave = .074
  m.part('drum', [0, eave, 0], [.097, .013, .091], theme.cedar)
  m.part('peak', [0, eave + rise / 2, 0], [.098, rise, .093], theme.straw)
  m.part('peak', [0, eave + rise * .64, 0], [.070, rise * .75, .066], theme.cloth)
  m.post(0, eave + rise, 0, .005, .012, theme.cedar)
  m.box(0, eave + rise + .016, 0, .028, .010, .004, theme.accent)
}

function framedWindow(m: Miniature, x: number, y: number, z: number, theme: SettlementTheme) {
  m.box(x, y, z, .029, .040, .006, theme.timber)
  m.box(x, y + .001, z + .003, .021, .030, .006, theme.glass)
  m.box(x, y - .021, z, .037, .006, .013, theme.stone)
}

function cottage(m: Miniature, masonry: boolean, variant: number, theme: SettlementTheme) {
  const width = masonry ? .142 : .131
  const depth = .139
  const floors = masonry && variant % 2 === 0 ? 2 : 1
  const height = floors * storey
  const wall = masonry ? theme.stone : theme.wood
  const roof = masonry ? theme.roofStone : theme.roofWood
  footing(m, width + .014, depth + .014, masonry ? theme.masonry : theme.timber)
  m.box(0, height / 2 + .012, 0, width, height, depth, wall)
  const front = depth / 2
  m.box(-.023, .040, front, .035, .055, .011, theme.timber)
  framedWindow(m, .033, .048, front + .003, theme)
  m.at(width / 2 + .003, 0, -.01, Math.PI / 2, () => framedWindow(m, 0, .048, 0, theme))
  if (floors === 2) {
    m.box(0, .014 + storey, 0, width + .004, .005, depth + .004, theme.masonry)
    for (const x of [-.033,.033]) framedWindow(m, x, .048 + storey, front + .003, theme)
  }
  if (masonry) {
    for (const x of [-1, 1]) for (let row = 0; row < floors * 3; row++) {
      m.box(x * (width / 2 - .005), .026 + .020 * row, front, row % 2 ? .024 : .017, .008, .009, theme.masonry)
    }
    m.box(.038, height + .034, -.031, .022, .048, .026, theme.masonry)
    m.box(.038, height + .060, -.031, .032, .008, .036, p.foot)
  } else {
    for (const x of [-1, 1]) {
      m.box(x * width / 2, .012 + height / 2, front, .008, height, .012, theme.cedar)
    }
    m.box(0, height + .008, front, width, .007, .012, theme.cedar)
  }
  const eave = height + .013
  const rise = masonry ? .042 : .038
  for (let i = 0; i < 5; i++) {
    m.box(0, eave + rise * (i + .5) / 5, 0, width * (1 - (i + .5) / 5), rise / 5 + .001, depth, wall)
  }
  foldedRoof(m, width / 2 + .011, depth + .027, eave, rise, roof)
  m.box(0, eave + rise + .005, 0, .010, .009, depth + .029, theme.accent)
}

// changed by Cursor: siluet tower beda per island, tinggi tetap pendek
function industrialTower(m: Miniature, floors: number, landmark: boolean, theme: SettlementTheme) {
  const h = floors * storey
  footing(m, .150, .136, theme.plinth)
  m.box(0, h / 2 + .01, 0, .118, h, .110, theme.ink)
  m.box(0, h / 2 + .01, .056, .090, h * .85, .018, theme.glass)
  m.part('taper', [-.062, h * .55, -.02], [.028, h * .95, .028], theme.accent)
  m.post(-.062, h * .95 + .02, -.02, .022, .018, theme.stone)
  for (let i = 0; i < floors; i++) {
    m.box(.048, .028 + i * storey, .0, .042, .030, .086, theme.facade)
  }
  if (landmark) {
    m.beam([-.062, h * .72, -.02], [.04, h * .88, .04], .006, theme.cedar)
    m.box(.05, h * .78, .04, .028, .024, .028, theme.lit)
  }
}

function observatoryTower(m: Miniature, floors: number, landmark: boolean, theme: SettlementTheme) {
  footing(m, .156, .148, theme.plinth)
  for (let i = 0; i < floors; i++) {
    const side = .148 - i * .016
    m.part('drum', [0, .02 + i * storey + storey / 2, 0], [side / 2, storey, side / 2], i % 2 ? theme.stone : theme.masonry)
  }
  const cap = .02 + floors * storey
  m.part('dome', [0, cap, 0], [.055, .048, .055], theme.glass)
  m.part('hoop', [0, cap + .02, 0], [.052, .052, .052], theme.accent)
  if (landmark) m.part('taper', [0, cap + .06, 0], [.012, .055, .012], theme.accent)
}

function canopyTower(m: Miniature, floors: number, landmark: boolean, theme: SettlementTheme) {
  const h = floors * storey
  footing(m, .140, .132, theme.plinth)
  m.part('drum', [0, h / 2 + .01, 0], [.042, h, .042], theme.timber)
  for (let i = 0; i < floors; i++) {
    const y = .04 + i * storey
    const r = .070 - i * .008
    m.part('drum', [0, y, 0], [r, .014, r], theme.cedar)
    m.part('peak', [0, y + .028, 0], [r * 1.15, .040, r * 1.15], theme.straw)
  }
  if (landmark) {
    for (const a of [0, 2.1, 4.2]) {
      m.part('pebble', [Math.cos(a) * .055, h + .02, Math.sin(a) * .055], [.022, .018, .022], theme.accent)
    }
  }
}

function clinicTower(m: Miniature, floors: number, landmark: boolean, theme: SettlementTheme) {
  const h = floors * storey
  footing(m, .152, .140, theme.plinth)
  m.part('drum', [0, h / 2 + .01, 0], [.068, h, .062], theme.facade)
  for (let i = 0; i < floors; i++) {
    const y = .03 + i * storey
    m.part('drum', [0, y, .058], [.028, .028, .012], theme.glass)
    m.box(0, y + .018, 0, .120, .008, .108, theme.stone)
  }
  const cap = .02 + floors * storey
  m.part('dome', [0, cap, 0], [.070, .042, .064], theme.roofStone)
  m.box(0, cap + .03, 0, .050, .010, .018, theme.accent)
  m.box(0, cap + .03, 0, .014, .010, .048, theme.accent)
  if (landmark) m.part('sphere', [0, cap + .055, 0], [.016, .016, .016], theme.lit)
}

function keepTower(m: Miniature, floors: number, landmark: boolean, theme: SettlementTheme) {
  const h = floors * storey
  footing(m, .150, .140, theme.plinth)
  m.box(0, h / 2 + .01, 0, .128, h, .118, theme.masonry)
  m.box(0, .04, .062, .036, .055, .010, theme.ink)
  for (let i = 1; i < floors; i++) {
    for (const x of [-.034, .034]) {
      m.box(x, .02 + i * storey + .02, .060, .024, .028, .008, theme.glass)
    }
  }
  const cap = .02 + floors * storey
  m.box(0, cap, 0, .138, .016, .128, theme.stone)
  for (const x of [-.055, -.018, .018, .055]) for (const z of [-.048, .048]) {
    m.box(x, cap + .018, z, .022, .028, .020, theme.masonry)
  }
  foldedRoof(m, .078, .140, cap + .02, .038, theme.roofStone)
  if (landmark) m.post(0, cap + .08, 0, .004, .045, theme.accent)
}

function civicTower(m: Miniature, floors: number, landmark: boolean, theme: SettlementTheme) {
  const h = floors * storey
  footing(m, .156, .146, theme.plinth)
  m.box(0, h / 2 + .01, 0, .120, h, .112, theme.facade)
  for (let i = 0; i < 4; i++) {
    const x = -.045 + i * .030
    m.post(x, .05, .060, .008, h * .7, theme.stone)
  }
  m.box(0, h * .72, .060, .118, .014, .024, theme.accent)
  for (let i = 1; i < floors; i++) {
    m.box(0, .02 + i * storey, 0, .128, .008, .120, theme.stone)
  }
  const cap = .02 + floors * storey
  m.box(0, cap, 0, .132, .014, .124, theme.masonry)
  m.part('dome', [0, cap + .01, 0], [.058, .050, .058], theme.accent)
  if (landmark) m.post(0, cap + .07, 0, .005, .040, theme.lit)
}

function tower(m: Miniature, floors: number, landmark: boolean, theme: SettlementTheme) {
  switch (theme.tower) {
    case 'industrial': return industrialTower(m, floors, landmark, theme)
    case 'observatory': return observatoryTower(m, floors, landmark, theme)
    case 'canopy': return canopyTower(m, floors, landmark, theme)
    case 'clinic': return clinicTower(m, floors, landmark, theme)
    case 'keep': return keepTower(m, floors, landmark, theme)
    case 'civic': return civicTower(m, floors, landmark, theme)
  }
}

export function drawSettlementBuilding(m: Miniature, shape: number, variant: number, civilizationId: string) {
  const theme = settlementTheme(civilizationId)
  switch (shape) {
    case 0: return tent(m, variant, theme)
    case 1: return hut(m, variant, theme)
    case 2: return cottage(m, false, variant, theme)
    case 3: return cottage(m, true, variant, theme)
    case 4: return tower(m, 3 + variant % 2, false, theme)
  }
}

function quay(m: Miniature, crane: boolean, theme: SettlementTheme) {
  for (const x of [-.07, .07]) for (const z of [-.068, .068]) {
    m.post(x, -.005, z, .012, .085, theme.timber)
  }
  for (let i = 0; i < 7; i++) m.box(0, .027, (i - 3) * .022, .178, .018, .020, theme.cedar)
  if (crane) {
    m.post(-.046, .092, -.020, .012, .120, theme.timber)
    m.beam([-.046,.14,-.02],[.075,.180,.02],.008, theme.cedar)
    m.beam([-.046,.075,-.02],[.045,.170,.012],.006, theme.accent)
    m.beam([.072,.180,.02],[.072,.090,.02],.002, theme.ink)
    m.box(.072,.078,.02,.031,.028,.028, theme.marketA)
  } else {
    for (const x of [-.061, -.021]) {
      m.post(x, .048, .027, .016, .028, theme.cedar)
      m.post(x, .046, .027, .017, .006, theme.ink)
    }
  }
}

function market(m: Miniature, theme: SettlementTheme) {
  for (const x of [-.065, .065]) for (const z of [-.048, .048]) {
    m.box(x, .045, z, .009, .16, .009, theme.timber)
  }
  m.box(0,.052,.021,.128,.030,.064, theme.cedar)
  for (let bay = 0; bay < 5; bay++) {
    m.at(0,0,(bay - 2) * .032,0,() => foldedRoof(m,.085,.032,.118,.028,bay % 2 ? theme.cloth : theme.marketB))
  }
  for (let i = 0; i < 4; i++) {
    m.box((i - 1.5)*.028,.072,.026,.023,.016,.028,i % 2 ? theme.marketA : theme.accent)
  }
}

function expeditionTent(m: Miniature, theme: SettlementTheme) {
  m.part('drum',[0,-.010,0],[.094,.062,.087],theme.leather)
  m.part('drum',[0,.052,0],[.092,.068,.086],theme.cloth)
  m.box(0,.042,.081,.040,.055,.009,theme.timber)
  m.part('drum',[0,.086,0],[.113,.014,.103],theme.leather)
  m.part('peak',[0,.128,0],[.113,.084,.103],theme.cloth)
  m.post(0,.180,0,.004,.036,theme.timber)
  m.part('block',[.023,.190,0],[.046,.018,.003],theme.accent,[0,.09,-.06])
}

export function drawSettlementMarker(m: Miniature, shape: number, phase: number, civilizationId: string) {
  const theme = settlementTheme(civilizationId)
  if (phase === 3 && (shape === 2 || shape === 3)) {
    footing(m,.037,.037,p.foot)
    m.post(0,.055,0,.007,.096,theme.timber)
    m.box(0,.112,0,.028,.024,.028,theme.lit)
    m.part('peak',[0,.130,0],[.024,.012,.024],theme.roofStone)
  }
  if (phase !== 4) return
  switch (shape) {
    case 0: return expeditionTent(m, theme)
    case 1: return quay(m,false, theme)
    case 2: return market(m, theme)
    case 3: return quay(m,true, theme)
    case 4: return tower(m,5,true, theme)
  }
}
