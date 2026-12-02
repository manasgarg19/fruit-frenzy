import type { LevelDefinition } from './types';
import { GRID } from './config.ts';
import { generateLayout } from './logic/levelGenerator.ts';
import { seededRandom } from './logic/random.ts';

/**
 * Hand-made opening levels. Letters: R red, Y yellow, G green, B blue,
 * P purple, O orange, `.` empty. Even rows have 11 cells, odd rows 10.
 */
const HANDMADE: readonly LevelDefinition[] = [
  {
    // Three colours in tidy pairs: learn to aim and match.
    id: 1,
    shots: 30,
    layout: [
      'RRYYBBRRYYB',
      'RYYBBRRYYB',
      'BBRRYYBBRRY',
      'BRRYYBBRRY',
      'YYBBRRYYBBR',
    ],
  },
  {
    // A fourth colour and an extra row.
    id: 2,
    shots: 32,
    layout: [
      'GGRRYYBBGGR',
      'GRRYYBBGGR',
      'BBYYGGRRYYB',
      'BYYGGRRYYB',
      'RRBBYYGGBBR',
      'RBBYYGGBBR',
    ],
  },
  {
    // Gaps and hanging columns: drop shots and bank shots start to pay off.
    id: 3,
    shots: 30,
    layout: [
      'RRBBGGGBBRR',
      'RYBBGGBBYR',
      'YY.BBGBB.YY',
      'YGR.BB.RGY',
      'GGRR.B.RRGG',
      'GBRR..RRBG',
      'BB.Y...Y.BB',
    ],
  },
];

const LETTERS = ['R', 'Y', 'B', 'G', 'P', 'O'] as const;

/** Difficulty curve for generated levels: more rows and colours, smaller clusters, tighter shot budget. */
function generatedLevel(id: number): LevelDefinition {
  const step = id - HANDMADE.length - 1; // 0 for the first generated level
  const rows = Math.min(GRID.rows - 4, 7 + Math.floor(step / 3));
  const colorCount = step < 3 ? 4 : step < 9 ? 5 : 6;
  const clustering = Math.max(0.25, 0.36 - step * 0.01);
  const layout = generateLayout(GRID, { rows, letters: LETTERS.slice(0, colorCount), clustering }, seededRandom(id * 7919 + 13));
  const bubbles = layout.join('').replaceAll('.', '').length;
  // Shot budget as a share of the bubble count, shrinking with each level.
  const shots = Math.ceil(bubbles * Math.max(0.56, 0.66 - step * 0.01));
  return { id, shots, layout };
}

/** Level `id` (1-based). Levels never run out: past the hand-made ones they are generated. */
export function getLevel(id: number): LevelDefinition {
  return HANDMADE[id - 1] ?? generatedLevel(id);
}
