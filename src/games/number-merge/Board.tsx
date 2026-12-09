import { cssVars } from '../../utils/cssVars';
import type { Tile as TileData } from './types';
import { Tile } from './Tile';
import type { SwipeHandlers } from './useMoveInput';
import styles from './Board.module.css';

interface BoardProps {
  readonly tiles: readonly TileData[];
  /** Tiles merged away in the last move; drawn underneath while they slide into place. */
  readonly consumed: readonly TileData[];
  readonly size: number;
  readonly swipeHandlers: SwipeHandlers;
}

/** The square board: empty cells underneath, tiles on top. Sized by CSS to fit its parent's size container. */
export function Board({ tiles, consumed, size, swipeHandlers }: BoardProps) {
  // A short summary for screen readers; the tiles themselves are visual.
  const label = `Board: ${tiles.length} tiles, highest ${tiles.reduce((max, t) => Math.max(max, t.value), 0)}`;
  return (
    <div className={styles.board} role="img" aria-label={label} style={cssVars({ '--size': size })} {...swipeHandlers}>
      <div className={styles.cells} aria-hidden="true">
        {Array.from({ length: size * size }, (_, i) => (
          <div key={i} className={styles.cell} />
        ))}
      </div>
      {consumed.map((tile) => (
        <Tile key={tile.id} value={tile.value} row={tile.row} col={tile.col} origin={tile.origin} consumed />
      ))}
      {tiles.map((tile) => (
        <Tile key={tile.id} value={tile.value} row={tile.row} col={tile.col} origin={tile.origin} />
      ))}
    </div>
  );
}
