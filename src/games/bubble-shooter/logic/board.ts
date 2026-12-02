import type { BubbleColor, Cell, GridGeometry, RandomSource } from '../types';
import { cellKey, colsInRow, neighbours } from './hexGrid.ts';

/** Letters used in level layouts. */
export const LAYOUT_LEGEND: Readonly<Record<string, BubbleColor>> = {
  R: 'red',
  Y: 'yellow',
  G: 'green',
  B: 'blue',
  P: 'purple',
  O: 'orange',
};
const EMPTY_CELL = '.';

export interface PlacedBubble {
  readonly cell: Cell;
  readonly color: BubbleColor;
}

/** Which bubbles occupy which cells. Pure data: no rendering, no timing. */
export class Board {
  readonly geometry: GridGeometry;
  private readonly bubbles = new Map<string, PlacedBubble>();

  constructor(geometry: GridGeometry) {
    this.geometry = geometry;
  }

  /** Builds a board from a level layout. Throws on malformed layouts so mistakes surface during development. */
  static fromLayout(geometry: GridGeometry, layout: readonly string[]): Board {
    const board = new Board(geometry);
    layout.forEach((line, row) => {
      const expected = colsInRow(geometry, row);
      if (line.length !== expected) {
        throw new Error(`Layout row ${row} has ${line.length} cells, expected ${expected}`);
      }
      [...line].forEach((char, col) => {
        if (char === EMPTY_CELL) return;
        const color = LAYOUT_LEGEND[char];
        if (!color) throw new Error(`Unknown layout character "${char}" at row ${row}, col ${col}`);
        board.set({ row, col }, color);
      });
    });
    return board;
  }

  get size(): number {
    return this.bubbles.size;
  }

  get(cell: Cell): BubbleColor | undefined {
    return this.bubbles.get(cellKey(cell))?.color;
  }

  has(cell: Cell): boolean {
    return this.bubbles.has(cellKey(cell));
  }

  set(cell: Cell, color: BubbleColor): void {
    this.bubbles.set(cellKey(cell), { cell, color });
  }

  remove(cell: Cell): void {
    this.bubbles.delete(cellKey(cell));
  }

  all(): IterableIterator<PlacedBubble> {
    return this.bubbles.values();
  }

  /** Colours still on the board, in a stable order. */
  colors(): BubbleColor[] {
    return [...new Set([...this.bubbles.values()].map((bubble) => bubble.color))].sort();
  }

  /** An empty cell a bubble may stick to: touching the ceiling or another bubble. */
  canAttach(cell: Cell): boolean {
    if (this.has(cell)) return false;
    return cell.row === 0 || neighbours(this.geometry, cell).some((next) => this.has(next));
  }
}

/**
 * Colour for the next shot: one that is still on the board, so every shot can
 * make progress. Falls back to `palette` once the board is empty.
 */
export function pickShotColor(board: Board, palette: readonly BubbleColor[], random: RandomSource): BubbleColor {
  const choices = board.size > 0 ? board.colors() : palette;
  const index = Math.min(choices.length - 1, Math.floor(random() * choices.length));
  const color = choices[index];
  if (!color) throw new Error('pickShotColor needs at least one colour');
  return color;
}
