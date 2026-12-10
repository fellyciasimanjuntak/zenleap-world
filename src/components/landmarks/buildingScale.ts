// The conservatory doorway is 0.128 units tall before the landmark group transform.
export const LANDMARK_SCALE = .76
export const DOOR_METRES = 2.1
export const STOREY_METRES = 3
export const LANDMARK_DOOR = .128
export const UNITS_PER_METRE = LANDMARK_DOOR * LANDMARK_SCALE / DOOR_METRES

export const SETTLEMENT_DOOR = .060
export const BUILDING_HEIGHT_SCALE = LANDMARK_DOOR * LANDMARK_SCALE / SETTLEMENT_DOOR
export const STOREY = STOREY_METRES * UNITS_PER_METRE / BUILDING_HEIGHT_SCALE
export const BUILDING_WIDTH_SCALE = 1.4
export const BUILDING_DEPTH_SCALE = .95
