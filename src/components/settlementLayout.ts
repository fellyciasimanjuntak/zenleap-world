import { LANDMARK_SCALE } from './landmarks/buildingScale'
import type { Coast } from './islandTerrain'

// Both standard cameras look toward -Z. Keep the exhibition on the near terrace
// and place every housing footprint, including the civic tower, behind it.
export const LANDMARK_DISTRICT = { scale: LANDMARK_SCALE, z: .235 } as const
const halfWidth = .160
const halfDepth = .106
const rearOfLandmarks = LANDMARK_DISTRICT.z - .50 * LANDMARK_DISTRICT.scale
export type SettlementPlot = {
  x: number; y: number; z: number; yaw: number; rearRow: boolean; radius: number
}
export type SettlementLayout = {
  plots: SettlementPlot[]
  marker: SettlementPlot
  avenueZ: number
  entranceX: number
  entranceZ: number
}

function parcel(coast: Coast, x: number, z: number, rearRow: boolean): SettlementPlot | undefined {
  let low = Infinity, high = -Infinity
  for (const dx of [-halfWidth, 0, halfWidth]) {
    for (const dz of [-halfDepth, 0, halfDepth]) {
      const y = coast.surfaceHeight(x + dx, z + dz)
      low = Math.min(low, y)
      high = Math.max(high, y)
    }
  }
  if (low < .19 || high - low > .055) return
  return { x, z, y: high, yaw: rearRow ? 0 : Math.PI, rearRow, radius: Math.hypot(halfWidth, halfDepth) }
}

export function buildSettlementLayout(coast: Coast): SettlementLayout | null {
  // Shift the street to fit the coast. A floor and a doorway keep the same size on every island.
  const nearZ = rearOfLandmarks - .029 - halfDepth
  const setback = .147
  const avenueZ = nearZ - setback
  for (const pitch of [.37, .35, .34]) {
    for (const entranceX of [0, -.05, .05, -.10, .10, -.15, .15]) {
      const lots: SettlementPlot[] = []
      for (let col = 0; col < 8; col++) {
        const x = entranceX + (col - 3.5) * pitch
        for (const rearRow of [true, false]) {
          const lot = parcel(coast, x, avenueZ + (rearRow ? -setback : setback), rearRow)
          if (lot) lots.push(lot)
        }
      }
      if (lots.length < 11) continue
      const marker = lots.find(p => p.rearRow)!
      const homes = lots.filter(p => p !== marker)
      homes.sort((a, b) => Math.abs(a.x - entranceX) - Math.abs(b.x - entranceX) || a.z - b.z)
      return { plots: homes.slice(0, 10), marker, avenueZ, entranceX, entranceZ: rearOfLandmarks }
    }
  }
  return null
}
