import type { GameOverReason, RoundSnapshot } from '../types';

interface RoundRules {
  readonly durationSeconds: number;
  readonly startingLives: number;
}

/**
 * Rules and bookkeeping for one round: score, lives and the clock.
 * Pure TypeScript with no Phaser, so the rules are easy to reason about and test.
 */
export class RoundState {
  private readonly rules: RoundRules;
  private scoreValue = 0;
  private livesValue: number;
  private elapsedMs = 0;
  private endReason: GameOverReason | null = null;

  constructor(rules: RoundRules) {
    this.rules = rules;
    this.livesValue = rules.startingLives;
  }

  get score(): number {
    return this.scoreValue;
  }

  get isOver(): boolean {
    return this.endReason !== null;
  }

  /** 0 at the start of the round, 1 when time runs out. */
  get progress(): number {
    return Math.min(1, this.elapsedMs / (this.rules.durationSeconds * 1000));
  }

  get secondsLeft(): number {
    const remainingMs = this.rules.durationSeconds * 1000 - this.elapsedMs;
    return Math.max(0, Math.ceil(remainingMs / 1000));
  }

  snapshot(): RoundSnapshot {
    return { score: this.scoreValue, lives: this.livesValue, secondsLeft: this.secondsLeft };
  }

  /** Advances the clock. Returns 'time-up' on the frame the round ends by time. */
  tick(deltaMs: number): GameOverReason | null {
    if (this.isOver) return null;
    this.elapsedMs += deltaMs;
    if (this.progress >= 1) {
      this.endReason = 'time-up';
      return this.endReason;
    }
    return null;
  }

  addPoints(points: number): void {
    if (!this.isOver) this.scoreValue += points;
  }

  get elapsedSeconds(): number {
    return this.elapsedMs / 1000;
  }

  /** Applies a hazard hit costing `lifeCost` lives. Returns 'out-of-lives' if it ended the round. */
  hitHazard(lifeCost: number): GameOverReason | null {
    if (this.isOver) return null;
    this.livesValue = Math.max(0, this.livesValue - lifeCost);
    if (this.livesValue === 0) {
      this.endReason = 'out-of-lives';
      return this.endReason;
    }
    return null;
  }
}
