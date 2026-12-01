/**
 * Central tuning values for gameplay. Every gameplay number lives here,
 * so balancing never means hunting through scenes and systems.
 */
import type { FruitDefinition, FruitKind, HazardDefinition, HazardKind } from '../types';

/**
 * The play area is always GAME_WIDTH logical pixels wide. Its height follows
 * the screen's shape (within limits), so tall phones fill the screen with no
 * bars while every player still gets the same horizontal room to move.
 */
export const GAME_WIDTH = 540;

/** Allowed width / height ratios for the play area (portrait). */
export const GAME_ASPECT = {
  /** Tallest supported shape (~20:9 phones). */
  min: 0.45,
  /** Widest shape; wider screens get side margins instead. */
  max: 0.625,
} as const;

/**
 * The canvas renders at up to this multiple of the logical size, so artwork
 * stays crisp on high-density phone screens. Capped to protect budget GPUs.
 */
export const MAX_RENDER_SCALE = 1.5;

/** Render scale for a play area of `displayWidth` CSS pixels on this screen. */
export function getRenderScale(displayWidth: number, devicePixelRatio: number): number {
  const needed = (displayWidth * devicePixelRatio) / GAME_WIDTH;
  return Math.round(Math.min(MAX_RENDER_SCALE, Math.max(1, needed)) * 100) / 100;
}

/** Logical game height for a viewport, keeping the aspect ratio within limits. */
export function getGameHeight(viewportWidth: number, viewportHeight: number): number {
  const aspect = viewportHeight > 0 ? viewportWidth / viewportHeight : GAME_ASPECT.max;
  const clamped = Math.min(GAME_ASPECT.max, Math.max(GAME_ASPECT.min, aspect));
  return Math.round(GAME_WIDTH / clamped);
}

export const RULES = {
  durationSeconds: 60,
  startingLives: 3,
  /** Missing a fruit has no penalty in the first version. */
  missPenaltyLives: 0,
} as const;

/** Everything that costs lives. Catching one is never worth it! */
export const HAZARDS: Readonly<Record<HazardKind, HazardDefinition>> = {
  bomb: { kind: 'bomb', lifeCost: 1, spawnWeight: 50, unlockStep: 0, speedMultiplier: 1, swaySpeed: 0 },
  /** Spiky ball: weaves side to side, so it's harder to dodge. */
  spike: { kind: 'spike', lifeCost: 1, spawnWeight: 30, unlockStep: 0, speedMultiplier: 0.95, swaySpeed: 170 },
  /** Dynamite: rarer and a little faster, but costs two lives. Appears after the first speed-up. */
  dynamite: { kind: 'dynamite', lifeCost: 2, spawnWeight: 20, unlockStep: 1, speedMultiplier: 1.15, swaySpeed: 0 },
};

export function isHazard(kind: string): kind is HazardKind {
  return kind in HAZARDS;
}

export const FRUITS: Readonly<Record<FruitKind, FruitDefinition>> = {
  apple: { kind: 'apple', points: 10, spawnWeight: 40 },
  orange: { kind: 'orange', points: 15, spawnWeight: 30 },
  banana: { kind: 'banana', points: 20, spawnWeight: 20 },
  watermelon: { kind: 'watermelon', points: 25, spawnWeight: 10 },
};

/** Difficulty ramps from `start` to `end` over the round (see systems/difficulty.ts). */
export const DIFFICULTY = {
  spawnIntervalMs: { start: 1050, end: 480 },
  /** Hazard chance per spawn (bombs, spikes, dynamite combined). */
  bombChance: { start: 0.12, end: 0.28 },
  /**
   * Fall speed jumps up in steps: every `speedStepSeconds` everything drops
   * `stepMultiplier` times faster than before (logical pixels per second).
   */
  fallSpeed: { start: 230, stepMultiplier: 1.3, max: 620 },
  speedStepSeconds: 15,
  /** >1 keeps the opening gentle and ramps harder towards the end. */
  curveExponent: 1.3,
} as const;

