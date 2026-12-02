import type * as Phaser from 'phaser';
import { BUBBLE_PAINT, GRID, TEXTURE_SCALE, type BubblePaint } from '../config';
import type { BubbleColor } from '../types';

export function bubbleTextureKey(color: BubbleColor): string {
  return `bubble-${color}`;
}

/** Glossy bubble: lit from the top-left, with a soft rim and a highlight. */
function paintBubble(ctx: CanvasRenderingContext2D, size: number, paint: BubblePaint): void {
  const centre = size / 2;
  const radius = centre - 1;

  const body = ctx.createRadialGradient(centre * 0.72, centre * 0.62, radius * 0.1, centre, centre, radius);
  body.addColorStop(0, paint.light);
  body.addColorStop(0.45, paint.base);
  body.addColorStop(1, paint.dark);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(centre, centre, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.lineWidth = size * 0.03;
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.beginPath();
  ctx.ellipse(centre * 0.66, centre * 0.56, radius * 0.3, radius * 0.18, -Math.PI / 5, 0, Math.PI * 2);
  ctx.fill();
}

/** Draws one texture per colour, once per game (restarts reuse them). Nothing is downloaded. */
export function ensureBubbleTextures(scene: Phaser.Scene): void {
  const size = Math.ceil(GRID.radius * 2 * TEXTURE_SCALE);
  for (const [color, paint] of Object.entries(BUBBLE_PAINT) as Array<[BubbleColor, BubblePaint]>) {
    const key = bubbleTextureKey(color);
    if (scene.textures.exists(key)) continue;
    const texture = scene.textures.createCanvas(key, size, size);
    if (!texture) continue;
    paintBubble(texture.getContext(), size, paint);
    texture.refresh();
  }
}
