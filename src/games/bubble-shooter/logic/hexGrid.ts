/**
 * Hexagonal grid maths ("odd-r" offset layout): bubbles in odd rows sit half a
 * bubble to the right and each row is one radius·√3 below the previous one,
 * so neighbouring bubbles touch exactly.
 */
import type { Cell, GridGeometry, Point } from '../types';

export function rowHeight(geometry: GridGeometry): number {
  return geometry.radius * Math.sqrt(3);
}

export function isOffsetRow(row: number): boolean {
  return row % 2 === 1;
}

export function colsInRow(geometry: GridGeometry, row: number): number {
  return isOffsetRow(row) ? geometry.cols - 1 : geometry.cols;
}

/** Width of the play area: exactly one even row of bubbles. */
export function gridWidth(geometry: GridGeometry): number {
  return geometry.cols * geometry.radius * 2;
}

/**
 * Whether a cell exists horizontally and is not above the ceiling. Rows below
 * `geometry.rows` still count, so a shot can land there and fill the board.
 */
export function isInGrid(geometry: GridGeometry, cell: Cell): boolean {
  return cell.row >= 0 && cell.col >= 0 && cell.col < colsInRow(geometry, cell.row);
}

export function cellKey(cell: Cell): string {
  return `${cell.row},${cell.col}`;
}

/** Centre of a cell. */
export function cellToPoint(geometry: GridGeometry, cell: Cell): Point {
  const { radius } = geometry;
  return {
    x: radius * (2 * cell.col + 1 + (isOffsetRow(cell.row) ? 1 : 0)),
    y: geometry.top + radius + cell.row * rowHeight(geometry),
  };
}

/** The cell whose centre is closest to `point` (approximate between rows; use for candidate searches). */
export function pointToCell(geometry: GridGeometry, point: Point): Cell {
  const { radius } = geometry;
  const row = Math.max(0, Math.round((point.y - geometry.top - radius) / rowHeight(geometry)));
  const shift = isOffsetRow(row) ? radius : 0;
  const rawCol = Math.round((point.x - radius - shift) / (radius * 2));
  const col = Math.min(colsInRow(geometry, row) - 1, Math.max(0, rawCol));
  return { row, col };
}

// Row/column offsets of the six touching cells, which differ for shifted rows.
const EVEN_ROW_NEIGHBOURS = [[-1, -1], [-1, 0], [0, -1], [0, 1], [1, -1], [1, 0]] as const;
const ODD_ROW_NEIGHBOURS = [[-1, 0], [-1, 1], [0, -1], [0, 1], [1, 0], [1, 1]] as const;

/** The up-to-six cells touching `cell` that exist in the grid. */
export function neighbours(geometry: GridGeometry, cell: Cell): Cell[] {
  const offsets = isOffsetRow(cell.row) ? ODD_ROW_NEIGHBOURS : EVEN_ROW_NEIGHBOURS;
  const result: Cell[] = [];
  for (const [dRow, dCol] of offsets) {
    const next = { row: cell.row + dRow, col: cell.col + dCol };
    if (isInGrid(geometry, next)) result.push(next);
  }
  return result;
}

/**
 * Cells near `point`: every centre within two bubble diameters horizontally
 * and one row vertically. Covers all bubbles a moving bubble can touch there,
 * whichever cell `pointToCell` rounded to.
 */
export function cellsAround(geometry: GridGeometry, point: Point): Cell[] {
  const centre = pointToCell(geometry, point);
  const result: Cell[] = [];
  for (let row = centre.row - 1; row <= centre.row + 1; row++) {
    for (let col = centre.col - 2; col <= centre.col + 2; col++) {
      const cell = { row, col };
      if (isInGrid(geometry, cell)) result.push(cell);
    }
  }
  return result;
}
