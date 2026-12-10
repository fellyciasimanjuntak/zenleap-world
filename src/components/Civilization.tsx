import { useEffect, useMemo } from 'react'
import { BUILDING_WIDTH_SCALE, BUILDING_DEPTH_SCALE, BUILDING_HEIGHT_SCALE } from './landmarks/buildingScale'
import { Miniature } from './landmarks/miniature'
import { architectureFor } from './landmarks/islandArchitecture'
import { drawSettlementBuilding, drawSettlementMarker } from './landmarks/settlementModels'
import type { SettlementPlot } from './settlementLayout'

type Props = {
  domainId: string
  plots: SettlementPlot[]
  marker: SettlementPlot | null
  shape: number
  phase: number
}

export function Civilization({ domainId, plots, marker, shape, phase }: Props) {
  const geometry = useMemo(() => {
    const district = new Miniature()
    const style = architectureFor(domainId)
    function buildOn(plot: SettlementPlot, draw: () => void) {
      district.at(plot.x, plot.y, plot.z, plot.yaw, draw, [BUILDING_WIDTH_SCALE, BUILDING_HEIGHT_SCALE, BUILDING_DEPTH_SCALE])
    }
    plots.forEach((plot, index) => {
      buildOn(plot, () => drawSettlementBuilding(district, shape, index, style, plot.rearRow))
    })
    if (marker) buildOn(marker, () => drawSettlementMarker(district, shape, phase, style))
    return district.geometry()
  }, [domainId, plots, marker, shape, phase])
  useEffect(() => () => geometry.dispose(), [geometry])

  return <mesh geometry={geometry} castShadow receiveShadow>
    <meshStandardMaterial vertexColors roughness={.84}/>
  </mesh>
}
