import * as Phaser from 'phaser';
import { DEPTH, GRID, LAUNCHER } from '../config';

/** The cannon at the bottom: a round base with a barrel that turns to the aim angle. */
export class Launcher {
  private readonly barrel: Phaser.GameObjects.Container;

  constructor(scene: Phaser.Scene) {
    const { x, y } = LAUNCHER;
    const radius = GRID.radius;

    const base = scene.add.graphics().setDepth(DEPTH.launcher - 1);
    base.fillStyle(0x000000, 0.18);
    base.fillEllipse(x, y + radius + 18, radius * 4.2, 22);
    base.fillStyle(0x2b2f6b, 1);
    base.fillCircle(x, y, radius + 14);
    base.lineStyle(4, 0xffffff, 0.25);
    base.strokeCircle(x, y, radius + 14);

    // Curved arrow from the next bubble to the launcher: hints that tapping swaps them.
    const next = { x: x + LAUNCHER.nextOffset.x, y: y + LAUNCHER.nextOffset.y };
    const end = { x: x - radius - 18, y: y + 6 };
    const curve = new Phaser.Curves.QuadraticBezier(
      new Phaser.Math.Vector2(next.x + 10, next.y - radius * 0.7 - 4),
      new Phaser.Math.Vector2(next.x + 14, end.y - 4),
      new Phaser.Math.Vector2(end.x, end.y),
    );
    base.lineStyle(3, 0xffffff, 0.45);
    base.strokePoints(curve.getPoints(16));
    base.lineBetween(end.x, end.y, end.x - 8, end.y - 6);
    base.lineBetween(end.x, end.y, end.x - 8, end.y + 6);

    // Drawn pointing straight up; rotation turns it to the aim.
    const tube = scene.add.graphics();
    tube.fillStyle(0x4a52b8, 1);
    tube.fillRoundedRect(-14, -LAUNCHER.barrelLength, 28, LAUNCHER.barrelLength, 10);
    tube.fillStyle(0xffffff, 0.22);
    tube.fillRoundedRect(-9, -LAUNCHER.barrelLength + 6, 7, LAUNCHER.barrelLength - 16, 4);
    this.barrel = scene.add.container(x, y, [tube]).setDepth(DEPTH.launcher - 2);
  }

  /** `angle`: radians above the horizontal (0 = right, π/2 = up). */
  aim(angle: number): void {
    this.barrel.rotation = Math.PI / 2 - angle;
  }
}
