import * as Phaser from 'phaser';
import { BASKET_IMAGES, ITEM_IMAGES, TEXTURE_KEYS } from '../config/assets';
import { BASKET, ITEM, PARTICLE_KEYS, POPUP_FONT } from '../config/gameConfig';
import type { FallingItemKind } from '../types';
import { SCENE_KEYS } from './sceneKeys';

/** Points of a 5-pointed star centred in a size×size box. */
function starPoints(size: number): Phaser.Math.Vector2[] {
  const centre = size / 2;
  const points: Phaser.Math.Vector2[] = [];
  for (let i = 0; i < 10; i++) {
    const radius = i % 2 === 0 ? centre : centre * 0.45;
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    points.push(new Phaser.Math.Vector2(centre + Math.cos(angle) * radius, centre + Math.sin(angle) * radius));
  }
  return points;
}

/** Rasterises the artwork into textures, then starts the game. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super(SCENE_KEYS.boot);
  }

  preload(): void {
    const itemSize = { width: ITEM.textureSize, height: ITEM.textureSize };
    for (const [kind, url] of Object.entries(ITEM_IMAGES) as Array<[FallingItemKind, string]>) {
      this.load.svg(kind, url, itemSize);
    }
    // Basket textures at 2x display size so they stay crisp when the canvas is scaled up.
    const basketSize = { width: BASKET.width * 2, height: Math.round(BASKET.width * 2 * BASKET.artAspect) };
    this.load.svg(TEXTURE_KEYS.basketBody, BASKET_IMAGES.body, basketSize);
    this.load.svg(TEXTURE_KEYS.basketHandle, BASKET_IMAGES.handle, basketSize);
  }

  create(): void {
    this.createParticleTextures();
    // Score popups use the game font; make sure it is ready before the first one renders.
    const start = () => this.scene.start(SCENE_KEYS.game);
    document.fonts.load(`bold 40px ${POPUP_FONT}`).then(start, start);
  }

  /** White shapes, tinted per effect at runtime. Generated once, so nothing extra to download. */
  private createParticleTextures(): void {
    const graphics = this.make.graphics({}, false);
    graphics.fillStyle(0xffffff);
    // Drawn at 2x (above the max render scale) so they stay crisp; emitters scale them down.
    graphics.fillCircle(16, 16, 16);
    graphics.generateTexture(PARTICLE_KEYS.dot, 32, 32);
    graphics.clear();
    graphics.fillStyle(0xffffff);
    graphics.fillPoints(starPoints(48), true);
    graphics.generateTexture(PARTICLE_KEYS.star, 48, 48);
    graphics.destroy();
  }
}
