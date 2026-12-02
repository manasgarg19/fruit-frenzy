import { cssVars } from '../../utils/cssVars';
import type { Tile as TileData } from './types';
import { Tile } from './Tile';
import styles from './Board.module.css';

interface BoardProps {
  readonly tiles: readonly TileData[];
  readonly size: number;
}

/** The square board: empty cells underneath, tiles on top. Sized by CSS to fit its parent's size container. */
export function Board({ tiles, size }: BoardProps) {
  // A short summary for screen readers; the tiles themselves are visual.
  const label = `Board: ${tiles.length} tiles, highest ${tiles.reduce((max, t) => Math.max(max, t.value), 0)}`;
  return (
    <div className={styles.board} role="img" aria-label={label} style={cssVars({ '--size': size })}>
      <div className={styles.cells} aria-hidden="true">
        {Array.from({ length: size * size }, (_, i) => (
          <div key={i} className={styles.cell} />
        ))}
      </div>
      {tiles.map((tile) => (
        <Tile key={tile.id} value={tile.value} row={tile.row} col={tile.col} />
      ))}
    </div>
  );
}
