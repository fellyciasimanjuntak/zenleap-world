import { STOREY } from './buildingScale'
import { Miniature, p } from './miniature'

type TowerFloor = (m: Miniature, y: number, floor: number, count: number, variant: number) => void
type Crown = (m: Miniature, y: number, variant: number) => void
export type IslandArchitecture = {
  masonry: string; roof: string; trim: string
  floor: TowerFloor; crown: Crown
}

const h = STOREY
const ink = '#404b51'

function sawtooth(m: Miniature, y: number, v: number) {
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * .047
    m.part('block', [x, y + .014, 0], [.052, .007, .113], p.patina, [0, 0, .45])
    m.box(x + .021, y + .013, 0, .006, .028, .110, p.glassLight)
  }
  m.post(v % 2 ? -.05 : .05, y + .026, -.038, .013, .075, p.copper)
}

const foundry: IslandArchitecture = {
  masonry: '#bf8666', roof: '#507c7c', trim: p.copper, crown: sawtooth,
  floor(m, y, i, count, v) {
    const w = i > count - 3 ? .123 : .150
    m.box(0, y + h / 2, 0, w, h, .108, '#546b70')
    for (const side of [-1, 1]) {
      const z = side * .057
      m.box(0, y + .045, z, w * .85, .029, .004, '#95bfc0')
      for (const x of [-w / 2, w / 2]) m.box(x, y + h / 2, z, .009, h, .012, p.copper)
      const sign = (i + v) % 2 ? 1 : -1
      m.beam([-w / 2 * sign, y + .004, z], [w / 2 * sign, y + h, z], .004, p.mustard)
    }
    m.box(0, y + h - .004, 0, w + .015, .008, .132, ink)
  },
}

const geology: IslandArchitecture = {
  masonry: '#ccb59a', roof: '#946447', trim: '#a16f50',
  floor(m, y, i, count, v) {
    const r = .094 - Math.floor(i / 3) * .007
    m.part('drum', [0, y + h / 2, 0], [r, h, r * .90], '#b7a288')
    m.part('drum', [0, y + .050, 0], [r + .002, .021, r * .90 + .002], '#4a737b')
    m.part('drum', [0, y + h - .006, 0], [r + .009, .015, r * .90 + .009],
      ['#cb976e', '#e7d3a6', '#a77557'][(i + v) % 3])
    if (i === count - 1) m.post(0, y + h, 0, .054, .012, p.masonry)
  },
  crown(m, y, v) {
    m.part('drum', [0, y + .012, 0], [.051, .025, .045], p.limestone)
    m.part('dome', [0, y + .024, 0], [.040, v % 2 ? .025 : .039, .040], '#78a6a3')
  },
}

const botanical: IslandArchitecture = {
  masonry: '#c0c7a6', roof: '#518767', trim: '#798f55',
  floor(m, y, i, _count, v) {
    const x = Math.floor((i + v) / 2) % 2 ? .018 : -.018
    m.box(x, y + h / 2, 0, .116, h, .118, '#82a6a0')
    for (const z of [-.060, .060]) {
      for (const dx of [-.048, 0, .048]) m.box(x + dx, y + h / 2, z, .006, h, .005, p.chalk)
    }
    m.box(0, y + h - .005, 0, .179, .011, .144, '#d0c9aa')
    const terrace = -Math.sign(x) * .068
    m.box(terrace, y + h + .003, 0, .034, .009, .122, '#587655')
    for (const z of [-.039, .008, .043]) {
      m.part('pebble', [terrace, y + h + .013, z], [.015, .014, .020], '#739749')
    }
  },
  crown(m, y) {
    // Roof lanterns leave the large glass dome exclusive to the conservatory.
    for (const side of [-1, 1]) {
      m.part('block', [side * .023, y + .011, 0], [.050, .006, .090], '#9fc6be', [0, 0, -side * .42])
      for (const z of [-.042, 0, .042]) {
        m.beam([0, y + .023, z], [side * .047, y + .002, z], .002, p.patina)
      }
    }
    m.box(0, y + .024, 0, .005, .004, .094, p.patina)
  },
}

