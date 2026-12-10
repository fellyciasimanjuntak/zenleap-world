import {
  BoxGeometry, BufferGeometry, Color, ConeGeometry, CylinderGeometry, DodecahedronGeometry,
  Euler, ExtrudeGeometry, Shape, Float32BufferAttribute, IcosahedronGeometry, Matrix3, Matrix4, Quaternion,
  SphereGeometry, TorusGeometry, Vector3,
} from 'three'

import { LANDMARK_DOOR } from './buildingScale'

export type XYZ = [number, number, number]
const origin: XYZ = [0, 0, 0]
const unit: XYZ = [1, 1, 1]
const parts = {
  block: new BoxGeometry(1, 1, 1),
  round: new CylinderGeometry(1, 1, 1, 18),
  taper: new CylinderGeometry(.76, 1, 1, 16),
  drum: new CylinderGeometry(.86, 1, 1, 8),
  peak: new ConeGeometry(1, 1, 8),
  crystal: new ConeGeometry(.85, 1, 5),
  sphere: new SphereGeometry(1, 18, 12),
  dome: new SphereGeometry(1, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2),
  stone: new DodecahedronGeometry(1, 0),
  pebble: new IcosahedronGeometry(1, 0),
  hoop: new TorusGeometry(1, .075, 8, 32),
}

const paints = {
  limestone: '#e2ceaa', limestoneLight: '#fff0cc', masonry: '#aa8d73', foot: '#867969',
  timber: '#644536', cedar: '#996342', clay: '#c66949', tile: '#a84939', tileLight: '#e49368',
  dark: '#344653', glass: '#74c8ce', glassLight: '#b9e5df', brass: '#dca65e', copper: '#b77250',
  patina: '#3b8984', patinaLight: '#74b9aa', chalk: '#f2dfbf', slate: '#44637a',
  mustard: '#e7af58', canvas: '#f7dca4', water: '#56bdc5', coral: '#e68b7f',
}
export const p = paints

type Part = keyof typeof parts
const colors = new Map<string, Color>()

// Bake the small construction pieces into one vertex-coloured mesh per unlock.
// A tiled roof or colonnade can use dozens of pieces without adding draw calls.
export class Miniature {
  private vertices: number[] = []
  private normals: number[] = []
  private colors: number[] = []
  private indices: number[] = []
  private world = new Matrix4()

  at(x: number, y: number, z: number, yaw: number, draw: () => void, scale: number | XYZ = 1) {
    const previous = this.world
    const local = new Matrix4().makeRotationY(yaw).scale(typeof scale === 'number' ? new Vector3().setScalar(scale) : new Vector3(...scale))
    this.world = previous.clone().multiply(local.setPosition(x, y, z))
    draw()
    this.world = previous
  }

  part(part: Part, pos: XYZ, scale: XYZ, paint: string, rotation: XYZ = origin) {
    const transform = new Matrix4().compose(
      new Vector3(...pos), new Quaternion().setFromEuler(new Euler(...rotation)), new Vector3(...scale),
    )
    this.bake(parts[part], transform, paint)
  }

  relief(outline: [number, number][], depth: number, paint: string) {
    const shape = new Shape()
    shape.moveTo(...outline[0])
    for (const point of outline.slice(1)) shape.lineTo(...point)
    shape.closePath()
    const solid = new ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: .0015, bevelThickness: .0015, bevelSegments: 2 })
    this.bake(solid, new Matrix4(), paint)
    solid.dispose()
  }

  box(x: number, y: number, z: number, w: number, h: number, d: number, color: string) {
    this.part('block', [x, y, z], [w, h, d], color)
  }

  post(x: number, y: number, z: number, radius: number, height: number, color: string) {
    this.part('round', [x, y, z], [radius, height, radius], color)
  }

  beam(a: XYZ, b: XYZ, radius: number, paint: string) {
    const start = new Vector3(...a), end = new Vector3(...b)
    const direction = end.clone().sub(start)
    const transform = new Matrix4().compose(start.lerp(end, .5),
      new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), direction.clone().normalize()),
      new Vector3(radius, direction.length(), radius))
    this.bake(parts.round, transform, paint)
  }

  ridge(points: XYZ[], radius: number, paint: string) {
    points.slice(1).forEach((b, i) => this.beam(points[i], b, radius, paint))
  }

  private bake(geometry: BufferGeometry, local: Matrix4, paint: string) {
    const matrix = this.world.clone().multiply(local)
    const normalMatrix = new Matrix3().getNormalMatrix(matrix)
    const position = geometry.getAttribute('position'), normal = geometry.getAttribute('normal')
    const index = geometry.index
    const color = colors.get(paint) ?? new Color(paint)
    colors.set(paint, color)
    const point = new Vector3()
    const first = this.vertices.length / 3
    const count = index?.count ?? position.count
    for (let i = 0; i < count; i++) this.indices.push(first + (index ? index.getX(i) : i))
    for (let j = 0; j < position.count; j++) {
      point.fromBufferAttribute(position, j).applyMatrix4(matrix)
      this.vertices.push(point.x, point.y, point.z)
      point.fromBufferAttribute(normal, j).applyMatrix3(normalMatrix).normalize()
      this.normals.push(point.x, point.y, point.z)
      this.colors.push(color.r, color.g, color.b)
    }
  }

  geometry() {
    const result = new BufferGeometry()
    result.setIndex(this.indices)
    result.setAttribute('position', new Float32BufferAttribute(this.vertices, 3))
    result.setAttribute('normal', new Float32BufferAttribute(this.normals, 3))
    result.setAttribute('color', new Float32BufferAttribute(this.colors, 3))
    result.computeBoundingSphere()
    return result
  }
}

