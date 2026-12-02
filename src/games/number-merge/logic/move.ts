/** Sliding and merging. Pure: returns a new board, never changes its input. */
import type { Cell, Direction, Tile } from '../types';
import { toGrid } from './board.ts';

export interface MoveResult {
  readonly tiles: readonly Tile[];
  /** Tiles that merged away, placed on the cell they merged into (the UI slides them there, then removes them). */
  readonly consumed: readonly Tile[];
  /** Points earned: the sum of every new merged tile. */
  readonly points: number;
  /** False when nothing slid or merged: the move is invalid and no tile may spawn. */
  readonly changed: boolean;
  /** Next free tile id after any merges. */
  readonly nextId: number;
}

/**
 * The cells of one row or column, starting from the edge the tiles slide
 * towards. E.g. moving left, line 0 is row 0 from column 0 to the right.
 */
function lineCells(direction: Direction, line: number, size: number): Cell[] {
  return Array.from({ length: size }, (_, i) => {
    const fromEnd = size - 1 - i;
    switch (direction) {
      case 'left':
        return { row: line, col: i };
      case 'right':
        return { row: line, col: fromEnd };
      case 'up':
        return { row: i, col: line };
      case 'down':
        return { row: fromEnd, col: line };
    }
  });
}

/**
 * Slides every tile towards `direction`. Equal neighbours merge into one tile
 * of double value; a tile created by a merge cannot merge again in the same move,
 * so [2, 2, 2, 2] becomes [4, 4], not [8].
 */
export function moveTiles(tiles: readonly Tile[], direction: Direction, size: number, nextId: number): MoveResult {
  const grid = toGrid(tiles, size);
  const moved: Tile[] = [];
  const consumed: Tile[] = [];
  let points = 0;
  let changed = false;
  let id = nextId;

  for (let line = 0; line < size; line++) {
    const cells = lineCells(direction, line, size);
    /** Tiles placed so far in this line, edge first; `mergeable` is false once a tile is the product of a merge. */
    const placed: Array<{ tile: Tile; mergeable: boolean }> = [];

    for (const cell of cells) {
      const tile = grid[cell.row]?.[cell.col];
      if (!tile) continue;
      const last = placed.at(-1);

      if (last && last.mergeable && last.tile.value === tile.value) {
        const target = { row: last.tile.row, col: last.tile.col };
        const merged: Tile = { id: id++, value: tile.value * 2, ...target, origin: 'merged' };
        consumed.push({ ...last.tile, origin: 'moved' }, { ...tile, ...target, origin: 'moved' });
        placed[placed.length - 1] = { tile: merged, mergeable: false };
        points += merged.value;
        changed = true;
        continue;
      }

      const target = cells[placed.length];
      if (!target) continue; // unreachable: a line never holds more tiles than cells
      if (target.row !== tile.row || target.col !== tile.col) changed = true;
      placed.push({ tile: { ...tile, ...target, origin: 'moved' }, mergeable: true });
    }

    for (const { tile } of placed) moved.push(tile);
  }

  return { tiles: moved, consumed, points, changed, nextId: id };
}
