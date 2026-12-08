// changed by Cursor: tema visual + siluet tower beda per civilization
export type TowerKind = 'industrial' | 'observatory' | 'canopy' | 'clinic' | 'keep' | 'civic'

export type SettlementTheme = {
  id: string
  tower: TowerKind
  cloth: string
  leather: string
  straw: string
  wood: string
  timber: string
  cedar: string
  stone: string
  masonry: string
  roofWood: string
  roofStone: string
  facade: string
  glass: string
  lit: string
  accent: string
  ink: string
  footing: string
  plinth: string
  marketA: string
  marketB: string
}

const themes: Record<string, SettlementTheme> = {
  'matter-energy': {
    id: 'matter-energy', tower: 'industrial',
    cloth: '#d9c4a0', leather: '#8a5a3a', straw: '#b8863a',
    wood: '#8d6a4c', timber: '#4a3428', cedar: '#7a4a32',
    stone: '#c8c2b6', masonry: '#7a7368',
    roofWood: '#6b3a28', roofStone: '#5a2e22',
    facade: '#b8b0a2', glass: '#4a7a88', lit: '#f0b84a',
    accent: '#c4783a', ink: '#2f3a42', footing: '#6a645c',
    plinth: '#7a7870', marketA: '#d4a04a', marketB: '#3a8880',
  },
  'the-earth': {
    id: 'the-earth', tower: 'observatory',
    cloth: '#d6c8a4', leather: '#8f6e48', straw: '#a8944a',
    wood: '#8a7350', timber: '#5a4632', cedar: '#8a6340',
    stone: '#d2c8b0', masonry: '#8a7e68',
    roofWood: '#6a7a4a', roofStone: '#5a6a42',
    facade: '#c8bca0', glass: '#6a8a72', lit: '#d8c86a',
    accent: '#7a9a5a', ink: '#3a4638', footing: '#7a6e58',
    plinth: '#8a8478', marketA: '#b8a458', marketB: '#5a8a68',
  },
  'life-on-earth': {
    id: 'life-on-earth', tower: 'canopy',
    cloth: '#d8d0a8', leather: '#7a6040', straw: '#8aaa58',
    wood: '#6a8a50', timber: '#4a5a32', cedar: '#6a7040',
    stone: '#c8d0b8', masonry: '#708060',
    roofWood: '#3a7a48', roofStone: '#2e6840',
    facade: '#b8c8a8', glass: '#4a9a78', lit: '#c8e070',
    accent: '#5aaa60', ink: '#2a4034', footing: '#5a6848',
    plinth: '#6a7860', marketA: '#88b050', marketB: '#389878',
  },
  'human-life': {
    id: 'human-life', tower: 'clinic',
    cloth: '#f0dcc4', leather: '#c89468', straw: '#e0b878',
    wood: '#e8c8a0', timber: '#8a5848', cedar: '#c88860',
    stone: '#f2e6d8', masonry: '#c0a090',
    roofWood: '#e89878', roofStone: '#d08068',
    facade: '#f0e0d0', glass: '#88c0c0', lit: '#f8d898',
    accent: '#f0a090', ink: '#584040', footing: '#a88878',
    plinth: '#b8a090', marketA: '#f0b070', marketB: '#e89088',
  },
  'human-history': {
    id: 'human-history', tower: 'keep',
    cloth: '#e2c898', leather: '#a87848', straw: '#c9a24a',
    wood: '#c8a070', timber: '#644536', cedar: '#996342',
    stone: '#e2ceaa', masonry: '#aa8d73',
    roofWood: '#a84939', roofStone: '#7a2e22',
    facade: '#d9cdb4', glass: '#547d87', lit: '#f5d45e',
    accent: '#dca65e', ink: '#39464a', footing: '#926e50',
    plinth: '#8f928d', marketA: '#e7af58', marketB: '#38918a',
  },
  'human-society': {
    id: 'human-society', tower: 'civic',
    cloth: '#e8e0cc', leather: '#908070', straw: '#a8b0a0',
    wood: '#d0c8b8', timber: '#504848', cedar: '#787068',
    stone: '#f4eee4', masonry: '#989088',
    roofWood: '#3a5a6a', roofStone: '#2e4848',
    facade: '#ece6dc', glass: '#5a8890', lit: '#e0d080',
    accent: '#2e7874', ink: '#2c3840', footing: '#787068',
    plinth: '#888480', marketA: '#c0b088', marketB: '#2e7874',
  },
}

export function settlementTheme(civilizationId: string): SettlementTheme {
  return themes[civilizationId] ?? themes['human-history']
}