export function stoneBase(m: Miniature, w: number, d: number) {
  m.box(0, .016, 0, w + .04, .043, d + .04, p.foot)
  m.box(0, .048, 0, w + .018, .027, d + .018, p.limestone)
}

export function windows(m: Miniature, width: number, y: number, z: number, count: number) {
  const spacing = width / count
  for (let i = 0; i < count; i++) {
    const x = -width / 2 + (i + .5) * spacing
    const w = Math.min(spacing * .55, .076)
    m.box(x, y, z, w + .018, .097, .014, p.timber)
    m.box(x, y, z + .01, w, .075, .012, '#739799')
    m.box(x, y - .048, z + .012, w + .027, .014, .027, p.limestoneLight)
    m.box(x, y, z + .018, .006, .073, .005, p.chalk)
  }
}

export function gable(m: Miniature, w: number, zDepth: number, wallHeight: number, rise: number, color = p.tile) {
  const run = zDepth / 2 + .026
  const ridgeY = wallHeight + rise
  const angle = Math.atan2(rise, run)
  const slope = Math.hypot(run, rise)
  for (const side of [-1, 1]) {
    m.part('block', [0, (ridgeY + wallHeight) / 2, side * run / 2], [w + .06, .035, slope], color, [side * angle, 0, 0])
    for (let row = 1; row < 5; row++) {
      const t = row / 5
      m.box(0, ridgeY - rise * t + .012, side * run * t, w + .065, .012, .013,
        color === p.tile ? '#bc6952' : color)
    }
    m.box(0, wallHeight - .012, side * run, w + .072, .032, .022, p.timber)
  }
  for (const side of [-1, 1]) {
    const x = side * w * .5
    // Fill the triangular gable with overlapping weatherboards.
    for (let i = 0; i < 8; i++) {
      m.box(x, wallHeight + rise * (i + .5) / 8, 0, .023, rise / 8 + .002,
        (1 - (i + .5) / 8) * zDepth, p.cedar)
    }
  }
  m.box(0, ridgeY + .025, 0, w + .071, .027, .039, color === p.tile ? p.tileLight : p.brass)
}

export function house(m: Miniature, w = .42, d = .29, h = .24, roof = p.tile, wall = p.limestone) {
  stoneBase(m, w, d)
  m.box(0, .05 + h / 2, 0, w, h, d, wall)
  m.box(0, .071, 0, w + .012, .036, d + .014, p.cedar)
  for (const x of [-w / 2, w / 2]) {
    for (const z of [-d / 2, d / 2]) m.box(x, .05 + h / 2, z, .022, h, .022, p.timber)
  }
  m.box(0, .045 + LANDMARK_DOOR / 2, d / 2 + .009, .063, LANDMARK_DOOR, .018, p.timber)
  m.box(0, .045, d / 2 + .042, .117, .029, .072, p.masonry)
  for (const side of [-1, 1]) {
    m.at(side * w * .30, 0, 0, 0, () => windows(m, .1, h * .68 + .04, d / 2, 1))
  }
  const eave = h + .055
  const rise = d * .40
  gable(m, w, d, eave, rise, roof)
  // Seat the flue into the pitched roof. Only a short stack clears the tiles.
  const chimneyZ = -d * .16
  const roofAtStack = eave + rise * (1 - Math.abs(chimneyZ) / (d / 2 + .026))
  m.box(-w * .31, roofAtStack + .010, chimneyZ, .038, .096, .038, p.masonry)
  m.box(-w * .31, roofAtStack + .060, chimneyZ, .049, .012, .049, p.foot)
}

export function colonnade(m: Miniature, w: number, h: number, z: number, n: number) {
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + i * w / (n - 1)
    m.post(x, .07, z, .044, .041, p.masonry)
    m.part('taper', [x, h / 2 + .077, z], [.029, h, .029], p.chalk)
    m.box(x, h + .079, z, .076, .037, .073, p.limestoneLight)
  }
  m.box(0, h + .114, z, w + .109, .052, .105, p.limestone)
}

export function rotunda(m: Miniature, radius: number, height: number) {
  m.post(0, height / 2, 0, radius, height, p.limestone)
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2
    m.at(Math.sin(a) * radius, height * .50, Math.cos(a) * radius, a, () => {
      m.box(0, 0, 0, radius * .29, height * .56, .012, p.dark)
      m.box(0, 0, .009, radius * .18, height * .45, .012, p.glass)
    })
  }
  m.post(0, height, 0, radius * 1.09, .04, p.masonry)
  m.part('dome', [0, height + .012, 0], [radius * 1.08, radius * .87, radius * 1.08], p.patina)
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4
    const points: XYZ[] = Array.from({ length: 7 }, (_, j) => {
      const phi = j * Math.PI / 12, radiusAt = radius * 1.083 * Math.cos(phi)
      return [radiusAt * Math.cos(a), height + .012 + radius * .875 * Math.sin(phi), radiusAt * Math.sin(a)]
    })
    m.ridge(points, .0055, p.patinaLight)
  }
  m.post(0, height + radius * .87 + .03, 0, .024, .075, p.brass)
}

export function rock(m: Miniature, xyz: XYZ, scale: XYZ = unit, color = '#797a73') {
  m.part('stone', xyz, scale, color, [.17, xyz[0] * 4, .1])
}
