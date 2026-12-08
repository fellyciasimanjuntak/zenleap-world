import { Miniature, p } from './miniature'

// All dimensions are in island space. Foundations go below grade, and the
// broadest eaves, tent pegs and crane tip fit inside a .145-radius plot.
const tentCloth = '#e8d2a8'
const tentLeather = '#c98a4b'
const straw = '#c9a24a'
const wood = '#d9b98a'
const stone = '#e8e0d0'
const ink = '#39464a'
// Measured from finished floor to finished floor in island coordinates.
const storey = .072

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

function tent(m: Miniature, variant: number) {
  const ridge = variant % 2 === 0 ? .085 : .093
  footing(m, .142, .126, '#926e50')
  m.box(0, .017, 0, .145, .014, .143, tentLeather)
  foldedRoof(m, .082, .17, .018, ridge, tentCloth)
  // Recess the inner canvas behind the open front, leaving the ridge pole visible.
  for (let i = 0; i < 6; i++) {
    const width = .145 * (1 - (i + .5) / 6)
    m.box(0, .022 + (i + .5) * ridge / 6, -.049, width, ridge / 6, .013, '#986e4b')
  }
  m.post(0, ridge / 2 + .018, .070, .0045, ridge, p.timber)
  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) {
      m.beam([side * .043, ridge * .48 + .02, end * .069],
        [side * .104, .005, end * .083], .0018, p.canvas)
      m.box(side * .104, -.008, end * .083, .007, .045, .007, p.timber)
    }
  }
}

function hut(m: Miniature, variant: number) {
  for (const x of [-.046, .046]) for (const z of [-.046, .046]) {
    m.box(x, -.008, z, .017, .069, .017, p.timber)
  }
  m.part('drum', [0, .024, 0], [.072, .019, .068], p.cedar)
  m.part('drum', [0, .054, 0], [.068, .062, .062], '#8a6038')
  m.box(0, .053, .056, .032, .049, .01, p.timber)
  const rise = .046 + .004 * (variant % 3)
  const eave = .084
  m.part('drum', [0, eave, 0], [.097, .013, .091], '#956f37')
  m.part('peak', [0, eave + rise / 2, 0], [.098, rise, .093], straw)
  m.part('peak', [0, eave + rise * .64, 0], [.070, rise * .75, .066], '#d9b968')
  m.post(0, eave + rise, 0, .005, .012, p.cedar)
}

function framedWindow(m: Miniature, x: number, y: number, z: number) {
  m.box(x, y, z, .029, .040, .006, p.timber)
  m.box(x, y + .001, z + .003, .021, .030, .006, '#a6d3cf')
  m.box(x, y - .021, z, .037, .006, .013, p.limestone)
}

function cottage(m: Miniature, masonry: boolean, variant: number) {
  const width = masonry ? .142 : .131
  const depth = .139
  const floors = masonry && variant % 2 === 0 ? 2 : 1
  const height = floors * storey
  const wall = masonry ? stone : wood
  const roof = masonry ? '#7a2e22' : '#a3201e'
  footing(m, width + .014, depth + .014, masonry ? '#988c77' : p.timber)
  m.box(0, height / 2 + .012, 0, width, height, depth, wall)
  const front = depth / 2
  m.box(-.023, .045, front, .035, .062, .011, p.timber)
  framedWindow(m, .033, .054, front + .003)
  m.at(width / 2 + .003, 0, -.01, Math.PI / 2, () => framedWindow(m, 0, .054, 0))
  if (floors === 2) {
    m.box(0, .014 + storey, 0, width + .004, .005, depth + .004, '#baad99')
    for (const x of [-.033,.033]) framedWindow(m, x, .054 + storey, front + .003)
  }
  if (masonry) {
    for (const x of [-1, 1]) for (let row = 0; row < floors * 3; row++) {
      m.box(x * (width / 2 - .005), .029 + .023 * row, front, row % 2 ? .024 : .017, .009, .009, '#baad99')
    }
    m.box(.038, height + .040, -.031, .022, .060, .026, '#947e70')
    m.box(.038, height + .071, -.031, .032, .008, .036, p.foot)
  } else {
    for (const x of [-1, 1]) {
      m.box(x * width / 2, .012 + height / 2, front, .008, height, .012, p.cedar)
    }
    m.box(0, height + .008, front, width, .007, .012, p.cedar)
  }
  const eave = height + .013
  const rise = masonry ? .050 : .046
  for (let i = 0; i < 5; i++) {
    m.box(0, eave + rise * (i + .5) / 5, 0, width * (1 - (i + .5) / 5), rise / 5 + .001, depth, wall)
  }
  foldedRoof(m, width / 2 + .011, depth + .027, eave, rise, roof)
  m.box(0, eave + rise + .005, 0, .010, .009, depth + .029, '#c07557')
}