const medical: IslandArchitecture = {
  masonry: '#e4d9cf', roof: '#648c97', trim: '#cc7968',
  floor(m, y, i, count, v) {
    // Twin rounded wings join at a glazed circulation core; one wing steps down.
    m.box(0, y + h / 2, 0, .059, h, .075, '#558c97')
    for (const side of [-1, 1]) {
      if (i === count - 1 && side === (v % 2 ? -1 : 1)) continue
      const x = side * .040
      m.part('round', [x, y + h / 2, 0], [.052, h, .064], '#e8e0cf')
      m.part('round', [x, y + .049, 0], [.053, .028, .065], '#6a9aa2')
    }
    m.box(0, y + h - .009, .041, .047, .010, .005, '#cf8572')
  },
  crown(m, y, v) {
    const x = v % 2 ? .040 : -.040
    m.post(x, y + .004, 0, .049, .010, '#98ad9e')
    m.box(x, y + .011, 0, .045, .005, .009, p.chalk)
    m.box(x, y + .011, 0, .009, .005, .045, p.chalk)
  },
}

const archives: IslandArchitecture = {
  masonry: '#d4a386', roof: '#9e5140', trim: '#965442',
  floor(m, y, i, count) {
    const w = i >= count - 2 ? .126 : .150
    m.box(0, y + h / 2, 0, w, h, .118, '#ad7058')
    for (const side of [-1, 1]) {
      for (const x of [-.041, 0, .041]) {
        m.box(x, y + .038, side * .060, .022, .041, .005, '#52616a')
        m.part('round', [x, y + .058, side * .061], [.011, .005, .011], '#52616a', [Math.PI / 2, 0, 0])
      }
    }
    m.box(0, y + h - .004, 0, w + .009, .009, .130, p.limestone)
  },
  crown(m, y, v) {
    m.box(0, y + .014, 0, .112, .029, .099, p.limestone)
    m.part('peak', [0, y + .056, 0], [.080, .060, .072], v % 2 ? p.tile : p.patina)
    m.part('round', [0, y + .018, .050], [.012, .005, .012], p.chalk, [Math.PI / 2, 0, 0])
  },
}

const civic: IslandArchitecture = {
  masonry: '#d7c5a6', roof: '#526f84', trim: '#4a827e',
  floor(m, y, i, count, v) {
    const tier = i === count - 1 ? 2 : i >= Math.ceil(count / 2) - v % 2 ? 1 : 0
    const w = .158 - tier * .029, d = .131 - tier * .020
    m.box(0, y + h / 2, 0, w, h, d, '#6a9197')
    for (const side of [-1, 1]) {
      for (const x of [-w / 2, 0, w / 2]) m.box(x, y + h / 2, side * d / 2, .012, h, .012, p.limestone)
      m.box(0, y + .009, side * d / 2, w, .016, .006, p.patina)
    }
    m.box(0, y + h - .003, 0, w + .009, .006, d + .009, p.chalk)
  },
  crown(m, y, v) {
    m.box(0, y + .012, 0, .084, .024, .065, p.limestone)
    if (v % 3 === 1) {
      m.part('dome', [0, y + .024, 0], [.041, .038, .031], p.patina)
    } else {
      m.box(0, y + .035, 0, .052, .024, .042, p.patina)
      for (const x of v % 3 === 2 ? [-.016, .016] : [0]) {
        m.box(x, y + .059, 0, .013, .026, .020, p.brass)
      }
    }
  },
}

const architecture: Record<string, IslandArchitecture> = {
  'matter-energy': foundry, 'the-earth': geology, 'life-on-earth': botanical,
  'human-life': medical, 'human-history': archives, 'human-society': civic,
}
export const architectureFor = (domainId: string) => architecture[domainId] ?? civic
