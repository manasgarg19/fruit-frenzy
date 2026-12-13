import type { GameRules } from './types';

/** Matches the platform slug; also namespaces this game's saved data. */
export const GAME_ID = 'number-merge';

/** Classic rules: 4 × 4 board, reach 2048, one new tile in ten is a 4. */
export const RULES: GameRules = {
  size: 4,
  winValue: 2048,
  fourChance: 0.1,
};

/** Tiles on the board when a game starts. */
export const START_TILES = 2;

export interface TileColors {
  readonly background: string;
  readonly text: string;
}

/**
 * Original palette: cool, light tiles for small numbers warming up to gold at
 * 2048. Every tile also shows its number, so colour is never the only cue.
 * White text sits only on tiles dark enough for large-text contrast (3:1+).
 */
const TILE_COLORS: Readonly<Record<number, TileColors>> = {
  2: { background: '#f4f1ff', text: '#3b2550' },
  4: { background: '#e2d9ff', text: '#3b2550' },
  8: { background: '#86e3d3', text: '#123a40' },
  16: { background: '#45c8e2', text: '#0e2f3a' },
  32: { background: '#2f86e0', text: '#ffffff' },
  64: { background: '#5160ee', text: '#ffffff' },
  128: { background: '#7f4ff0', text: '#ffffff' },
  256: { background: '#b03fe0', text: '#ffffff' },
  512: { background: '#d83a9a', text: '#ffffff' },
  1024: { background: '#e0512c', text: '#ffffff' },
  2048: { background: '#ffc83d', text: '#3b2550' },
};

/** Beyond 2048: dark tiles with gold numbers. */
const BEYOND_COLORS: TileColors = { background: '#1d1b3a', text: '#ffc83d' };

export function tileColors(value: number): TileColors {
  return TILE_COLORS[value] ?? BEYOND_COLORS;
}