export const ITEM = {
  /** On-screen size of fruit and bombs, in logical pixels. */
  displaySize: 86,
  /** Resolution the SVGs are rasterised at: enough for displaySize at the max render scale. */
  textureSize: 176,
  /** Hit box as a fraction of the sprite: forgiving but fair for small hands. */
  hitboxRatio: 0.66,
  /** Keep spawns away from the walls. */
  spawnMarginX: 56,
  /** Spawn just above the visible area. */
  spawnY: -60,
  /** Consecutive spawns keep at least this horizontal distance apart. */
  minSpawnGapX: 100,
  /** ± fraction of random variation applied to each item's fall speed. */
  speedJitter: 0.1,
  /** Maximum spin, degrees per second. */
  maxSpinDegPerSec: 80,
  /** Max simultaneous items (object pool size). */
  poolSize: 24,
  /** Recycle items once this far below the bottom edge. */
  despawnMargin: 80,
} as const;

export const BASKET = {
  /** On-screen width; height follows the artwork's 200:128 ratio. */
  width: 176,
  artAspect: 128 / 200,
  /** Gap between the basket's base and the bottom edge. */
  bottomOffset: 56,
  /** Keyboard movement speed, logical pixels per second. */
  keyboardSpeed: 640,
  /** How quickly the basket catches up with the finger (per second, exponential). */
  followRate: 18,
  /** Max lean when moving fast, degrees. */
  maxTiltDeg: 9,
  /** Speed (px/s) at which the full lean is reached. */
  tiltAtSpeed: 900,
  /** Catch zone at the basket mouth, relative to basket size. */
  catchZone: { widthRatio: 0.8, height: 28, rimFromTopRatio: 0.32 },
} as const;

export const FEEDBACK = {
  /** Caught fruit sinks into the basket over this duration. */
  catchSinkMs: 170,
  bombShakeMs: 200,
  bombShakeIntensity: 0.008,
  bombFlashMs: 220,
  bombFlashTint: 0xff7070,
  /** Pause between the final moment and the Game Over screen. */
  gameOverDelayMs: 700,
} as const;

export const TIMING = {
  /** Ignore frame gaps longer than this (tab switches, hitches) to prevent jumps. */
  maxFrameDeltaMs: 100,
} as const;

/** Draw order inside the scene. */
export const DEPTH = {
  basketShadow: 5,
  basketHandle: 10,
  caughtItem: 15,
  basketBody: 20,
  fallingItem: 30,
  particles: 40,
  popup: 50,
} as const;

/** Colours used by catch effects, per fruit. */
export const FRUIT_COLORS: Readonly<Record<FruitKind, { readonly particles: readonly number[]; readonly text: string }>> = {
  apple: { particles: [0xff4d5a, 0xff9aa2, 0x6dd36b], text: '#ef3e4a' },
  orange: { particles: [0xff9a1f, 0xffc766, 0x6dd36b], text: '#f57c00' },
  banana: { particles: [0xffd23f, 0xfff3a0, 0xf2a900], text: '#e09a00' },
  watermelon: { particles: [0xff5a6e, 0x5cbf4a, 0xffffff], text: '#e8384f' },
};

/** Visual effects tuning. Reduced-motion players get the `reduced` counts. */
export const EFFECTS = {
  fruitStars: { normal: 12, reduced: 4 },
  fruitSparkles: { normal: 6, reduced: 0 },
  bombSparks: { normal: 16, reduced: 6 },
  bombSmoke: { normal: 6, reduced: 3 },
  popupPoolSize: 6,
  popupRise: 80,
  popupMs: 800,
  bombText: 'Ouch!',
  /** Shown when the fall speed steps up. */
  speedUpText: 'Faster!',
  speedUpTextColor: '#7b3fc4',
  bombTextColor: '#ef3e4a',
  /** Basket squash on catch: scale multipliers and duration. */
  basketSquash: { scaleX: 1.1, scaleY: 0.86, ms: 90 },
  /** Basket wobble on bomb: peak degrees and duration. */
  basketWobble: { degrees: 10, ms: 450 },
  /** Bombs gently pulse so children can spot them. */
  bombPulse: { scale: 1.08, ms: 320 },
} as const;

export const PARTICLE_KEYS = {
  star: 'particle-star',
  dot: 'particle-dot',
} as const;

export const POPUP_FONT = '"Fredoka Variable", "Fredoka", system-ui, sans-serif';
