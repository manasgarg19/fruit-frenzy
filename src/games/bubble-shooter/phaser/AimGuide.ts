import type * as Phaser from 'phaser';
import { AIM_GUIDE, DEPTH, GRID } from '../config';
import { cellToPoint } from '../logic/hexGrid';
import { pathLength, pointAlongPath, type ShotTrace } from '../logic/shot';

/**
 * Dotted line along the traced shot path, plus a ring where the bubble will
 * settle. Only redrawn when the aim changes or the dots drift.
 */
export class AimGuide {
  private readonly graphics: Phaser.GameObjects.Graphics;
  private trace: ShotTrace | null = null;
  private length = 0;
  private flow = 0;

  constructor(scene: Phaser.Scene) {
    this.graphics = scene.add.graphics().setDepth(DEPTH.guide);
  }

  show(trace: ShotTrace): void {
    this.trace = trace;
    this.length = pathLength(trace.path);
    this.draw();
  }

  hide(): void {
    this.trace = null;
    this.graphics.clear();
  }

  /** Drifts the dots towards the target. Skip for reduced motion. */
  advance(dt: number): void {
    if (!this.trace) return;
    this.flow = (this.flow + AIM_GUIDE.flowSpeed * dt) % AIM_GUIDE.dotSpacing;
    this.draw();
  }

  private draw(): void {
    const { graphics, trace } = this;
    graphics.clear();
    if (!trace) return;

    const { dotSpacing, dotRadius, dotAlpha } = AIM_GUIDE;
    // Start clear of the loaded bubble and stop short of the target ring.
    const start = GRID.radius + this.flow;
    const end = this.length - GRID.radius;
    for (let distance = start; distance < end; distance += dotSpacing) {
      const point = pointAlongPath(trace.path, distance);
      // Fade towards the far end so the line reads as direction, not clutter.
      graphics.fillStyle(0xffffff, dotAlpha * (1 - (0.6 * distance) / this.length));
      graphics.fillCircle(point.x, point.y, dotRadius);
    }

    const target = cellToPoint(GRID, trace.cell);
    graphics.lineStyle(3, 0xffffff, 0.75);
    graphics.strokeCircle(target.x, target.y, GRID.radius - 2);
  }
}
