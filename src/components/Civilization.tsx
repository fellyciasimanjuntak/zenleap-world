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
    plots.forEach((plot, index) => {
      buildOn(plot, () => drawSettlementBuilding(district, shape, index, civilizationId))
    })
    if (marker) buildOn(marker, () => drawSettlementMarker(district, shape, phase, civilizationId))
    return district.geometry()
  }, [plots, marker, shape, phase, civilizationId])
  useEffect(() => () => geometry.dispose(), [geometry])

  return <mesh geometry={geometry} castShadow receiveShadow>
    <meshStandardMaterial vertexColors roughness={.84}/>
  </mesh>
}
