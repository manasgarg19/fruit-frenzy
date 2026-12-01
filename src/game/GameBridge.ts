/**
 * The only connection between React and Phaser.
 * - `events`: the game reports what happened (score, lives, game over…).
 * - `commands`: the UI tells the game what to do (pause, resume, restart).
 * Neither side imports the other's internals.
 */
import type { FruitKind, GameResult, RoundSnapshot } from './types';

type Listener<T> = (payload: T) => void;

export class TypedEmitter<Events extends Record<string, unknown>> {
  private readonly listeners = new Map<keyof Events, Set<Listener<never>>>();

  /** Subscribes and returns an unsubscribe function. */
  on<K extends keyof Events>(event: K, listener: Listener<Events[K]>): () => void {
    let set = this.listeners.get(event);
    if (!set) {
      set = new Set();
      this.listeners.set(event, set);
    }
    set.add(listener);
    return () => {
      set.delete(listener);
    };
  }

  emit<K extends keyof Events>(event: K, payload: Events[K]): void {
    const set = this.listeners.get(event);
    if (!set) return;
    // Copy first so a listener can unsubscribe while we iterate.
    for (const listener of [...set]) (listener as Listener<Events[K]>)(payload);
  }

  clear(): void {
    this.listeners.clear();
  }
}

export type GameEvents = {
  /** The scene is set up and waiting for `start` (sent after every (re)start). */
  ready: undefined;
  state: RoundSnapshot;
  caught: { readonly kind: FruitKind; readonly points: number };
  'bomb-hit': { readonly livesLeft: number };
  'game-over': GameResult;
};

export type GameCommands = {
  /** Begin the round (after the countdown). */
  start: undefined;
  pause: undefined;
  resume: undefined;
  restart: undefined;
};

export class GameBridge {
  readonly events = new TypedEmitter<GameEvents>();
  readonly commands = new TypedEmitter<GameCommands>();

  dispose(): void {
    this.events.clear();
    this.commands.clear();
  }
}
