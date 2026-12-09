import { memo } from 'react';
import { cssVars } from '../../utils/cssVars';
import { tileColors } from './config';
import type { TileOrigin } from './types';
import styles from './Board.module.css';

interface TileProps {
  readonly value: number;
  readonly row: number;
  readonly col: number;
  /** How the tile got here in the last move: picks its entrance animation. */
  readonly origin: TileOrigin;
  /** Merged away this move: slides into its partner's cell underneath the new tile. */
  readonly consumed?: boolean;
}

/** Text size steps down as numbers get longer, so 4- and 5-digit tiles still fit. */
function digitsClass(value: number): string | undefined {
  const digits = String(value).length;
  if (digits <= 2) return undefined;
  if (digits === 3) return styles.digits3;
  return digits === 4 ? styles.digits4 : styles.digits5;
}

const ORIGIN_CLASS: Readonly<Record<TileOrigin, string | undefined>> = {
  spawned: styles.spawned,
  merged: styles.merged,
  moved: undefined,
};

/**
 * One numbered tile, placed on its cell with a CSS transform. Because each tile
 * keeps its React key (its id) while it slides, changing its cell animates it.
 * Memoised: only tiles that change re-render.
 */
export const Tile = memo(function Tile({ value, row, col, origin, consumed = false }: TileProps) {
  const colors = tileColors(value);
  const className = [styles.tile, digitsClass(value), consumed ? styles.consumed : ORIGIN_CLASS[origin]].filter(Boolean).join(' ');
  return (
    <div className={className} style={cssVars({ '--row': row, '--col': col, '--tile-bg': colors.background, '--tile-fg': colors.text })}>
      {value}
    </div>
  );
});
