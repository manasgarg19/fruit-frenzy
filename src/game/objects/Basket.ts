import * as Phaser from 'phaser';
import { BASKET, DEPTH, EFFECTS, FEEDBACK } from '../config/gameConfig';
import { TEXTURE_KEYS } from '../config/assets';

/**
 * The player's basket: a handle (behind caught fruit), a body (in front) and
 * an invisible catch zone across the mouth. Only items touching the zone
 * from above count as caught.
 */
export class Basket {
  readonly catchZone: Phaser.GameObjects.Zone;
  private readonly scene: Phaser.Scene;
  private readonly handle: Phaser.GameObjects.Image;
  private readonly front: Phaser.GameObjects.Image;
  private readonly shadow: Phaser.GameObjects.Ellipse;
  private readonly height = BASKET.width * BASKET.artAspect;
  private readonly baseScaleX: number;
  private readonly baseScaleY: number;
  private readonly reducedMotion: boolean;
  /** Extra lean added by the bomb wobble, degrees. */
  private wobbleDeg = 0;

  private x: number;
  private bottomY = 0;
  private targetX: number;
  private minX = 0;
  private maxX = 0;
  private flashTimer: Phaser.Time.TimerEvent | null = null;

  constructor(scene: Phaser.Scene, gameWidth: number, gameHeight: number, reducedMotion: boolean) {
    this.scene = scene;
    this.reducedMotion = reducedMotion;
    this.x = gameWidth / 2;
    this.targetX = this.x;

    this.handle = scene.add
      .image(0, 0, TEXTURE_KEYS.basketHandle)
      .setOrigin(0.5, 1)
      .setDisplaySize(BASKET.width, this.height)
      .setDepth(DEPTH.basketHandle);
    this.front = scene.add
      .image(0, 0, TEXTURE_KEYS.basketBody)
      .setOrigin(0.5, 1)
      .setDisplaySize(BASKET.width, this.height)
      .setDepth(DEPTH.basketBody);
    this.baseScaleX = this.front.scaleX;
    this.baseScaleY = this.front.scaleY;

    // Soft contact shadow on the ground
    this.shadow = scene.add
      .ellipse(0, 0, BASKET.width * 0.78, 16, 0x1f5a1a, 0.22)
      .setDepth(DEPTH.basketShadow);

    this.catchZone = scene.add.zone(0, 0, BASKET.width * BASKET.catchZone.widthRatio, BASKET.catchZone.height);
    scene.physics.add.existing(this.catchZone);
    const body = this.catchZone.body;
    if (body instanceof Phaser.Physics.Arcade.Body) {
      body.setAllowGravity(false);
      // We position the zone ourselves; physics must not move it.
      body.moves = false;
    }

    this.layout(gameWidth, gameHeight);
  }

  /** Recomputes position and movement limits, e.g. after the screen resizes. */
  layout(gameWidth: number, gameHeight: number): void {
    const halfWidth = BASKET.width / 2;
    this.minX = halfWidth;
    this.maxX = gameWidth - halfWidth;
    this.bottomY = gameHeight - BASKET.bottomOffset;
    this.x = Phaser.Math.Clamp(this.x, this.minX, this.maxX);
    this.targetX = Phaser.Math.Clamp(this.targetX, this.minX, this.maxX);
    this.applyPosition(0);
  }

  /** Where caught fruit should sink to: just below the rim, inside the basket. */
  get sinkPoint(): { readonly x: number; readonly y: number } {
    return { x: this.x, y: this.bottomY - this.height * 0.35 };
  }

  /** Follow a finger or mouse position. */
  setTarget(x: number): void {
    this.targetX = Phaser.Math.Clamp(x, this.minX, this.maxX);
  }

  /** Keyboard movement: direction is -1 (left), 0 or 1 (right). */
  nudge(direction: number, dt: number): void {
    if (direction === 0) return;
    this.setTarget(this.x + direction * BASKET.keyboardSpeed * dt);
    this.x = this.targetX;
  }

  update(dt: number): void {
    const previousX = this.x;
    // Frame-rate independent smoothing: same feel at 30, 60 or 120 fps.
    const follow = 1 - Math.exp(-BASKET.followRate * dt);
    this.x += (this.targetX - this.x) * follow;
    const speed = dt > 0 ? (this.x - previousX) / dt : 0;
    this.applyPosition(speed);
  }

  /** Squash and stretch when fruit lands in the basket. */
  bounce(): void {
    if (this.reducedMotion) return;
    const parts = [this.handle, this.front];
    this.scene.tweens.killTweensOf(parts);
    for (const part of parts) part.setScale(this.baseScaleX, this.baseScaleY);
    this.scene.tweens.add({
      targets: parts,
      scaleX: this.baseScaleX * EFFECTS.basketSquash.scaleX,
      scaleY: this.baseScaleY * EFFECTS.basketSquash.scaleY,
      duration: EFFECTS.basketSquash.ms,
      yoyo: true,
      ease: 'Quad.easeOut',
    });
  }

  /** Dizzy wobble when a bomb is caught. */
  wobble(): void {
    if (this.reducedMotion) return;
    const { degrees, ms } = EFFECTS.basketWobble;
    this.scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: ms,
      onUpdate: (tween) => {
        const t = tween.getValue() ?? 1;
        // Three swings that fade out
        this.wobbleDeg = Math.sin(t * Math.PI * 6) * degrees * (1 - t);
      },
      onComplete: () => {
        this.wobbleDeg = 0;
      },
    });
  }

  /** Red flash when a bomb is caught. */
  flashHit(): void {
    this.front.setTint(FEEDBACK.bombFlashTint);
    this.handle.setTint(FEEDBACK.bombFlashTint);
    this.flashTimer?.remove();
    this.flashTimer = this.scene.time.delayedCall(FEEDBACK.bombFlashMs, () => {
      this.front.clearTint();
      this.handle.clearTint();
    });
  }

  private applyPosition(speed: number): void {
    const tilt = Phaser.Math.Clamp(speed / BASKET.tiltAtSpeed, -1, 1) * BASKET.maxTiltDeg + this.wobbleDeg;
    for (const part of [this.handle, this.front]) {
      part.setPosition(this.x, this.bottomY).setAngle(tilt);
    }
    this.shadow.setPosition(this.x, this.bottomY - 2);
    const rimY = this.bottomY - this.height + this.height * BASKET.catchZone.rimFromTopRatio;
    this.catchZone.setPosition(this.x, rimY);
  }
}
