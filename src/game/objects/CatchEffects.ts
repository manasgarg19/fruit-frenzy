import * as Phaser from 'phaser';
import { DEPTH, EFFECTS, FRUIT_COLORS, PARTICLE_KEYS, POPUP_FONT } from '../config/gameConfig';
import type { FruitKind } from '../types';

type Emitter = Phaser.GameObjects.Particles.ParticleEmitter;
type EmitterConfig = Phaser.Types.GameObjects.Particles.ParticleEmitterConfig;

/**
 * Particle bursts and floating score popups. All emitters and text objects are
 * created once per round and reused, so effects never allocate during play.
 */
export class CatchEffects {
  private readonly scene: Phaser.Scene;
  private readonly reducedMotion: boolean;
  private readonly getWorldWidth: () => number;
  private readonly fruitStars: Readonly<Record<FruitKind, Emitter>>;
  private readonly sparkles: Emitter;
  private readonly bombSparks: Emitter;
  private readonly bombSmoke: Emitter;
  private readonly popups: Phaser.GameObjects.Text[];
  private nextPopup = 0;

  constructor(scene: Phaser.Scene, reducedMotion: boolean, getWorldWidth: () => number) {
    this.scene = scene;
    this.reducedMotion = reducedMotion;
    this.getWorldWidth = getWorldWidth;

    const starBurst = (tint: readonly number[]): EmitterConfig => ({
      speed: { min: 200, max: 420 },
      angle: { min: 205, max: 335 }, // upward fan
      gravityY: 750,
      lifespan: 700,
      scale: { start: 0.85, end: 0.12 },
      alpha: { start: 1, end: 0 },
      rotate: { min: 0, max: 360 },
      tint: [...tint],
      emitting: false,
    });
    this.fruitStars = {
      apple: this.emitter(PARTICLE_KEYS.star, starBurst(FRUIT_COLORS.apple.particles)),
      orange: this.emitter(PARTICLE_KEYS.star, starBurst(FRUIT_COLORS.orange.particles)),
      banana: this.emitter(PARTICLE_KEYS.star, starBurst(FRUIT_COLORS.banana.particles)),
      watermelon: this.emitter(PARTICLE_KEYS.star, starBurst(FRUIT_COLORS.watermelon.particles)),
    };
    this.sparkles = this.emitter(PARTICLE_KEYS.dot, {
      speed: { min: 60, max: 160 },
      lifespan: 450,
      scale: { start: 0.3, end: 0 },
      alpha: { start: 1, end: 0 },
      emitting: false,
    });
    this.bombSparks = this.emitter(PARTICLE_KEYS.dot, {
      speed: { min: 200, max: 440 },
      lifespan: 500,
      scale: { start: 0.45, end: 0 },
      tint: [0xffca28, 0xff9a1f, 0xff5a3c],
      emitting: false,
    });
    this.bombSmoke = this.emitter(PARTICLE_KEYS.dot, {
      speed: { min: 30, max: 110 },
      lifespan: 750,
      scale: { start: 0.8, end: 1.5 },
      alpha: { start: 0.55, end: 0 },
      tint: [0x6b6f80, 0x8a8ea0],
      emitting: false,
    });

    this.popups = Array.from({ length: EFFECTS.popupPoolSize }, () =>
      scene.add
        .text(0, 0, '', {
          fontFamily: POPUP_FONT,
          fontSize: '44px',
          fontStyle: 'bold',
          color: '#ffffff',
          stroke: '#ffffff',
          strokeThickness: 10,
          // Text is rasterised separately from the camera zoom; render it at high density.
          resolution: 3,
        })
        .setShadow(0, 4, 'rgba(59, 37, 80, 0.3)', 0, true, true)
        .setOrigin(0.5)
        .setDepth(DEPTH.popup)
        .setVisible(false),
    );
  }

  fruitCaught(kind: FruitKind, x: number, y: number, points: number): void {
    this.fruitStars[kind].explode(this.count(EFFECTS.fruitStars), x, y);
    const sparkles = this.count(EFFECTS.fruitSparkles);
    if (sparkles > 0) this.sparkles.explode(sparkles, x, y);
    this.popup(`+${points}`, FRUIT_COLORS[kind].text, x, y - 50);
  }

  bombHit(x: number, y: number): void {
    this.bombSmoke.explode(this.count(EFFECTS.bombSmoke), x, y);
    this.bombSparks.explode(this.count(EFFECTS.bombSparks), x, y);
    this.popup(EFFECTS.bombText, EFFECTS.bombTextColor, x, y - 40);
  }

  /** Big centred banner when the fall speed steps up. */
  speedUp(y: number): void {
    this.popup(EFFECTS.speedUpText, EFFECTS.speedUpTextColor, this.getWorldWidth() / 2, y);
  }

  private emitter(texture: string, config: EmitterConfig): Emitter {
    return this.scene.add.particles(0, 0, texture, config).setDepth(DEPTH.particles);
  }

  private count(counts: { readonly normal: number; readonly reduced: number }): number {
    return this.reducedMotion ? counts.reduced : counts.normal;
  }

  /** Reuses the oldest popup text, so at most `popupPoolSize` are ever alive. */
  private popup(text: string, color: string, x: number, y: number): void {
    const label = this.popups[this.nextPopup];
    if (!label) return;
    this.nextPopup = (this.nextPopup + 1) % this.popups.length;

    const tweens = this.scene.tweens;
    tweens.killTweensOf(label);
    // Keep popups fully on-screen near the walls.
    const halfWidth = 60;
    const clampedX = Phaser.Math.Clamp(x, halfWidth, this.getWorldWidth() - halfWidth);
    label.setText(text).setColor(color).setPosition(clampedX, y).setAlpha(1).setVisible(true);

    if (this.reducedMotion) {
      label.setScale(1);
      tweens.add({ targets: label, alpha: 0, delay: 350, duration: 300, onComplete: () => label.setVisible(false) });
      return;
    }
    label.setScale(0.4);
    tweens.add({ targets: label, scale: 1, duration: 220, ease: 'Back.easeOut' });
    tweens.add({ targets: label, y: y - EFFECTS.popupRise, duration: EFFECTS.popupMs, ease: 'Cubic.easeOut' });
    tweens.add({
      targets: label,
      alpha: 0,
      delay: EFFECTS.popupMs * 0.55,
      duration: EFFECTS.popupMs * 0.45,
      onComplete: () => label.setVisible(false),
    });
  }
}
