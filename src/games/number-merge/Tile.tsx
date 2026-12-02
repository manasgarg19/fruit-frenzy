import { memo } from 'react';
import { cssVars } from '../../utils/cssVars';
import { tileColors } from './config';
import styles from './Board.module.css';

interface TileProps {
  readonly value: number;
  readonly row: number;
  readonly col: number;
}

/** Text size steps down as numbers get longer, so 4- and 5-digit tiles still fit. */
function digitsClass(value: number): string | undefined {
  const digits = String(value).length;
  if (digits <= 2) return undefined;
  if (digits === 3) return styles.digits3;
  return digits === 4 ? styles.digits4 : styles.digits5;
}

/** One numbered tile, placed on its cell with a CSS transform. Memoised: only tiles that change re-render. */
export const Tile = memo(function Tile({ value, row, col }: TileProps) {
  const colors = tileColors(value);
  return (
    <div
      className={[styles.tile, digitsClass(value)].filter(Boolean).join(' ')}
      style={cssVars({ '--row': row, '--col': col, '--tile-bg': colors.background, '--tile-fg': colors.text })}
    >
      {value}
    </div>
  );
});
