import { SETTLEMENT_DOOR, STOREY } from './buildingScale'
import type { IslandArchitecture } from './islandArchitecture'
import { Miniature, p } from './miniature'

const plinth = .012
const glazing = '#688d91'

function base(m: Miniature, width: number, depth: number) {
  m.box(0, -.02, 0, width, .064, depth, '#a39a89')
}

function entry(m: Miniature, x: number, z: number, style: IslandArchitecture) {
  m.box(x, plinth + SETTLEMENT_DOOR / 2, z, .035, SETTLEMENT_DOOR, .007, p.dark)
  m.box(x, plinth + SETTLEMENT_DOOR + .004, z, .046, .008, .012, style.trim)
}

function windowBand(m: Miniature, x: number, y: number, z: number, width: number, bays: number) {
  m.box(x, y, z, width, .041, .005, glazing)
  for (let i = 1; i < bays; i++) {
    m.box(x + width * (i / bays - .5), y, z, .005, .042, .008, p.chalk)
  }
}

// A public hall with a barrel vault running the length of the main room and a flat side aisle.
export function vaultedHall(m: Miniature, style: IslandArchitecture, variant: number) {
  base(m, .203, .157)
  const side = variant % 2 ? 1 : -1
  const x = -.021 * side
  const spring = plinth + STOREY
  m.box(x, plinth + STOREY / 2, 0, .142, STOREY, .15, style.masonry)
  const metal = variant % 2 ? '#a18470' : '#85979b'
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 10, b = (i + 1) * Math.PI / 10
    const ax = .074 * Math.cos(a), ay = .045 * Math.sin(a)
    const bx = .074 * Math.cos(b), by = .045 * Math.sin(b)
    m.part('block', [x + (ax + bx) / 2, spring + (ay + by) / 2, 0],
      [Math.hypot(bx - ax, by - ay) + .002, .006, .158], i % 3 ? metal : style.trim,
      [0, 0, Math.atan2(by - ay, bx - ax)])
    for (const z of [-.075, .075]) {
      const height = (ay + by) / 2
      m.box(x + (ax + bx) / 2, spring + height / 2, z, Math.abs(bx - ax) + .001, height, .006, glazing)
    }
  }
  m.box(.072 * side, plinth + STOREY * .36, -.012, .054, STOREY * .72, .123, style.masonry)
  m.box(.072 * side, plinth + STOREY * .72, -.012, .060, .008, .13, style.trim)
  windowBand(m, x, .064, -.077, .119, 4)
  entry(m, 0, .077, style)
}

// An L-shaped court with a paved walk from the street to the recessed entrance.
export function courtyard(m: Miniature, style: IslandArchitecture, floors: number, side: number) {
  base(m, .199, .160)
  const h = STOREY * floors
  m.box(0, plinth + h / 2, -.036, .184, h, .078, style.masonry)
  m.box(side * .065, plinth + STOREY / 2, .035, .054, STOREY, .078, style.masonry)
  m.box(side * .065, plinth + STOREY, .035, .062, .009, .089, style.roof)
  m.box(0, plinth + h, -.036, .192, .009, .086, '#afa693')
  m.box(0, plinth + h + .009, -.040, .078, .011, .032, glazing)
  for (const x of [-.038, 0, .038]) m.box(x, plinth + h + .015, -.040, .003, .004, .034, style.trim)
  for (let level = 0; level < floors; level++) {
    windowBand(m, 0, .062 + level * STOREY, -.077, .152, 5)
    windowBand(m, -side * .050, .062 + level * STOREY, .005, .058, 2)
  }
  entry(m, 0, .006, style)
  for (const x of [-.020, .020]) m.box(x, .014, .044, .002, .003, .071, p.limestoneLight)
  for (const z of [.026, .060]) {
    m.box(-side * .068, .021, z, .039, .017, .022, p.cedar)
    m.box(-side * .068, .030, z, .033, .008, .018, '#869875')
  }
}

export function terraceFlats(m: Miniature, style: IslandArchitecture, floors: number, side: number) {
  base(m, .197, .156)
  for (let level = 0; level < floors; level++) {
    const width = .18 - level * .033
    const x = side * (.18 - width) / 2
    const bottom = plinth + STOREY * level
    m.box(x, bottom + STOREY / 2, 0, width, STOREY, .150, style.masonry)
    for (const z of [-.076, .076]) {
      if (level === 0 && z > 0) continue
      windowBand(m, x, bottom + .044, z, width - .019, 3)
    }
    m.box(x, bottom + STOREY, 0, width + .012, .008, .161, style.roof)
    if (level < floors - 1) {
      const edge = x - side * width / 2
      for (const z of [-.065, 0, .065]) m.post(edge, bottom + STOREY + .013, z, .002, .025, p.slate)
      m.box(edge, bottom + STOREY + .025, 0, .004, .004, .136, p.slate)
    }
  }
  entry(m, 0, .077, style)
  for (const x of [-.056, .056]) windowBand(m, x, .057, .077, .044, 2)
}

