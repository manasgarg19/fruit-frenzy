import type { SpawnRoll, Tile } from '../types';
import { emptyCells } from './board.ts';

/** Rolls the dice for one new tile. The only impure part of the game; call it in event handlers, not in the logic. */
export function rollSpawn(random: () => number = Math.random): SpawnRoll {
  return { cell: random(), value: random() };
}

/** A new 2 (or, with `fourChance`, a 4) on an empty cell chosen by `roll`. Null when the board is full. */
export function spawnTile(tiles: readonly Tile[], size: number, roll: SpawnRoll, id: number, fourChance: number): Tile | null {
  const cells = emptyCells(tiles, size);
  const cell = cells[Math.min(cells.length - 1, Math.floor(roll.cell * cells.length))];
  if (!cell) return null;
  return { id, value: roll.value < fourChance ? 4 : 2, ...cell, origin: 'spawned' };
}
