import type { GameRules } from './types';

/** Classic rules: 4 × 4 board, reach 2048, one new tile in ten is a 4. */
export const RULES: GameRules = {
  size: 4,
  winValue: 2048,
  fourChance: 0.1,
};

/** Tiles on the board when a game starts. */
export const START_TILES = 2;
