import { BUILDING_WIDTH_SCALE, BUILDING_DEPTH_SCALE } from './landmarks/buildingScale'
import type { SettlementLayout, SettlementPlot } from './settlementLayout'

type Point = [number, number]
export type SettlementRoad = { points: Point[]; widths: number[]; doorstep: boolean }

// Every segment is straight in plan. Closely spaced samples let its surface
// follow the terrain without adding bends to the street.
function segment(from: Point, to: Point, width: number, doorstep = false): SettlementRoad {
  const dx = to[0] - from[0], dz = to[1] - from[1]
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / .019))
  const points = Array.from({ length: steps + 1 }, (_, i): Point => [
    from[0] + dx * i / steps, from[1] + dz * i / steps,
  ])
  return { points, widths: points.map(() => width), doorstep }
}

export function buildSettlementRoads(layout: SettlementLayout, homes: SettlementPlot[],
  marker: SettlementPlot | null, shape: number, phase: number): SettlementRoad[] {
  if (!homes.length) return []
  const { avenueZ, entranceX, entranceZ } = layout
  const junctions = new Set([entranceX])
  const roads = [segment([entranceX, entranceZ], [entranceX, avenueZ], .032)]

  function connect(plot: SettlementPlot, offset: number, depth: number) {
    const facing = plot.z < avenueZ ? 1 : -1
    const x = plot.x + facing * offset * BUILDING_WIDTH_SCALE
    const doorZ = plot.z + facing * depth * BUILDING_DEPTH_SCALE
    roads.push(segment([x, doorZ], [x, avenueZ], .018, true))
    junctions.add(x)
  }
  for (const home of homes) {
    connect(home, shape === 2 || shape === 3 ? -.023 : 0, [.085, .058, .071, .071, .077][shape])
  }
  if (marker) connect(marker, 0, phase === 3 ? .019 : .075)

  const crossings = [...junctions].sort((a, b) => a - b)
  for (let i = 1; i < crossings.length; i++) {
    roads.push(segment([crossings[i - 1], avenueZ], [crossings[i], avenueZ], .033))
  }
  return roads
}

export function roadClearance(roads: SettlementRoad[], x: number, z: number) {
  let nearest = Infinity
  for (const road of roads) {
    const [a, b] = [road.points[0], road.points[road.points.length - 1]]
    const dx = b[0] - a[0], dz = b[1] - a[1]
    const fraction = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)))
    nearest = Math.min(nearest, Math.hypot(x - a[0] - fraction * dx, z - a[1] - fraction * dz) - road.widths[0])
  }
  return nearest
}
