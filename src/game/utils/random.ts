import type { RandomSource } from '../types';

export function randomBetween(min: number, max: number, rng: RandomSource): number {
  return min + (max - min) * rng();
}

/** Picks one item, with probability proportional to its weight. */
export function weightedPick<T>(items: readonly T[], weightOf: (item: T) => number, rng: RandomSource): T {
  const first = items[0];
  if (first === undefined) throw new Error('weightedPick needs at least one item');
  const total = items.reduce((sum, item) => sum + weightOf(item), 0);
  let roll = rng() * total;
  for (const item of items) {
    roll -= weightOf(item);
    if (roll < 0) return item;
  }
  return first;
}

export function lerp(from: number, to: number, t: number): number {
  return from + (to - from) * t;
}
