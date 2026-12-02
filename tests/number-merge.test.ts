/** Number Merge logic: sliding, merging, spawning, scoring, win and game over. Run with `npm test`. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RULES } from '../src/games/number-merge/config.ts';
import { canMove, emptyCells, highestTile } from '../src/games/number-merge/logic/board.ts';
import { reduceGame, newGame, type GameState } from '../src/games/number-merge/logic/game.ts';
import { moveTiles } from '../src/games/number-merge/logic/move.ts';
import { rollSpawn, spawnTile } from '../src/games/number-merge/logic/spawn.ts';
import type { Direction, SpawnRoll, Tile } from '../src/games/number-merge/types.ts';

const SIZE = RULES.size;
/** A roll that always makes a 2 in the first empty cell. */
const FIRST_TWO: SpawnRoll = { cell: 0, value: 0.99 };

/** Builds tiles from rows of numbers (0 = empty). Ids follow reading order from 1. */
function fromRows(rows: readonly (readonly number[])[]): Tile[] {
  const tiles: Tile[] = [];
  rows.forEach((line, row) =>
    line.forEach((value, col) => {
      if (value) tiles.push({ id: tiles.length + 1, value, row, col, origin: 'spawned' });
    }),
  );
  return tiles;
}

function toRows(tiles: readonly Tile[]): number[][] {
  const rows = Array.from({ length: SIZE }, () => Array<number>(SIZE).fill(0));
  for (const tile of tiles) {
    const row = rows[tile.row];
    assert.ok(row, `tile ${tile.id} outside the board`);
    assert.equal(row[tile.col], 0, `two tiles on ${tile.row},${tile.col}`);
    row[tile.col] = tile.value;
  }
  return rows;
}

/** Moves a single row (as the top row of an otherwise empty board) and returns it. */
function slideRow(values: number[], direction: 'left' | 'right') {
  const result = moveTiles(fromRows([values]), direction, SIZE, 100);
  return { row: toRows(result.tiles)[0], points: result.points, changed: result.changed };
}

function stateOf(rows: readonly (readonly number[])[], extra: Partial<GameState> = {}): GameState {
  const tiles = fromRows(rows);
  return { tiles, consumed: [], score: 0, status: 'playing', hasWon: false, moves: 0, nextId: tiles.length + 1, ...extra };
}

const move = (state: GameState, direction: Direction, roll: SpawnRoll = FIRST_TWO) =>
  reduceGame(state, { type: 'move', direction, roll }, RULES);

// ---------------------------------------------------------------- merging rules

test('[2,2,2,2] → [4,4]: each tile merges only once per move', () => {
  assert.deepEqual(slideRow([2, 2, 2, 2], 'left'), { row: [4, 4, 0, 0], points: 8, changed: true });
});

test('[4,4,8,_] → [8,8]: a freshly merged tile does not merge again', () => {
  assert.deepEqual(slideRow([4, 4, 8, 0], 'left').row, [8, 8, 0, 0]);
});

test('[2,_,2,4] → [4,4]: tiles slide across gaps, merged tile stays put', () => {
  assert.deepEqual(slideRow([2, 0, 2, 4], 'left').row, [4, 4, 0, 0]);
});

test('[2,2,4,4] → [4,8]: several merges in one row', () => {
  assert.deepEqual(slideRow([2, 2, 4, 4], 'left'), { row: [4, 8, 0, 0], points: 12, changed: true });
});

test('[8,8,8,_] → [16,8]: the pair nearest the edge merges first', () => {
  assert.deepEqual(slideRow([8, 8, 8, 0], 'left').row, [16, 8, 0, 0]);
  assert.deepEqual(slideRow([0, 8, 8, 8], 'right').row, [0, 0, 8, 16]);
});

test('[2,4,2,4] does not change: no equal neighbours, already packed', () => {
  assert.deepEqual(slideRow([2, 4, 2, 4], 'left'), { row: [2, 4, 2, 4], points: 0, changed: false });
});

