/** Shared game types. Kept free of Phaser and React imports so both layers can use them. */

export type FruitKind = 'apple' | 'orange' | 'banana' | 'watermelon';

/** Things that cost lives when caught. */
export type HazardKind = 'bomb' | 'spike' | 'dynamite';

export type FallingItemKind = FruitKind | HazardKind;

export interface HazardDefinition {
  readonly kind: HazardKind;
  /** Lives lost when caught. */
  readonly lifeCost: number;
  /** Relative weight among hazards; higher means more common. */
  readonly spawnWeight: number;
  /** Speed step (see DIFFICULTY.speedStepSeconds) from which this hazard can appear. */
  readonly unlockStep: number;
  /** Fall speed multiplier relative to fruit. */
  readonly speedMultiplier: number;
  /** Side-to-side sway amplitude in logical pixels per second (0 = falls straight). */
  readonly swaySpeed: number;
}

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
  /** 0-based speed step; increases every DIFFICULTY.speedStepSeconds. */
  readonly step: number;
}

/** Random number source in [0, 1). Injectable so systems can be tested deterministically. */
export type RandomSource = () => number;
