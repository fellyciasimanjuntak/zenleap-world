// changed by Cursor: notifications reuse existing ZenLeap world discoveries/landmarks
import { domainSeed } from '../world'
import { artifacts } from './artifacts'

export type WorldDiscovery = {
  id: string
  name: string
  domainName: string
  description: string
  glyph: string
  accent: string
  kind: 'landmark' | 'knowledge'
}

const landmarkGlyphs = ['◆', '◇', '▣', '◎', '▲', '◈']

export const worldDiscoveries: WorldDiscovery[] = [
  ...domainSeed.flatMap((domain, di) =>
    domain.discoveries.map((name, i) => ({
      id: `world-${domain.id}-${i}`,
      name: name.replace(/\b\w/g, c => c.toUpperCase()),
      domainName: domain.name,
      description: `Discovered on the ${domain.name} island in Dunia Bila.`,
      glyph: landmarkGlyphs[(di + i) % landmarkGlyphs.length],
      accent: domain.accent,
      kind: 'landmark' as const,
    })),
  ),
  ...artifacts.map(a => ({
    id: a.id,
    name: a.name,
    domainName: a.subject,
    description: a.historicalContext,
    glyph: a.glyph,
    accent: a.accent,
    kind: 'knowledge' as const,
  })),
]

export function getWorldDiscovery(id: string) {
  return worldDiscoveries.find(d => d.id === id)
}
