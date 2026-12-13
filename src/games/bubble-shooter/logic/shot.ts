/**
 * Shot physics, done ahead of time: `traceShot` computes the full path
 * (including wall bounces) and the landing cell the moment the player aims.
 * The aim guide draws that path and the flying bubble follows it exactly, so
 * where the guide points is where the bubble lands.
 */
import type { Cell, Point } from '../types';
import type { Board } from './board.ts';
import { cellToPoint, cellsAround, gridWidth, pointToCell } from './hexGrid.ts';

export interface AimLimits {
  /** Smallest angle above the horizontal, radians (pointing right). */
  readonly min: number;
  /** Largest angle above the horizontal, radians (pointing left). */
  readonly max: number;
}

export interface ShotOptions {
  /** Distance moved per collision check; well under a radius so no bubble is skipped. */
  readonly step: number;
  /** Bubbles collide when centres are closer than this fraction of a diameter. <1 lets shots slip through narrow gaps. */
  readonly collisionRatio: number;
}

export interface ShotTrace {
  /** Start, every wall bounce, then the point where the bubble stopped. */
  readonly path: readonly Point[];
  /** Where the bubble settles. */
  readonly cell: Cell;
}

export function clampAngle(angle: number, limits: AimLimits): number {
  return Math.min(limits.max, Math.max(limits.min, angle));
}

/**
 * Aim angle (radians above the horizontal, 0 = right, π = left) from `origin`
 * towards `target`, kept within `limits`. Targets below the launcher snap to
 * the nearer side limit.
 */
export function aimAngle(origin: Point, target: Point, limits: AimLimits): number {
  const angle = Math.atan2(origin.y - target.y, target.x - origin.x);
  if (angle < 0) return angle < -Math.PI / 2 ? limits.max : limits.min;
  return clampAngle(angle, limits);
}

function distanceSquared(a: Point, b: Point): number {
  return (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
}

/** Whether a bubble centred at `point` touches the ceiling or a bubble on the board. */
function collides(board: Board, point: Point, minDistanceSquared: number): boolean {
  const { geometry } = board;
  if (point.y <= geometry.top + geometry.radius) return true;
  return cellsAround(geometry, point).some(
    (cell) => board.has(cell) && distanceSquared(point, cellToPoint(geometry, cell)) < minDistanceSquared,
  );
}

/** The free attachable cell nearest to where the bubble stopped. */
function settleCell(board: Board, point: Point): Cell {
  const { geometry } = board;
  let best: Cell | null = null;
  let bestDistance = Infinity;
  for (const cell of cellsAround(geometry, point)) {
    if (!board.canAttach(cell)) continue;
    const distance = distanceSquared(point, cellToPoint(geometry, cell));
    if (distance < bestDistance) {
      best = cell;
      bestDistance = distance;
    }
  }
  return best ?? pointToCell(geometry, point);
}

/** Simulates a shot from `origin` at `angle` until it hits the ceiling or a bubble. */
export function traceShot(board: Board, origin: Point, angle: number, options: ShotOptions): ShotTrace {
  const { geometry } = board;
  const { radius } = geometry;
  const minX = radius;
  const maxX = gridWidth(geometry) - radius;
  const minDistanceSquared = (2 * radius * options.collisionRatio) ** 2;
  // Enough steps to cross the board many times; a guard, never reached with sane limits.
  const maxSteps = Math.ceil((origin.y * 20) / options.step);

  const path: Point[] = [origin];
  let x = origin.x;
  let y = origin.y;
  let dx = Math.cos(angle);
  const dy = -Math.sin(angle);

  for (let i = 0; i < maxSteps; i++) {
    let remaining = options.step;
    // Move, bouncing off the side walls exactly where the bubble's edge meets them.
    while (remaining > 0) {
      const nextX = x + dx * remaining;
      const wall = nextX < minX ? minX : nextX > maxX ? maxX : null;
      if (wall === null) {
        x = nextX;
        y += dy * remaining;
        break;
      }
      const travelled = (wall - x) / dx;
      x = wall;
      y += dy * travelled;
      remaining -= travelled;
      dx = -dx;
      path.push({ x, y });
    }

    const point = { x, y: Math.max(y, geometry.top + radius) };
    if (collides(board, point, minDistanceSquared)) {
      path.push(point);
      return { path, cell: settleCell(board, point) };
    }
  }

  const end = { x, y };
  path.push(end);
  return { path, cell: settleCell(board, end) };
}

/** Total length of a polyline. */
export function pathLength(path: readonly Point[]): number {
  let total = 0;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1];
    const b = path[i];
    if (a && b) total += Math.hypot(b.x - a.x, b.y - a.y);
  }
  return total;
}

/** The point `distance` along a polyline (clamped to its ends). */
export function pointAlongPath(path: readonly Point[], distance: number): Point {
  let left = Math.max(0, distance);
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1];
    const b = path[i];
    if (!a || !b) continue;
    const segment = Math.hypot(b.x - a.x, b.y - a.y);
    if (left <= segment && segment > 0) {
      const t = left / segment;
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
    }
    left -= segment;
  }
  const last = path.at(-1);
  if (!last) throw new Error('pointAlongPath needs a non-empty path');
  return last;
}