export function workshops(m: Miniature, style: IslandArchitecture, bays: number) {
  base(m, .202, .159)
  const roof = bays === 3 ? '#687985' : '#a67159'
  m.box(0, plinth + STOREY / 2, 0, .19, STOREY, .15, bays === 3 ? '#bd9076' : style.masonry)
  const run = .196 / bays, rise = .036
  for (let i = 0; i < bays; i++) {
    const x = -.098 + run * (i + .5)
    m.part('block', [x, plinth + STOREY + rise / 2, 0], [Math.hypot(run, rise), .006, .161],
      roof, [0, 0, Math.atan2(rise, run)])
    m.box(x + run / 2 - .002, plinth + STOREY + rise / 2, 0, .005, rise, .151, glazing)
    for (const z of [-.075, .075]) {
      for (let j = 0; j < 4; j++) {
        const h = rise * (j + .5) / 4
        m.box(x + run * ((j + .5) / 4 - .5), plinth + STOREY + h / 2, z, run / 4, h, .005, style.trim)
      }
    }
  }
  windowBand(m, 0, .061, -.077, .161, 6)
  entry(m, 0, .077, style)
  for (const x of [-.058, .058]) windowBand(m, x, .059, .077, .050, 2)
}

// The stone-town gate sits on its own lot, with a passage and two flanking turrets.
export function gatehouse(m: Miniature, style: IslandArchitecture) {
  base(m, .201, .154)
  const gateX = -.023, r = .027, spring = plinth + SETTLEMENT_DOOR - r
  for (const x of [-.071, .042]) {
    m.part('drum', [x, .088, 0], [.032, .163, .058], style.masonry)
    m.part('drum', [x, .162, 0], [.038, .016, .066], p.limestone)
    m.part('peak', [x, .190, 0], [.042, .049, .071], style.roof)
    for (const z of [-.054, .054]) m.box(x, .119, z, .008, .033, .006, p.dark)
  }
  for (const side of [-1, 1]) {
    m.box(gateX + side * (r + .009), plinth + spring / 2, 0, .019, spring, .135, style.masonry)
  }
  for (let i = 0; i < 9; i++) {
    const angle = (i + .5) * Math.PI / 9
    m.part('block', [gateX + .034 * Math.cos(angle), spring + .034 * Math.sin(angle), 0],
      [.018, .015, .138], i % 2 ? p.limestone : style.masonry, [0, 0, angle])
  }
  m.box(gateX, .099, 0, .113, .032, .13, style.masonry)
  for (const z of [-.060, .060]) for (let i = -2; i <= 2; i++) {
    m.box(gateX + i * .022, .124, z, .014, .019, .015, p.limestone)
  }
  m.post(.042, .231, 0, .0025, .041, p.timber)
  m.box(.058, .242, 0, .032, .015, .003, style.trim)
}

// Merchants lived above the hall. The timber upper floor projects over a stone arcade.
export function guildhall(m: Miniature, style: IslandArchitecture) {
  base(m, .181, .156)
  m.box(0, plinth + STOREY / 2, -.007, .148, STOREY, .145, style.masonry)
  entry(m, -.023, .068, style)
  const upper = plinth + STOREY
  m.box(0, upper + STOREY / 2, 0, .178, STOREY, .150, '#d9c6a4')
  for (const side of [-1, 1]) {
    const z = side * .076
    m.box(0, upper, z, .186, .010, .012, p.timber)
    for (const x of [-.084, -.028, .028, .084]) m.box(x, upper + STOREY / 2, z, .008, STOREY, .009, p.cedar)
    for (const x of [-.056, .056]) {
      m.beam([x - .021, upper + .006, z], [x + .021, upper + STOREY - .008, z], .004, p.cedar)
    }
    windowBand(m, 0, upper + .05, z, .034, 2)
  }
  const eave = upper + STOREY, rise = .066, run = .081
  for (const side of [-1, 1]) {
    m.part('block', [0, eave + rise / 2, side * run / 2], [.195, .010, Math.hypot(run, rise)],
      style.roof, [side * Math.atan2(rise, run), 0, 0])
    for (let i = 0; i < 6; i++) {
      m.box(side * .086, eave + rise * (i + .5) / 6, 0, .008, rise / 6 + .001,
        .151 * (1 - (i + .5) / 6), p.cedar)
    }
  }
  m.box(0, eave + rise, 0, .198, .010, .013, style.trim)
}

// Rounded corner block, ribbon windows and a low lantern over its stairwell.
export function cornerBlock(m: Miniature, style: IslandArchitecture, floors: number) {
  base(m, .186, .156)
  for (let i = 0; i < floors; i++) {
    const y = plinth + i * STOREY
    m.box(-.023, y + STOREY / 2, 0, .130, STOREY, .149, style.masonry)
    m.part('round', [.036, y + STOREY / 2, 0], [.056, STOREY, .074], style.masonry)
    m.part('round', [.036, y + .051, 0], [.057, .033, .075], glazing)
    windowBand(m, -.022, y + .051, -.076, .123, 3)
    if (i > 0) windowBand(m, -.022, y + .051, .076, .123, 3)
    m.box(-.023, y + STOREY, 0, .138, .007, .157, style.trim)
    m.part('round', [.036, y + STOREY, 0], [.060, .007, .078], style.trim)
  }
  const roof = plinth + floors * STOREY
  m.box(-.038, roof + .014, -.017, .069, .028, .065, glazing)
  m.box(-.038, roof + .029, -.017, .077, .006, .073, style.roof)
  entry(m, 0, .077, style)
}
