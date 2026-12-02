/**
 * Builds layouts for levels beyond the hand-made ones. Seeded by level
 * number, so Level N is the same board for every player.
 */
import type { GridGeometry, RandomSource } from '../types';
import { colsInRow, isOffsetRow } from './hexGrid.ts';

export interface GeneratorParams {
  readonly rows: number;
  /** Layout letters to use (see LAYOUT_LEGEND). */
  readonly letters: readonly string[];
  /** 0–1: chance a bubble copies a touching bubble's colour. Higher = bigger clusters = easier. */
  readonly clustering: number;
}

function pick<T>(items: readonly T[], random: RandomSource): T {
  const item = items[Math.min(items.length - 1, Math.floor(random() * items.length))];
  if (item === undefined) throw new Error('pick needs a non-empty list');
  return item;
}

/** A fully filled layout (no gaps, so nothing starts out floating). */
export function generateLayout(geometry: GridGeometry, params: GeneratorParams, random: RandomSource): string[] {
  const grid: string[][] = [];
  for (let row = 0; row < params.rows; row++) {
    const line: string[] = [];
    for (let col = 0; col < colsInRow(geometry, row); col++) {
      // Already-filled touching cells: left, and the two above.
      const above = grid[row - 1] ?? [];
      const upLeft = isOffsetRow(row) ? col : col - 1;
      const touching = [line[col - 1], above[upLeft], above[upLeft + 1]].filter((c): c is string => c !== undefined);
      line.push(touching.length > 0 && random() < params.clustering ? pick(touching, random) : pick(params.letters, random));
    }
    grid.push(line);
  }
  return grid.map((line) => line.join(''));
}
