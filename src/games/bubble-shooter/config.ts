/**
 * Bubble Shooter tuning values. Every gameplay number lives here.
 *
 * The play area has a fixed logical size so every player gets exactly the
 * same board and angles (fairness), scaled to fit the screen.
 */
import type { BubbleColor, GridGeometry } from './types';
import type { ScoringRules } from './logic/resolveShot';
import type { AimLimits, ShotOptions } from './logic/shot';

const RADIUS = 24;
const COLS = 11;

export const GRID: GridGeometry = {
  cols: COLS,
  radius: RADIUS,
  /** Leaves room for the React HUD above the ceiling. */
  top: 64,
  rows: 13,
};

/** Logical play area: exactly one row of bubbles wide. */
export const GAME_WIDTH = COLS * RADIUS * 2;
export const GAME_HEIGHT = 880;

/** Canvas renders at up to this multiple of the logical size (crisp on high-DPI phones, capped for budget GPUs). */
export const MAX_RENDER_SCALE = 2;

export function getRenderScale(displayWidth: number, devicePixelRatio: number): number {
  const needed = (displayWidth * devicePixelRatio) / GAME_WIDTH;
  return Math.round(Math.min(MAX_RENDER_SCALE, Math.max(1, needed)) * 100) / 100;
}

export const LAUNCHER = {
  x: GAME_WIDTH / 2,
  y: GAME_HEIGHT - 120,
  /** Where the queued (next) bubble waits, relative to the launcher. */
  nextOffset: { x: -96, y: 52 },
  barrelLength: 64,
  /** Releasing a touch below this line cancels the shot instead of firing. */
  cancelBelowY: GAME_HEIGHT - 120 + 16,
  /**
   * Tapping within this distance of the launcher or the next bubble swaps them
   * instead of shooting. Generous, so it is an easy target for fingers.
   */
  swapRadius: 46,
} as const;

const DEG = Math.PI / 180;

export const AIM: AimLimits & { readonly keyboardTurnRate: number; readonly startAngle: number } = {
  min: 8 * DEG,
  max: 172 * DEG,
  startAngle: 90 * DEG,
  /** Radians per second when turning with the arrow keys. */
  keyboardTurnRate: 80 * DEG,
};

export const SHOT: ShotOptions & { readonly speed: number } = {
  step: RADIUS / 4,
  collisionRatio: 0.8,
  /** Logical pixels per second. */
  speed: 1500,
};

export const SCORING: ScoringRules = {
  minMatch: 3,
  popPoints: 10,
  dropPoints: 20,
  bonusPerShotLeft: 50,
};

/** Timings for popping and falling bubbles. Reduced motion swaps movement for quick fades. */
export const REMOVAL = {
  popMs: 160,
  /** Delay between neighbouring pops, so a group pops as a quick ripple. */
  popStaggerMs: 22,
  popStaggerMaxMs: 220,
  popScale: 1.35,
  /** Dropped bubbles fall after the pops start. */
  dropDelayMs: 90,
  dropMs: 650,
  dropDistance: 900,
  fadeMs: 180,
  /** Wait before announcing a cleared or lost board, so the last animation is seen. */
  resultDelayMs: 700,
} as const;

export const AIM_GUIDE = {
  dotSpacing: 20,
  dotRadius: 3.5,
  dotAlpha: 0.85,
  /** Dots drift along the line at this speed (px/s) so the guide feels alive. Off with reduced motion. */
  flowSpeed: 36,
} as const;

export interface BubblePaint {
  readonly base: string;
  readonly light: string;
  readonly dark: string;
}

/** Original bubble palette: bright, distinct hues tuned to stay apart for common colour-vision types. */
export const BUBBLE_PAINT: Readonly<Record<BubbleColor, BubblePaint>> = {
  red: { base: '#ef3e4a', light: '#ff9aa2', dark: '#a8142a' },
  yellow: { base: '#ffcc1f', light: '#fff2a6', dark: '#c98a00' },
  green: { base: '#3fbf5a', light: '#a6f0a8', dark: '#1d7a34' },
  blue: { base: '#2f8cf0', light: '#9fd2ff', dark: '#14509e' },
  purple: { base: '#8e5cf7', light: '#d2bcff', dark: '#5a2fb8' },
  orange: { base: '#ff8a1f', light: '#ffd09a', dark: '#c25500' },
};

/** Textures are drawn at this many pixels per logical pixel, enough for MAX_RENDER_SCALE. */
export const TEXTURE_SCALE = MAX_RENDER_SCALE;

export const DEPTH = {
  guide: 10,
  bubbles: 20,
  launcher: 30,
  shot: 40,
} as const;