test('all four directions on one board', () => {
  const board = fromRows([
    [2, 0, 2, 0],
    [0, 4, 0, 4],
    [2, 0, 0, 8],
    [2, 4, 8, 8],
  ]);
  const expected: Record<Direction, number[][]> = {
    left: [
      [4, 0, 0, 0],
      [8, 0, 0, 0],
      [2, 8, 0, 0],
      [2, 4, 16, 0],
    ],
    right: [
      [0, 0, 0, 4],
      [0, 0, 0, 8],
      [0, 0, 2, 8],
      [0, 2, 4, 16],
    ],
    up: [
      [4, 8, 2, 4],
      [2, 0, 8, 16],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
    down: [
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [2, 0, 2, 4],
      [4, 8, 8, 16],
    ],
  };
  for (const direction of Object.keys(expected) as Direction[]) {
    assert.deepEqual(toRows(moveTiles(board, direction, SIZE, 100).tiles), expected[direction], direction);
  }
});

test('ids: sliding tiles keep their id, merges get a new one and report both sources', () => {
  const tiles = fromRows([[2, 0, 2, 4]]); // ids 1, 2, 3
  const result = moveTiles(tiles, 'left', SIZE, 10);
  const byCol = (col: number) => result.tiles.find((t) => t.row === 0 && t.col === col);
  assert.deepEqual(byCol(0), { id: 10, value: 4, row: 0, col: 0, origin: 'merged' });
  assert.deepEqual(byCol(1), { id: 3, value: 4, row: 0, col: 1, origin: 'moved' });
  assert.deepEqual(
    result.consumed.map((t) => [t.id, t.row, t.col]),
    [
      [1, 0, 0],
      [2, 0, 0],
    ],
  );
  assert.equal(result.nextId, 11);
});

test('moveTiles never changes its input', () => {
  const tiles = Object.freeze(fromRows([[2, 2, 0, 0]]).map((t) => Object.freeze(t)));
  const before = JSON.stringify(tiles);
  moveTiles(tiles, 'right', SIZE, 1);
  assert.equal(JSON.stringify(tiles), before);
});

// ---------------------------------------------------------------- spawning

test('emptyCells lists free cells in reading order', () => {
  const cells = emptyCells(fromRows([[2, 0, 2, 2], [2, 2, 2, 2], [2, 2, 2, 2], [2, 2, 2, 0]]), SIZE);
  assert.deepEqual(cells, [
    { row: 0, col: 1 },
    { row: 3, col: 3 },
  ]);
});

test('spawnTile: roll picks the cell and the value; full board gives null', () => {
  const tiles = fromRows([[2, 0, 2, 2], [2, 2, 2, 2], [2, 2, 2, 2], [2, 2, 2, 0]]);
  assert.deepEqual(spawnTile(tiles, SIZE, { cell: 0, value: 0.5 }, 99, 0.1), { id: 99, value: 2, row: 0, col: 1, origin: 'spawned' });
  assert.equal(spawnTile(tiles, SIZE, { cell: 0.9999, value: 0.05 }, 99, 0.1)?.value, 4);
  assert.deepEqual(spawnTile(tiles, SIZE, { cell: 0.9999, value: 0.5 }, 99, 0.1)?.row, 3);
  const full = fromRows(Array.from({ length: 4 }, () => [2, 4, 2, 4]));
  assert.equal(spawnTile(full, SIZE, FIRST_TWO, 1, 0.1), null);
});

test('rollSpawn uses the given random source', () => {
  const values = [0.25, 0.75];
  assert.deepEqual(rollSpawn(() => values.shift() ?? 0), { cell: 0.25, value: 0.75 });
});

// ---------------------------------------------------------------- game flow

test('new game: two tiles on different cells, score 0, playing', () => {
  const game = newGame([{ cell: 0.3, value: 0.5 }, { cell: 0.3, value: 0.05 }], RULES);
  assert.equal(game.tiles.length, 2);
  assert.notDeepEqual([game.tiles[0]?.row, game.tiles[0]?.col], [game.tiles[1]?.row, game.tiles[1]?.col]);
  assert.deepEqual(game.tiles.map((t) => t.value), [2, 4]);
  assert.equal(game.score, 0);
  assert.equal(game.status, 'playing');
  assert.equal(game.nextId, 3);
});

test('a valid move adds exactly one tile and adds the merge points to the score', () => {
  const state = stateOf([[2, 2, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], { score: 100 });
  const next = move(state, 'left');
  assert.equal(next.tiles.length, 2); // merged 4 + one new tile
  assert.equal(next.score, 104);
  assert.equal(next.moves, 1);
  assert.equal(next.tiles.filter((t) => t.origin === 'spawned').length, 1);
});

test('an invalid move changes nothing and spawns no tile', () => {
  const state = stateOf([[2, 4, 8, 16], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], { score: 50 });
  const next = move(state, 'left');
  assert.equal(next, state); // same object: nothing happened
  assert.equal(move(state, 'up'), state);
  assert.notEqual(move(state, 'down'), state);
});

test('game over: full board with no equal neighbours', () => {
  const stuck = [
    [2, 4, 2, 4],
    [4, 2, 4, 2],
    [2, 4, 2, 4],
    [4, 2, 4, 2],
  ];
  assert.equal(canMove(fromRows(stuck), SIZE), false);
  // One move away from stuck: the last move fills the board with nothing left to merge.
  const almost = stateOf([
    [2, 4, 2, 4],
    [4, 2, 4, 2],
    [2, 4, 2, 4],
    [0, 4, 2, 4],
  ]);
  const next = move(almost, 'left', { cell: 0, value: 0.99 }); // slide bottom row left; a 2 fills the gap
  assert.deepEqual(toRows(next.tiles)[3], [4, 2, 4, 2]);
  assert.equal(next.status, 'over');
  assert.equal(move(next, 'right'), next); // no more moves once over
});

test('not game over: full board where a merge is still possible', () => {
  const full = fromRows([
    [2, 4, 2, 4],
    [4, 2, 4, 2],
    [2, 4, 2, 4],
    [4, 2, 4, 4],
  ]);
  assert.equal(canMove(full, SIZE), true);
});

test('win: making 2048 pauses on "won", once per game; continue resumes', () => {
  const state = stateOf([[1024, 1024, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]);
  const won = move(state, 'left');
  assert.equal(won.status, 'won');
  assert.equal(won.hasWon, true);
  assert.equal(highestTile(won.tiles), 2048);
  assert.equal(move(won, 'right'), won); // moves wait until the player decides

  const resumed = reduceGame(won, { type: 'continue' }, RULES);
  assert.equal(resumed.status, 'playing');
  // Making another 2048 later does not announce a second win.
  const again = move({ ...resumed, tiles: fromRows([[1024, 1024, 0, 0], [2048, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]) }, 'left');
  assert.equal(again.status, 'playing');
});

test('continue on a board with no moves left goes straight to game over', () => {
  const stuck = stateOf(
    [
      [2048, 4, 2, 4],
      [4, 2, 4, 2],
      [2, 4, 2, 4],
      [4, 2, 4, 2],
    ],
    { status: 'won', hasWon: true },
  );
  assert.equal(reduceGame(stuck, { type: 'continue' }, RULES).status, 'over');
});

test('new-game restarts from any state', () => {
  const over = stateOf([[2, 4, 2, 4]], { status: 'over', score: 999, moves: 50 });
  const fresh = reduceGame(over, { type: 'new-game', rolls: [FIRST_TWO, FIRST_TWO] }, RULES);
  assert.equal(fresh.status, 'playing');
  assert.equal(fresh.score, 0);
  assert.equal(fresh.moves, 0);
  assert.equal(fresh.tiles.length, 2);
});

test('same state + same action = same result (pure reducer)', () => {
  const state = newGame([{ cell: 0.1, value: 0.5 }, { cell: 0.7, value: 0.5 }], RULES);
  const action = { type: 'move', direction: 'down', roll: { cell: 0.42, value: 0.5 } } as const;
  assert.deepEqual(reduceGame(state, action, RULES), reduceGame(state, action, RULES));
});

// ---------------------------------------------------------------- invariants over many random games

function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

test('fuzz: 200 random games keep every invariant', () => {
  const directions: Direction[] = ['up', 'down', 'left', 'right'];
  for (let g = 0; g < 200; g++) {
    const random = seeded(g + 1);
    let state = newGame([rollSpawn(random), rollSpawn(random)], RULES);
    for (let i = 0; i < 2000 && state.status !== 'over'; i++) {
      if (state.status === 'won') state = reduceGame(state, { type: 'continue' }, RULES);
      const direction = directions[Math.floor(random() * 4)] ?? 'left';
      const before = state;
      const result = moveTiles(before.tiles, direction, SIZE, before.nextId);
      state = move(before, direction, rollSpawn(random));
      if (state === before) {
        assert.equal(result.changed, false, 'unchanged state only for invalid moves');
        continue;
      }
      const sum = (tiles: readonly Tile[]) => tiles.reduce((s, t) => s + t.value, 0);
      // Merging conserves the total; the only extra value is the one new tile.
      const spawned = state.tiles.filter((t) => t.origin === 'spawned');
      assert.equal(spawned.length, 1, 'exactly one spawn per valid move');
      assert.equal(sum(state.tiles), sum(before.tiles) + (spawned[0]?.value ?? 0));
      assert.equal(state.score - before.score, result.points);
      toRows(state.tiles); // throws on overlapping or out-of-board tiles
      assert.ok(state.tiles.every((t) => t.value >= 2 && Number.isInteger(Math.log2(t.value))), 'powers of two');
      assert.equal(new Set(state.tiles.map((t) => t.id)).size, state.tiles.length, 'unique ids');
      assert.equal(state.status === 'over', !canMove(state.tiles, SIZE) && state.status !== 'won');
    }
  }
});
