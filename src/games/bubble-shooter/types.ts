/** Bubble Shooter types. Free of Phaser and React imports so every layer (and plain Node tests) can use them. */

export type BubbleColor = 'red' | 'yellow' | 'green' | 'blue' | 'purple' | 'orange';

/** A slot in the hexagonal grid. Odd rows are shifted half a bubble to the right. */
export interface Cell {
  readonly row: number;
  readonly col: number;
}

export interface Point {
  readonly x: number;
  readonly y: number;
}

/** Shape of the bubble grid, in logical pixels. */
export interface GridGeometry {
  /** Bubbles in an even row; odd rows hold one fewer. */
  readonly cols: number;
  readonly radius: number;
  /** y of the ceiling (top edge of row 0). */
  readonly top: number;
  /** Rows that fit above the danger line. A bubble landing in row `rows` or below fills the board. */
  readonly rows: number;
}

export interface LevelDefinition {
  readonly id: number;
  /** Shots available to clear the board. */
  readonly shots: number;
  /**
   * One string per row, top first, one character per cell: a colour letter
   * (see LAYOUT_LEGEND) or `.` for empty. Odd rows are one character shorter.
   */
  readonly layout: readonly string[];
}

/** Random number source in [0, 1). Injectable so the logic can be tested deterministically. */
export type RandomSource = () => number;
