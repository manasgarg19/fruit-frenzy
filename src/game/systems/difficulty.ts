import { DIFFICULTY } from '../config/gameConfig';
import type { DifficultyLevel } from '../types';
import { lerp } from '../utils/random';

/** Difficulty at a point in the round, where progress runs 0 (start) → 1 (end). */
export function getDifficulty(progress: number): DifficultyLevel {
  const t = Math.min(1, Math.max(0, progress)) ** DIFFICULTY.curveExponent;
  return {
    spawnIntervalMs: lerp(DIFFICULTY.spawnIntervalMs.start, DIFFICULTY.spawnIntervalMs.end, t),
    fallSpeed: lerp(DIFFICULTY.fallSpeed.start, DIFFICULTY.fallSpeed.end, t),
    bombChance: lerp(DIFFICULTY.bombChance.start, DIFFICULTY.bombChance.end, t),
  };
}
