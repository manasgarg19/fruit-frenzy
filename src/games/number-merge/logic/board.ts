/** Read-only queries over a list of tiles. */
import type { Cell, Tile } from '../types';

/** The board as rows of cells, each holding a tile or null. */
export function toGrid(tiles: readonly Tile[], size: number): Array<Array<Tile | null>> {
  const grid = Array.from({ length: size }, () => Array.from<Tile | null>({ length: size }).fill(null));
  for (const tile of tiles) {
    const row = grid[tile.row];
    if (row) row[tile.col] = tile;
  }
  return grid;
}

/** Empty cells in reading order (left to right, top to bottom). */
export function emptyCells(tiles: readonly Tile[], size: number): Cell[] {
  const cells: Cell[] = [];
  toGrid(tiles, size).forEach((line, row) => {
    line.forEach((tile, col) => {
      if (!tile) cells.push({ row, col });
    });
  });
  return cells;
}

/** Whether any move would change the board: an empty cell, or two equal tiles side by side. */
export function canMove(tiles: readonly Tile[], size: number): boolean {
  if (tiles.length < size * size) return true;
  const grid = toGrid(tiles, size);
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      const value = grid[row]?.[col]?.value;
      if (value === undefined) return true;
      if (grid[row]?.[col + 1]?.value === value || grid[row + 1]?.[col]?.value === value) return true;
    }
  }
  return false;
}

export function highestTile(tiles: readonly Tile[]): number {
  return tiles.reduce((max, tile) => Math.max(max, tile.value), 0);
}
