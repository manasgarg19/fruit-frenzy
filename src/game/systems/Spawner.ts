import { FRUITS, HAZARDS, ITEM } from '../config/gameConfig';
import type { DifficultyLevel, FallingItemKind, RandomSource } from '../types';
import { randomBetween, weightedPick } from '../utils/random';

export interface SpawnRequest {
  readonly kind: FallingItemKind;
  readonly x: number;
}

const FRUIT_LIST = Object.values(FRUITS);
const HAZARD_LIST = Object.values(HAZARDS);
/** Attempts at finding a spawn position far enough from the previous one. */
const POSITION_ATTEMPTS = 6;
/** The first item appears sooner than a full interval, so play starts promptly. */
const FIRST_SPAWN_HEAD_START = 0.6;

/**
 * Decides when and where items appear. Fairness rules:
 * - never two hazards (bomb, spike, dynamite) in a row;
 * - consecutive items keep a minimum horizontal gap, so a bomb never hides a fruit.
 */
export class Spawner {
  private readonly rng: RandomSource;
  private sinceLastSpawnMs = 0;
  private lastX: number | null = null;
  private lastWasBomb = false;
  private primed = false;

  constructor(rng: RandomSource = Math.random) {
    this.rng = rng;
  }

  /** Returns a spawn request when one is due this frame, otherwise null. */
  update(deltaMs: number, difficulty: DifficultyLevel, minX: number, maxX: number): SpawnRequest | null {
    if (!this.primed) {
      this.sinceLastSpawnMs = difficulty.spawnIntervalMs * FIRST_SPAWN_HEAD_START;
      this.primed = true;
    }
    this.sinceLastSpawnMs += deltaMs;
    if (this.sinceLastSpawnMs < difficulty.spawnIntervalMs) return null;
    this.sinceLastSpawnMs -= difficulty.spawnIntervalMs;

    const kind = this.chooseKind(difficulty.bombChance, difficulty.step);
    const x = this.chooseX(minX, maxX);
    this.lastWasBomb = kind in HAZARDS;
    this.lastX = x;
    return { kind, x };
  }

  private chooseKind(hazardChance: number, step: number): FallingItemKind {
    if (!this.lastWasBomb && this.rng() < hazardChance) {
      const unlocked = HAZARD_LIST.filter((hazard) => step >= hazard.unlockStep);
      return weightedPick(unlocked, (hazard) => hazard.spawnWeight, this.rng).kind;
    }
    return weightedPick(FRUIT_LIST, (fruit) => fruit.spawnWeight, this.rng).kind;
  }

  private chooseX(minX: number, maxX: number): number {
    let x = randomBetween(minX, maxX, this.rng);
    const last = this.lastX;
    if (last === null) return x;
    for (let attempt = 1; attempt < POSITION_ATTEMPTS && Math.abs(x - last) < ITEM.minSpawnGapX; attempt++) {
      x = randomBetween(minX, maxX, this.rng);
    }
    return x;
  }
}
