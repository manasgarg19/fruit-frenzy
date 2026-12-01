/** Shared game types. Kept free of Phaser and React imports so both layers can use them. */

export type FruitKind = 'apple' | 'orange' | 'banana' | 'watermelon';

export type FallingItemKind = FruitKind | 'bomb';

export interface FruitDefinition {
  readonly kind: FruitKind;
  readonly points: number;
  /** Relative spawn weight; higher means more common. */
  readonly spawnWeight: number;
}

export type GameOverReason = 'time-up' | 'out-of-lives';

export interface GameResult {
  readonly score: number;
  readonly reason: GameOverReason;
}

/** What the HUD shows. Sent whenever any value changes. */
export interface RoundSnapshot {
  readonly score: number;
  readonly lives: number;
  readonly secondsLeft: number;
}

export interface DifficultyLevel {
  readonly spawnIntervalMs: number;
  readonly fallSpeed: number;
  readonly bombChance: number;
}

/** Random number source in [0, 1). Injectable so systems can be tested deterministically. */
export type RandomSource = () => number;
