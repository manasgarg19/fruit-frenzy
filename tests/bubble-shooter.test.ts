/** Bubble Shooter logic: grid maths, shot tracing, matching, scoring and levels. Run with `npm test`. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as grid from '../src/games/bubble-shooter/logic/hexGrid.ts';
import { Board, pickShotColor } from '../src/games/bubble-shooter/logic/board.ts';
import * as shot from '../src/games/bubble-shooter/logic/shot.ts';
import { findColorGroup, findFloating } from '../src/games/bubble-shooter/logic/matching.ts';
import { resolveShot, levelClearBonus } from '../src/games/bubble-shooter/logic/resolveShot.ts';
import { getLevel } from '../src/games/bubble-shooter/levels.ts';
import { GRID, SCORING } from '../src/games/bubble-shooter/config.ts';

// Mirrors config.ts (config imports nothing at runtime except types, but keep tests self-contained).
const G = { cols: 11, radius: 24, top: 64, rows: 13 };
const W = 11 * 48;
const LAUNCHER = { x: W / 2, y: 760 };
const SHOT = { step: 6, collisionRatio: 0.8 };
const AIM = { min: (8 * Math.PI) / 180, max: (172 * Math.PI) / 180 };
const LEVEL1 = ['RRYYBBRRYYB', 'RYYBBRRYYB', 'BBRRYYBBRRY', 'BRRYYBBRRY', 'YYBBRRYYBBR'];
const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

function seeded(seed: number) {
  let s = seed;
  return () => ((s = (s * 1664525 + 1013904223) % 2 ** 32) / 2 ** 32);
}

test('cellToPoint / pointToCell round-trip for every cell', () => {
  for (let row = 0; row < 16; row++) {
    for (let col = 0; col < grid.colsInRow(G, row); col++) {
      assert.deepEqual(grid.pointToCell(G, grid.cellToPoint(G, { row, col })), { row, col });
    }
  }
});

test('bubbles fit the board exactly', () => {
  assert.equal(grid.cellToPoint(G, { row: 0, col: 0 }).x, 24);
  assert.equal(grid.cellToPoint(G, { row: 0, col: 10 }).x, W - 24);
  assert.equal(grid.cellToPoint(G, { row: 1, col: 9 }).x, W - 48);
});

test('neighbours touch exactly and respect edges', () => {
  const interior = grid.neighbours(G, { row: 2, col: 5 });
  assert.equal(interior.length, 6);
  for (const n of interior) assert.ok(Math.abs(dist(grid.cellToPoint(G, n), grid.cellToPoint(G, { row: 2, col: 5 })) - 48) < 1e-9);
  const oddInterior = grid.neighbours(G, { row: 3, col: 4 });
  assert.equal(oddInterior.length, 6);
  for (const n of oddInterior) assert.ok(Math.abs(dist(grid.cellToPoint(G, n), grid.cellToPoint(G, { row: 3, col: 4 })) - 48) < 1e-9);
  assert.equal(grid.neighbours(G, { row: 0, col: 0 }).length, 2); // right + one below (row 1 col -1 doesn't exist)
  assert.equal(grid.neighbours(G, { row: 2, col: 10 }).length, 3); // left, up-left, down-left
});

test('Board.fromLayout parses level 1 and rejects bad layouts', () => {
  const board = Board.fromLayout(G, LEVEL1);
  assert.equal(board.size, 53);
  assert.deepEqual(board.colors(), ['blue', 'red', 'yellow']);
  assert.throws(() => Board.fromLayout(G, ['RRR']), /expected 11/);
  assert.throws(() => Board.fromLayout(G, ['RRYYBBRRYYX']), /Unknown layout character/);
});

test('canAttach: ceiling row or touching a bubble, never occupied', () => {
  const board = Board.fromLayout(G, LEVEL1);
  assert.equal(board.canAttach({ row: 0, col: 0 }), false); // occupied
  assert.equal(board.canAttach({ row: 5, col: 3 }), true); // under row 4
  assert.equal(board.canAttach({ row: 7, col: 3 }), false); // floating
  assert.equal(new Board(G).canAttach({ row: 0, col: 4 }), true);
});

test('aimAngle points at the target and clamps below the launcher', () => {
  assert.ok(Math.abs(shot.aimAngle(LAUNCHER, { x: LAUNCHER.x, y: 100 }, AIM) - Math.PI / 2) < 1e-9);
  assert.ok(Math.abs(shot.aimAngle(LAUNCHER, { x: LAUNCHER.x + 100, y: LAUNCHER.y - 100 }, AIM) - Math.PI / 4) < 1e-9);
  assert.equal(shot.aimAngle(LAUNCHER, { x: LAUNCHER.x + 50, y: LAUNCHER.y + 50 }, AIM), AIM.min);
  assert.equal(shot.aimAngle(LAUNCHER, { x: LAUNCHER.x - 50, y: LAUNCHER.y + 50 }, AIM), AIM.max);
  assert.equal(shot.aimAngle(LAUNCHER, { x: LAUNCHER.x + 500, y: LAUNCHER.y - 1 }, AIM), AIM.min);
});

test('straight up on an empty board hits the ceiling above the launcher', () => {
  const trace = shot.traceShot(new Board(G), LAUNCHER, Math.PI / 2, SHOT);
  assert.deepEqual(trace.cell, { row: 0, col: 5 });
  assert.equal(trace.path.length, 2);
  assert.ok(Math.abs((trace.path[1]?.y ?? 0) - (G.top + G.radius)) < 1e-9);
});

test('straight up into level 1 lands directly under the cluster', () => {
  const board = Board.fromLayout(G, LEVEL1);
  const trace = shot.traceShot(board, LAUNCHER, Math.PI / 2, SHOT);
  assert.equal(trace.cell.row, 5);
  assert.ok(board.canAttach(trace.cell));
});

test('shallow shots bounce off the walls at exactly one radius from the edge', () => {
  const trace = shot.traceShot(new Board(G), LAUNCHER, (20 * Math.PI) / 180, SHOT);
  assert.ok(trace.path.length >= 3, 'expected at least one bounce');
  const bounces = trace.path.slice(1, -1);
  for (const p of bounces) assert.ok(Math.abs(p.x - 24) < 1e-9 || Math.abs(p.x - (W - 24)) < 1e-9);
  assert.equal(trace.cell.row, 0); // empty board: always ends on the ceiling
});

test('every empty-board shot lands on the ceiling', () => {
  for (let deg = 8; deg <= 172; deg += 0.5) {
    const trace = shot.traceShot(new Board(G), LAUNCHER, (deg * Math.PI) / 180, SHOT);
    assert.equal(trace.cell.row, 0, `angle ${deg}`);
  }
});

test('fuzz: shots never pass through bubbles, stay inside walls and land on a valid cell', () => {
  const random = seeded(42);
  const board = Board.fromLayout(G, LEVEL1);
  // Between 6px collision checks a path may cut a corner by its sagitta (3²/(2·38.4) ≈ 0.12px).
  const minGap = 2 * G.radius * SHOT.collisionRatio - 0.2;
  for (let i = 0; i < 3000; i++) {
    const angle = AIM.min + random() * (AIM.max - AIM.min);
    const trace = shot.traceShot(board, LAUNCHER, angle, SHOT);
    assert.ok(board.canAttach(trace.cell), `bad landing ${JSON.stringify(trace.cell)} at ${angle}`);
    // The landing spot is close to where the bubble stopped (no teleporting).
    const end = trace.path.at(-1);
    assert.ok(end && dist(end, grid.cellToPoint(G, trace.cell)) <= 2 * G.radius, 'snap too far');
    const length = shot.pathLength(trace.path);
    for (let d = 0; d < length - SHOT.step; d += 3) {
      const p = shot.pointAlongPath(trace.path, d);
      assert.ok(p.x >= 24 - 1e-6 && p.x <= W - 24 + 1e-6, 'outside walls');
      for (const { cell } of board.all()) {
        assert.ok(dist(p, grid.cellToPoint(G, cell)) >= minGap, `passed through ${JSON.stringify(cell)}`);
      }
    }
    // Simulate the bubble sticking, keeping the board growing realistically.
    if (i % 3 === 0 && trace.cell.row < G.rows) board.set(trace.cell, 'red');
  }
});

test('ceiling hits through a gap land in row 0', () => {
  // Only the outer columns are filled; a straight-up shot passes between them.
  const board = Board.fromLayout(G, ['RR.......RR']);
  const trace = shot.traceShot(board, LAUNCHER, Math.PI / 2, SHOT);
  assert.deepEqual(trace.cell, { row: 0, col: 5 });
});

test('pickShotColor uses only colours on the board, palette once empty', () => {
  const board = Board.fromLayout(G, ['R..........']);
  const random = seeded(7);
  for (let i = 0; i < 50; i++) assert.equal(pickShotColor(board, ['red', 'blue', 'green'], random), 'red');
  const empty = new Board(G);
  const seen = new Set<string>();
  for (let i = 0; i < 200; i++) seen.add(pickShotColor(empty, ['red', 'blue'], random));
  assert.deepEqual([...seen].sort(), ['blue', 'red']);
  assert.equal(pickShotColor(empty, ['red'], () => 0.9999999), 'red');
});

test('pathLength / pointAlongPath', () => {
  const path = [{ x: 0, y: 0 }, { x: 3, y: 4 }, { x: 3, y: 10 }];
  assert.equal(shot.pathLength(path), 11);
  assert.deepEqual(shot.pointAlongPath(path, 5), { x: 3, y: 4 });
  assert.deepEqual(shot.pointAlongPath(path, 8), { x: 3, y: 7 });
  assert.deepEqual(shot.pointAlongPath(path, 99), { x: 3, y: 10 });
  assert.deepEqual(shot.pointAlongPath(path, -5), { x: 0, y: 0 });
});

// ---------------------------------------------------------------- matching, scoring, levels

const keys = (cells: { row: number; col: number }[]) => cells.map((c) => `${c.row},${c.col}`).sort();

test('findColorGroup follows same-colour neighbours only', () => {
  const board = Board.fromLayout(G, LEVEL1);
  assert.deepEqual(keys(findColorGroup(board, { row: 0, col: 0 })), ['0,0', '0,1', '1,0']);
  assert.deepEqual(findColorGroup(board, { row: 9, col: 0 }), []);
  // A colour touching only diagonally across the odd-row shift is still connected.
  const zig = Board.fromLayout(G, ['R..........', 'R.........', '.R.........']);
  assert.deepEqual(keys(findColorGroup(zig, { row: 2, col: 1 })), ['0,0', '1,0', '2,1']);
});

test('findFloating: nothing floats in a fresh level; cut-off bubbles do', () => {
  assert.deepEqual(findFloating(Board.fromLayout(G, LEVEL1)), []);
  const board = Board.fromLayout(G, ['RR.........', 'G.........', 'B..........']);
  board.remove({ row: 0, col: 0 });
  board.remove({ row: 0, col: 1 });
  assert.deepEqual(keys(findFloating(board)), ['1,0', '2,0']);
});

test('resolveShot: fewer than three does nothing but stick', () => {
  const board = Board.fromLayout(G, ['R..........']);
  const out = resolveShot(board, { row: 0, col: 1 }, 'red', SCORING);
  assert.equal(out.points, 0);
  assert.equal(board.size, 2);
});

test('resolveShot: three pops, and what hung from them drops', () => {
  const board = Board.fromLayout(G, ['RR........Y', 'G.........', 'B..........']);
  const out = resolveShot(board, { row: 0, col: 2 }, 'red', SCORING);
  assert.deepEqual(keys(out.popped.map((b) => b.cell)), ['0,0', '0,1', '0,2']);
  assert.deepEqual(keys(out.dropped.map((b) => b.cell)), ['1,0', '2,0']);
  assert.equal(out.points, 3 * SCORING.popPoints + 2 * SCORING.dropPoints);
  assert.equal(board.size, 1); // the anchored yellow stays
  assert.equal(board.get({ row: 0, col: 10 }), 'yellow');
});

test('resolveShot: popped bubbles report their colours (for effects)', () => {
  const board = Board.fromLayout(G, ['BB.........']);
  const out = resolveShot(board, { row: 0, col: 2 }, 'blue', SCORING);
  assert.ok(out.popped.every((b) => b.color === 'blue'));
});

test('levelClearBonus', () => {
  assert.equal(levelClearBonus(4, SCORING), 4 * SCORING.bonusPerShotLeft);
  assert.equal(levelClearBonus(-1, SCORING), 0);
});

test('levels 1–40 are valid, anchored, deterministic and fit above the danger line', () => {
  for (let id = 1; id <= 40; id++) {
    const level = getLevel(id);
    const board = Board.fromLayout(GRID, level.layout); // throws on malformed rows
    assert.equal(level.id, id);
    assert.ok(level.shots > 0, `L${id} shots`);
    assert.ok(level.layout.length < GRID.rows - 2, `L${id} too deep`);
    assert.deepEqual(findFloating(board), [], `L${id} has floating bubbles`);
    assert.ok(board.colors().length >= 3 && board.colors().length <= 6, `L${id} colours`);
    assert.deepEqual(getLevel(id), level, `L${id} not deterministic`);
  }
});

test('difficulty never eases: colours and rows are non-decreasing past the hand-made levels', () => {
  let prev = { colors: 0, rows: 0 };
  for (let id = 4; id <= 40; id++) {
    const level = getLevel(id);
    const now = { colors: new Set(level.layout.join('')).size, rows: level.layout.length };
    assert.ok(now.rows >= prev.rows, `L${id} rows`);
    assert.ok(now.colors >= prev.colors - 0, `L${id} colours ${now.colors} < ${prev.colors}`);
    prev = now;
  }
});
