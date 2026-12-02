/**
 * The whole game as a pure reducer: (state, action) → state.
 * Randomness arrives inside actions (see SpawnRoll), so the same state and
 * action always give the same result. That keeps React StrictMode happy
 * (it runs reducers twice in development) and makes every rule testable.
 */
import type { Direction, GameRules, SpawnRoll, Tile } from '../types';
import { canMove, highestTile } from './board.ts';
import { moveTiles } from './move.ts';
import { spawnTile } from './spawn.ts';

/**
 * playing: accepting moves.
 * won: the win tile was just made; moves wait until the player continues or restarts.
 * over: no move can change the board.
 */
export type GameStatus = 'playing' | 'won' | 'over';

export interface GameState {
  readonly tiles: readonly Tile[];
  /** Tiles that merged away in the last move (for the slide-in animation). */
  readonly consumed: readonly Tile[];
  readonly score: number;
  readonly status: GameStatus;
  /** True once the win tile has been made; winning is announced only once per game. */
  readonly hasWon: boolean;
  readonly moves: number;
  readonly nextId: number;
}

export type GameAction =
  | { readonly type: 'new-game'; readonly rolls: readonly SpawnRoll[] }
  | { readonly type: 'move'; readonly direction: Direction; readonly roll: SpawnRoll }
  | { readonly type: 'continue' };

/** A fresh game: one new tile per roll (classic 2048 uses two). */
export function newGame(rolls: readonly SpawnRoll[], rules: GameRules): GameState {
  const tiles: Tile[] = [];
  let nextId = 1;
  for (const roll of rolls) {
    const tile = spawnTile(tiles, rules.size, roll, nextId, rules.fourChance);
    if (!tile) break;
    tiles.push(tile);
    nextId++;
  }
  return { tiles, consumed: [], score: 0, status: 'playing', hasWon: false, moves: 0, nextId };
}

function move(state: GameState, direction: Direction, roll: SpawnRoll, rules: GameRules): GameState {
  if (state.status !== 'playing') return state;
  const result = moveTiles(state.tiles, direction, rules.size, state.nextId);
  // Invalid move: nothing slid or merged, so nothing changes (and no tile spawns).
  if (!result.changed) return state;

  const spawned = spawnTile(result.tiles, rules.size, roll, result.nextId, rules.fourChance);
  const tiles = spawned ? [...result.tiles, spawned] : result.tiles;
  const justWon = !state.hasWon && highestTile(tiles) >= rules.winValue;
  let status: GameStatus = 'playing';
  if (justWon) status = 'won';
  else if (!canMove(tiles, rules.size)) status = 'over';

  return {
    tiles,
    consumed: result.consumed,
    score: state.score + result.points,
    status,
    hasWon: state.hasWon || justWon,
    moves: state.moves + 1,
    nextId: spawned ? result.nextId + 1 : result.nextId,
  };
}

/** Keep playing after winning (the board may also be full: then the game is over). */
function continueAfterWin(state: GameState, rules: GameRules): GameState {
  if (state.status !== 'won') return state;
  return { ...state, consumed: [], status: canMove(state.tiles, rules.size) ? 'playing' : 'over' };
}

export function reduceGame(state: GameState, action: GameAction, rules: GameRules): GameState {
  switch (action.type) {
    case 'new-game':
      return newGame(action.rolls, rules);
    case 'move':
      return move(state, action.direction, action.roll, rules);
    case 'continue':
      return continueAfterWin(state, rules);
  }
}
