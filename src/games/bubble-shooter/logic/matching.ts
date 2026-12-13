/** Graph searches over the board: same-colour groups and bubbles cut off from the ceiling. */
import type { Cell } from '../types';
import type { Board } from './board.ts';
import { cellKey, neighbours } from './hexGrid.ts';

/** Every bubble connected to `start` through bubbles of the same colour (including `start`). Empty if `start` is empty. */
export function findColorGroup(board: Board, start: Cell): Cell[] {
  const color = board.get(start);
  if (!color) return [];
  const seen = new Set([cellKey(start)]);
  const group: Cell[] = [];
  const stack = [start];
  for (let cell = stack.pop(); cell; cell = stack.pop()) {
    group.push(cell);
    for (const next of neighbours(board.geometry, cell)) {
      const key = cellKey(next);
      if (!seen.has(key) && board.get(next) === color) {
        seen.add(key);
        stack.push(next);
      }
    }
  }
  return group;
}

/** Bubbles with no path of touching bubbles to the ceiling (row 0). These fall. */
export function findFloating(board: Board): Cell[] {
  const anchored = new Set<string>();
  const stack: Cell[] = [];
  for (const { cell } of board.all()) {
    if (cell.row === 0) {
      anchored.add(cellKey(cell));
      stack.push(cell);
    }
  }
  for (let cell = stack.pop(); cell; cell = stack.pop()) {
    for (const next of neighbours(board.geometry, cell)) {
      const key = cellKey(next);
      if (!anchored.has(key) && board.has(next)) {
        anchored.add(key);
        stack.push(next);
      }
    }
  }
  return [...board.all()].filter(({ cell }) => !anchored.has(cellKey(cell))).map(({ cell }) => cell);
}
