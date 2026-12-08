import { useEffect, useMemo } from 'react'
import { Miniature } from './landmarks/miniature'
import { drawSettlementBuilding, drawSettlementMarker } from './landmarks/settlementModels'
import type { SettlementPlot } from './settlementLayout'

type Props = {
  plots: SettlementPlot[]
  marker: SettlementPlot | null
  shape: number
  phase: number
  civilizationId: string
}

// changed by Cursor: pass civilizationId biar tema gedung konsisten per pulau
export function Civilization({ plots, marker, shape, phase, civilizationId }: Props) {
  const geometry = useMemo(() => {
    const district = new Miniature()
    function buildOn(plot: SettlementPlot, draw: () => void) {
      district.at(plot.x, plot.y, plot.z, plot.yaw, draw, plot.scale)
    }
    // changed by Cursor: tower cuma di plot belakang; depan tetap rumah batu
    const rearCut = plots.length
      ? [...plots].sort((a, b) => a.z - b.z)[Math.max(0, Math.ceil(plots.length / 2) - 1)].z
      : 0
    plots.forEach((plot, index) => {
      const lotShape = shape === 4 && plot.z > rearCut ? 3 : shape
      buildOn(plot, () => drawSettlementBuilding(district, lotShape, index, civilizationId))
    })
    if (marker) buildOn(marker, () => drawSettlementMarker(district, shape, phase, civilizationId))
    return district.geometry()
  }, [plots, marker, shape, phase, civilizationId])
  useEffect(() => () => geometry.dispose(), [geometry])

  return <mesh geometry={geometry} castShadow receiveShadow>
    <meshStandardMaterial vertexColors roughness={.84}/>
  </mesh>
}
