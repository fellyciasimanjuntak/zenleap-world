import { Miniature, p } from './miniature'
import { cornerBlock, courtyard, gatehouse, guildhall, terraceFlats, vaultedHall, workshops } from './townBuildings'
import type { IslandArchitecture } from './islandArchitecture'
import { SETTLEMENT_DOOR, STOREY as storey } from './buildingScale'

// All dimensions are in island space. Foundations go below grade, and the
// broadest eaves, tent pegs and crane tip fit inside a .145-radius plot.
const tentCloth = '#e8d2a8'
const tentLeather = '#c98a4b'
const straw = '#c9a24a'
const ink = '#39464a'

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

function tent(m: Miniature, variant: number, style: IslandArchitecture) {
  const ridge = variant % 2 === 0 ? .085 : .093
  footing(m, .142, .126, '#926e50')
  m.box(0, .017, 0, .145, .014, .143, tentLeather)
  foldedRoof(m, .082, .17, .018, ridge, tentCloth)
  foldedRoof(m, .083, .034, .020, ridge, style.trim)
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

function hut(m: Miniature, variant: number, style: IslandArchitecture) {
  for (const x of [-.046, .046]) for (const z of [-.046, .046]) {
    m.box(x, -.008, z, .017, .069, .017, p.timber)
  }
  m.part('drum', [0, .024, 0], [.072, .019, .068], p.cedar)
  m.part('drum', [0, .054, 0], [.068, .062, .062], '#8a6038')
  m.box(0, .025 + SETTLEMENT_DOOR / 2, .056, .032, SETTLEMENT_DOOR, .01, p.timber)
  const rise = .046 + .004 * (variant % 3)
  const eave = .084
  m.part('drum', [0, eave, 0], [.097, .013, .091], '#956f37')
  m.part('peak', [0, eave + rise / 2, 0], [.098, rise, .093], straw)
  m.part('peak', [0, eave + rise * .64, 0], [.070, rise * .75, .066], style.trim)
  m.post(0, eave + rise, 0, .005, .012, p.cedar)
}

function framedWindow(m: Miniature, x: number, y: number, z: number) {
  m.box(x, y, z, .029, .040, .006, p.timber)
  m.box(x, y + .001, z + .003, .021, .030, .006, '#a6d3cf')
  m.box(x, y - .021, z, .037, .006, .013, p.limestone)
}

function cottage(m: Miniature, masonry: boolean, variant: number, style: IslandArchitecture) {
  const width = (masonry ? .136 : .125) + (variant % 4) * .005
  const depth = .139
  const floors = masonry && [0, 4, 8].includes(variant) ? 2 : 1
  const height = floors * storey
  const wall = masonry ? style.masonry : '#d9b98a'
  const roof = [style.roof, '#96654e', '#657781', style.roof, '#776259'][variant % 5]
  footing(m, width + .014, depth + .014, masonry ? '#988c77' : p.timber)
  m.box(0, height / 2 + .012, 0, width, height, depth, wall)
  const front = depth / 2
  m.box(-.023, .014 + SETTLEMENT_DOOR / 2, front, .035, SETTLEMENT_DOOR, .011, p.timber)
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
  const rise = (masonry ? .047 : .041) + .006 * (variant % 3)
  for (let i = 0; i < 5; i++) {
    m.box(0, eave + rise * (i + .5) / 5, 0, width * (1 - (i + .5) / 5), rise / 5 + .001, depth, wall)
  }
  foldedRoof(m, width / 2 + .011, depth + .027, eave, rise, roof)
  m.box(0, eave + rise + .005, 0, .010, .009, depth + .029, '#c07557')
  if (variant === 0 && masonry) {
    // The lord's stone residence has a projecting stair turret and a steep slate cap.
    const x = -.062, z = -.050
    m.part('drum', [x, height / 2 + .027, z], [.042, height + .060, .044], wall)
    m.part('drum', [x, height + .055, z], [.045, .014, .047], p.limestone)
    m.part('peak', [x, height + .094, z], [.049, .078, .052], roof)
    m.box(x, height + .025, z - .041, .011, .027, .006, ink)
  } else if (masonry && variant === 3) {
    // A bakehouse with a brick oven on the side and a flue rising from its masonry base.
    m.box(.077, .028, -.026, .053, .045, .075, '#a77d64')
    m.part('dome', [.077, .049, -.026], [.035, .034, .039], '#bb8668')
    m.box(.079, .089, -.031, .016, .065, .020, '#906d5d')
    m.box(.079, .124, -.031, .022, .007, .026, p.foot)
  } else if (masonry && (variant === 5 || variant === 8)) {
    // Cloth awnings and wares distinguish the merchant frontage along the lane.
    for (let bay = 0; bay < 5; bay++) {
      const x = (bay - 2) * .027
      m.part('block', [x, .085, -.085], [.027, .007, .041], bay % 2 ? p.canvas : style.trim, [-.28, 0, 0])
      m.box(x, .034, -.080, .022, .021, .021, bay % 2 ? p.cedar : p.mustard)
    }
    for (const x of [-.060, .060]) m.post(x, .045, -.102, .003, .075, p.timber)
  } else if (variant % 3 === 1) {
    // Timber gallery on the garden side, visible from the island's front terrace.
    for (const x of [-.059, .059]) m.post(x, .050, -.100, .004, .086, p.cedar)
    m.box(0, .017, -.082, .139, .016, .043, p.cedar)
    m.part('block', [0, .098, -.085], [.148, .009, .047], roof, [-.20, 0, 0])
    m.box(0, .042, -.099, .124, .006, .006, p.timber)
  } else {
    m.at(0, 0, -depth / 2, Math.PI, () => {
      for (const x of [-.038, .038]) framedWindow(m, x, .054, .002)
    })
  }
}

function tower(m: Miniature, floors: number, variant: number, style: IslandArchitecture, civic = false) {
  const plinth = .012
  footing(m, .174, .154, style.masonry)
  m.box(0, plinth + storey / 2, 0, .172, storey, .152, style.masonry)
  m.box(0, plinth + SETTLEMENT_DOOR / 2, .077, .035, SETTLEMENT_DOOR, .005, ink)
  m.box(0, plinth + SETTLEMENT_DOOR + .004, .084, .068, .006, .026, style.trim)
  for (let i = 1; i < floors; i++) {
    style.floor(m, plinth + i * storey, i, floors, variant)
  }
  const roofY = plinth + floors * storey
  style.crown(m, roofY, variant)
  if (civic) {
    m.box(0, plinth + .007, .082, .076, .014, .016, p.limestoneLight)
  }
}

export function drawSettlementBuilding(m: Miniature, shape: number, variant: number, style: IslandArchitecture, rearRow: boolean) {
  switch (shape) {
    case 0: return tent(m, variant, style)
    case 1: return hut(m, variant, style)
    case 2: return cottage(m, false, variant, style)
    case 3:
      if (variant === 2) return gatehouse(m, style)
      if (variant === 1) return guildhall(m, style)
      return cottage(m, true, variant, style)
    case 4:
      switch (variant) {
        case 0: return tower(m, 2, variant, style)
        case 1: return terraceFlats(m, style, 2, -1)
        case 2: return workshops(m, style, 3)
        case 3: return courtyard(m, style, 1, -1)
        case 4: return terraceFlats(m, style, rearRow ? 3 : 2, 1)
        case 5: return vaultedHall(m, style, 0)
        case 6: return courtyard(m, style, 2, 1)
        case 7: return workshops(m, style, 2)
        case 8: return cornerBlock(m, style, rearRow ? 3 : 2)
        default: return vaultedHall(m, style, 1)
      }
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

export function drawSettlementMarker(m: Miniature, shape: number, phase: number, style: IslandArchitecture) {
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
    case 4: return tower(m, 3, 1, style, true)
  }
}
