/** Number Merge types. Free of React imports so the logic can run (and be tested) anywhere. */

export type Direction = 'up' | 'down' | 'left' | 'right';

/** How a tile reached its cell in the last move; drives its animation. */
export type TileOrigin = 'spawned' | 'moved' | 'merged';

export interface Tile {
  /** Stable while the tile slides, so the UI can animate it. A merge creates a new id. */
  readonly id: number;
  readonly value: number;
  readonly row: number;
  readonly col: number;
  readonly origin: TileOrigin;
}

export interface Cell {
  readonly row: number;
  readonly col: number;
}

export interface GameRules {
  /** Tiles per side. */
  readonly size: number;
  /** Creating this tile wins the game. */
  readonly winValue: number;
  /** Chance a new tile is a 4 instead of a 2. */
  readonly fourChance: number;
}

/**
 * Two random numbers in [0, 1) that decide where a new tile appears and
 * whether it is a 2 or a 4. Rolled outside the game logic, so the logic stays
 * pure and tests can choose exact outcomes.
 */
export interface SpawnRoll {
  readonly cell: number;
  readonly value: number;
}
