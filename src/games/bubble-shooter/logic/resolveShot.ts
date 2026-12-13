/** What happens when a shot settles: matching, popping, dropping and points. */
import type { BubbleColor, Cell } from '../types';
import type { Board, PlacedBubble } from './board.ts';
import { findColorGroup, findFloating } from './matching.ts';

export interface ScoringRules {
  /** Smallest same-colour group that pops. */
  readonly minMatch: number;
  readonly popPoints: number;
  /** Dropped bubbles are worth more: they reward clever shots. */
  readonly dropPoints: number;
  /** Awarded per unused shot when a level is cleared. */
  readonly bonusPerShotLeft: number;
}

export interface ShotOutcome {
  readonly popped: readonly PlacedBubble[];
  readonly dropped: readonly PlacedBubble[];
  readonly points: number;
}

function take(board: Board, cells: readonly Cell[]): PlacedBubble[] {
  const taken: PlacedBubble[] = [];
  for (const cell of cells) {
    const color = board.get(cell);
    if (!color) continue;
    taken.push({ cell, color });
    board.remove(cell);
  }
  return taken;
}

/**
 * Places the shot bubble, pops its group if it is big enough, then drops
 * everything left hanging. Mutates `board` and reports what was removed.
 */
export function resolveShot(board: Board, cell: Cell, color: BubbleColor, rules: ScoringRules): ShotOutcome {
  board.set(cell, color);
  const group = findColorGroup(board, cell);
  if (group.length < rules.minMatch) return { popped: [], dropped: [], points: 0 };

  const popped = take(board, group);
  const dropped = take(board, findFloating(board));
  return { popped, dropped, points: popped.length * rules.popPoints + dropped.length * rules.dropPoints };
}

export function levelClearBonus(shotsLeft: number, rules: ScoringRules): number {
  return Math.max(0, shotsLeft) * rules.bonusPerShotLeft;
}
