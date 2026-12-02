import { tileColors } from './config';

/** A mid-game board for the home-page card, drawn with the game's own tile colours. 0 = empty. */
const BOARD = [
  [2, 0, 4, 2],
  [8, 16, 0, 4],
  [32, 64, 128, 8],
  [2048, 1024, 256, 512],
] as const;

const CELL = 22;
const GAP = 3;
const SIZE = 4 * CELL + 5 * GAP;

export function NumberMergeThumbnail() {
  return (
    <svg viewBox={`-30 -2 ${SIZE + 60} ${SIZE + 4}`} width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="nm-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2a2466" />
          <stop offset="1" stopColor="#141338" />
        </linearGradient>
      </defs>
      <rect x="-30" y="-2" width={SIZE + 60} height={SIZE + 4} fill="url(#nm-bg)" />
      <rect width={SIZE} height={SIZE} rx="6" fill="rgba(255,255,255,0.1)" />
      {BOARD.flatMap((line, row) =>
        line.map((value, col) => {
          const x = GAP + col * (CELL + GAP);
          const y = GAP + row * (CELL + GAP);
          if (!value) return <rect key={`${row}-${col}`} x={x} y={y} width={CELL} height={CELL} rx="3.5" fill="rgba(255,255,255,0.07)" />;
          const colors = tileColors(value);
          const fontSize = value >= 1000 ? 7 : value >= 100 ? 8.5 : 10.5;
          return (
            <g key={`${row}-${col}`}>
              <rect x={x} y={y} width={CELL} height={CELL} rx="3.5" fill={colors.background} />
              <text
                x={x + CELL / 2}
                y={y + CELL / 2}
                dy="0.35em"
                textAnchor="middle"
                fontSize={fontSize}
                fontWeight="700"
                fontFamily="'Fredoka Variable', 'Fredoka', system-ui, sans-serif"
                fill={colors.text}
              >
                {value}
              </text>
            </g>
          );
        }),
      )}
    </svg>
  );
}
