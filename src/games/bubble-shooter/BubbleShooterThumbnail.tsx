import { BUBBLE_PAINT } from './config';
import type { BubbleColor } from './types';

/** A small hand-placed board: [column, row, colour]. Odd rows sit half a bubble to the right. */
const CLUSTER: ReadonlyArray<readonly [number, number, BubbleColor]> = [
  [0, 0, 'red'], [1, 0, 'red'], [2, 0, 'yellow'], [3, 0, 'blue'], [4, 0, 'blue'], [5, 0, 'purple'], [6, 0, 'green'], [7, 0, 'green'],
  [0, 1, 'yellow'], [1, 1, 'yellow'], [2, 1, 'blue'], [3, 1, 'purple'], [4, 1, 'purple'], [5, 1, 'green'], [6, 1, 'red'],
  [1, 2, 'green'], [2, 2, 'blue'], [3, 2, 'red'], [5, 2, 'yellow'], [6, 2, 'red'],
  [2, 3, 'red'], [5, 3, 'yellow'],
];

const R = 10;
const ROW_H = R * Math.sqrt(3);
const COLORS = Object.keys(BUBBLE_PAINT) as BubbleColor[];

/** Card art drawn from the game's own palette: a bubble cluster, an aim line with a bank shot, and the launcher. */
export function BubbleShooterThumbnail() {
  return (
    <svg viewBox="0 0 160 100" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="bs-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4c56c9" />
          <stop offset="1" stopColor="#23307f" />
        </linearGradient>
        {COLORS.map((color) => (
          <radialGradient key={color} id={`bs-${color}`} cx="0.36" cy="0.3" r="0.75">
            <stop offset="0" stopColor={BUBBLE_PAINT[color].light} />
            <stop offset="0.45" stopColor={BUBBLE_PAINT[color].base} />
            <stop offset="1" stopColor={BUBBLE_PAINT[color].dark} />
          </radialGradient>
        ))}
      </defs>
      <rect width="160" height="100" fill="url(#bs-bg)" />
      <g transform="translate(0 -2)">
        {CLUSTER.map(([col, row, color]) => (
          <circle key={`${col}-${row}`} cx={R + col * 2 * R + (row % 2) * R} cy={R + row * ROW_H} r={R - 0.6} fill={`url(#bs-${color})`} />
        ))}
      </g>
      {/* Bank shot: launcher → right wall → gap in the cluster */}
      <polyline points="80,86 152,52 84,26" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeDasharray="0.1 6" opacity="0.85" />
      <circle cx="84" cy="26" r={R - 1.5} fill="none" stroke="#fff" strokeWidth="1.5" opacity="0.8" />
      <circle cx="80" cy="92" r="15" fill="#2b2f6b" stroke="rgba(255,255,255,0.25)" strokeWidth="2" />
      <circle cx="80" cy="91" r={R - 0.6} fill="url(#bs-red)" />
    </svg>
  );
}
