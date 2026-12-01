import { DIFFICULTY } from '../config/gameConfig';
import type { DifficultyLevel } from '../types';
import { lerp } from '../utils/random';

/**
 * Difficulty at a point in the round. `progress` runs 0 (start) → 1 (end) and
 * smoothly ramps spawn rate and hazard chance; fall speed instead jumps up a
 * step every DIFFICULTY.speedStepSeconds of `elapsedSeconds`.
 */
export function getDifficulty(progress: number, elapsedSeconds: number): DifficultyLevel {
  const t = Math.min(1, Math.max(0, progress)) ** DIFFICULTY.curveExponent;
  const step = Math.max(0, Math.floor(elapsedSeconds / DIFFICULTY.speedStepSeconds));
  const { start, stepMultiplier, max } = DIFFICULTY.fallSpeed;
  return {
    spawnIntervalMs: lerp(DIFFICULTY.spawnIntervalMs.start, DIFFICULTY.spawnIntervalMs.end, t),
    fallSpeed: Math.min(max, start * stepMultiplier ** step),
    bombChance: lerp(DIFFICULTY.bombChance.start, DIFFICULTY.bombChance.end, t),
    step,
  };
}
