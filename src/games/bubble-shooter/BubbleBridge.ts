/**
 * The only connection between the Bubble Shooter React UI and its Phaser scene.
 * Reuses the typed emitter from the existing game bridge.
 */
import { TypedEmitter } from '../../game/GameBridge';

export interface BubbleSnapshot {
  readonly level: number;
  /** Run score: points from earlier levels plus this one. */
  readonly score: number;
  readonly shotsLeft: number;
  readonly bubblesLeft: number;
}

export interface LevelClearResult {
  readonly level: number;
  /** Points earned on this board, before the bonus. */
  readonly levelPoints: number;
  readonly shotsLeft: number;
  readonly bonus: number;
  /** Run score including the bonus. */
  readonly score: number;
}

export type GameOverReason = 'out-of-shots' | 'board-full';

export interface GameOverResult {
  readonly level: number;
  readonly score: number;
  readonly reason: GameOverReason;
}

/** Which level to play, and the run score carried into it. */
export interface LevelStart {
  readonly level: number;
  readonly score: number;
}

export type BubbleEvents = {
  /** The scene is set up (sent after every level load). */
  ready: undefined;
  state: BubbleSnapshot;
  'level-clear': LevelClearResult;
  'game-over': GameOverResult;
};

export type BubbleCommands = {
  /** (Re)start a level: used for restart, retry and next level. */
  'load-level': LevelStart;
};

export class BubbleBridge {
  readonly events = new TypedEmitter<BubbleEvents>();
  readonly commands = new TypedEmitter<BubbleCommands>();
}