function tower(m: Miniature, floors: number, spire: boolean) {
  const facade = '#d9cdb4'
  const glass = '#547d87'
  const lit = '#f5d45e'
  const plinth = .012
  footing(m, .174, .154, '#8f928d')
  m.box(0, plinth + storey / 2, 0, .172, storey, .152, facade)
  m.box(0, plinth + .029, .077, .048, .058, .005, ink)
  m.box(0, plinth + .061, .084, .068, .006, .026, '#7b999a')
  for (const side of [-1,1]) {
    m.box(side * .060, plinth + .038, .077, .035, .043, .006, glass)
  }
  // Keep a consistent floor spacing across the lobby, main shaft and setbacks.
  for (let floor = 1; floor < floors; floor++) {
    const y = plinth + floor * storey
    const inset = floor >= floors - 2 ? .022 : 0
    const w = .159 - inset, d = .137 - inset
    m.box(0, y + storey / 2, 0, w, storey, d, glass)
    for (const side of [-1, 1]) {
      for (const [bay, x] of [-.040, 0, .040].entries()) {
        m.box(x, y + .039, side * d / 2, .028, .038, .004,
          (floor + bay + floors) % 5 === 0 ? lit : '#9cc8c8')
      }
      for (const z of [-.028,.028]) {
        m.box(side * w / 2, y + .039, z, .004, .038, .028, '#84afb6')
      }
      for (const end of [-1,1]) {
        m.box(side * w / 2, y + storey / 2, end * d / 2, .007, storey, .007, facade)
      }
    }
    m.box(0, y, 0, w + .011, .008, d + .011, facade)
  }
  const cap = plinth + floors * storey
  m.box(0, cap, 0, .148, .009, .126, facade)
  m.box(0, cap + .014, 0, .074, .024, .067, '#839897')
  m.box(0, cap + .028, 0, .056, .010, .054, p.limestoneLight)
  if (spire) m.post(0, cap + .068, 0, .004, .078, p.brass)
}

export function drawSettlementBuilding(m: Miniature, shape: number, variant: number) {
  switch (shape) {
    case 0: return tent(m, variant)
    case 1: return hut(m, variant)
    case 2: return cottage(m, false, variant)
    case 3: return cottage(m, true, variant)
    case 4: return tower(m, 7 + variant % 3, false)
  }
}

function quay(m: Miniature, crane: boolean) {
  for (const x of [-.07, .07]) for (const z of [-.068, .068]) {
    m.post(x, -.005, z, .012, .085, p.timber)
  }
  for (let i = 0; i < 7; i++) m.box(0, .027, (i - 3) * .022, .178, .018, .020, '#ad8054')
  if (crane) {
    m.post(-.046, .102, -.020, .012, .144, p.timber)
    m.beam([-.046,.16,-.02],[.075,.213,.02],.008, p.cedar)
    m.beam([-.046,.085,-.02],[.045,.200,.012],.006, p.brass)
    m.beam([.072,.212,.02],[.072,.102,.02],.002, ink)
    m.box(.072,.088,.02,.031,.030,.030, p.mustard)
  } else {
    for (const x of [-.061, -.021]) {
      m.post(x, .051, .027, .016, .032, p.cedar)
      m.post(x, .049, .027, .017, .006, ink)
    }
  }
}

function market(m: Miniature) {
  for (const x of [-.065, .065]) for (const z of [-.048, .048]) {
    m.box(x, .050, z, .009, .19, .009, p.timber)
  }
  m.box(0,.058,.021,.128,.033,.064, p.cedar)
  for (let bay = 0; bay < 5; bay++) {
    m.at(0,0,(bay - 2) * .032,0,() => foldedRoof(m,.085,.032,.133,.033,bay % 2 ? p.canvas : '#38918a'))
  }
  for (let i = 0; i < 4; i++) {
    m.box((i - 1.5)*.028,.081,.026,.023,.018,.03,i % 2 ? p.mustard : p.coral)
  }
}

function expeditionTent(m: Miniature) {
  m.part('drum',[0,-.010,0],[.094,.071,.087],tentLeather)
  m.part('drum',[0,.061,0],[.092,.080,.086],tentCloth)
  m.box(0,.049,.081,.040,.065,.009,p.timber)
  m.part('drum',[0,.1,0],[.113,.015,.103],tentLeather)
  m.part('peak',[0,.150,0],[.113,.100,.103],tentCloth)
  m.post(0,.215,0,.004,.044,p.timber)
  m.part('block',[.023,.226,0],[.046,.021,.003],p.clay,[0,.09,-.06])
}

export function drawSettlementMarker(m: Miniature, shape: number, phase: number) {
  if (phase === 3 && (shape === 2 || shape === 3)) {
    footing(m,.037,.037,p.foot)
    m.post(0,.065,0,.007,.116,p.timber)
    m.box(0,.134,0,.031,.029,.031,'#ffe088')
    m.part('peak',[0,.155,0],[.027,.015,.027],p.slate)
  }
  if (phase !== 4) return
  switch (shape) {
    case 0: return expeditionTent(m)
    case 1: return quay(m,false)
    case 2: return market(m)
    case 3: return quay(m,true)
    case 4: return tower(m,11,true)
  }
}
