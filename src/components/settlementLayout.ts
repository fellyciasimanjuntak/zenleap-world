import type { Coast } from './islandTerrain'

// The rear terrace contains the complete landmark collection, including the
// mill wheel's full sweep. Reserving it before unlocks keeps old houses in place.
export const LANDMARK_DISTRICT = { scale: .70, z: -.20 } as const
export const SETTLEMENT_FOOTPRINT_RADIUS = .145
export type SettlementPlot = {
  x: number; y: number; z: number; yaw: number; scale: number; radius: number
}
export type SettlementLayout = { plots: SettlementPlot[]; marker?: SettlementPlot }
const lotCount = 11 // ten residences and a civic square
// changed by Cursor: jarak antar lot + ke landmark diperbesar biar layout gak saling nutup
const streetGap = .072
const districtGap = .078
const terrainProbes = Array.from({ length: 24 }, (_, i) => {
  const angle = i * Math.PI / 12
  return [Math.cos(angle), Math.sin(angle)] as const
})

export function brookPath(): [number, number][] {
  return Array.from({ length: 61 }, (_, i) => {
    const t = i / 60
    return [-.73 + t * .96 + Math.sin(t * 9) * .045, .62 + t * .49 + .048 * Math.sin(t * 11)]
  })
}
const brook = brookPath()

function districtDistance(x: number, z: number) {
  const { scale, z: offset } = LANDMARK_DISTRICT
  const dx = Math.max(0, Math.abs(x) - scale)
  const dz = Math.max(0, offset - .50 * scale - z, z - (offset + .56 * scale))
  return Math.hypot(dx, dz)
}

function planLot(coast: Coast, x: number, z: number, scale: number): SettlementPlot | undefined {
  const radius = SETTLEMENT_FOOTPRINT_RADIUS * scale
  if (districtDistance(x, z) < radius + districtGap) return
  if (Math.hypot(x, z) + radius > coast.radius(Math.atan2(z, x))) return
  // The rendered stream is a strip up to .047 wide on each side of the path.
  // The extra margin covers the distance between consecutive path samples.
  if (coast.id === 'the-earth' && brook.some(([px, pz]) => Math.hypot(x - px, z - pz) < radius + .078)) return

  let low = coast.surfaceHeight(x, z), high = low
  for (const [dx, dz] of terrainProbes) {
    const y = coast.surfaceHeight(x + dx * radius, z + dz * radius)
    low = Math.min(low, y)
    high = Math.max(high, y)
    if (low < .18 || high - low > .026 * scale) return
  }
  // The footing has depth below the local origin. Rest it at the high side
  // so skirts enter the ground all around without tilting the walls.
  const yaw = z > .25 ? Math.PI : 0
  return { x, y: high, z, yaw, scale, radius }
}

function streetLots(coast: Coast, scale: number, offsetX: number, offsetZ: number) {
  const lots: SettlementPlot[] = []
  const pitch = 2 * SETTLEMENT_FOOTPRINT_RADIUS * scale + streetGap
  const rowSpacing = pitch * Math.sqrt(3) / 2
  const streetAngle = .16 * Math.sin(coast.phase)
  const cos = Math.cos(streetAngle), sin = Math.sin(streetAngle)
  for (let row = -5; row <= 5; row++) {
    for (let column = -7; column <= 7; column++) {
      const u = (column + (Math.abs(row) % 2) / 2 + offsetX) * pitch
      const v = (row + offsetZ) * rowSpacing + .07 * Math.sin(2.9 * u + coast.phase)
      const lot = planLot(coast, u * cos - v * sin, u * sin + v * cos, scale)
      if (!lot) continue
      // Curving streets follow each island's own bearing. Check their actual lot edges.
      if (lots.every(p => Math.hypot(lot.x - p.x, lot.z - p.z) >= lot.radius + p.radius + .035)) {
        lots.push(lot)
      }
    }
  }
  return lots
}

// Keep the square on the village side and populate the nearest streets first.
function aroundSquare(lots: SettlementPlot[]): SettlementLayout {
  const distanceToSquare = (p: SettlementPlot) => Math.hypot(p.x, p.z - .48)
  const [marker, ...homes] = lots.sort((a, b) => distanceToSquare(a) - distanceToSquare(b))
  if (!marker) return { plots: [] }
  const distance = (p: SettlementPlot) => Math.hypot(p.x - marker.x, p.z - marker.z)
  homes.sort((a, b) => distance(a) - distance(b))
  for (const home of homes) home.yaw = Math.atan2(marker.x - home.x, marker.z - home.z)
  return { plots: homes.slice(0, lotCount - 1), marker }
}

export function buildSettlementLayout(coast: Coast): SettlementLayout {
  let best: SettlementPlot[] = []
  // Try several street alignments for each footprint size. Shrinking all
  // plots together retains a full street gap and the established shoreline.
  for (const scale of [1, .95, .90, .85, .80, .75, .70]) {
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 5; col++) {
        const lots = streetLots(coast, scale, col / 5, row / 4)
        if (lots.length >= lotCount) return aroundSquare(lots)
        if (lots.length > best.length) best = lots
      }
    }
  }
  return aroundSquare(best)
}
