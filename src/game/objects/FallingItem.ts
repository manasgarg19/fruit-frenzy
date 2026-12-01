import * as Phaser from 'phaser';
import { DEPTH, EFFECTS, HAZARDS, ITEM, isHazard } from '../config/gameConfig';
import type { FallingItemKind } from '../types';

/**
 * A fruit or hazard (bomb, spiky ball, dynamite). Instances are pooled and reused by a physics group, so
 * no new objects are created (or garbage collected) during play.
 */
export class FallingItem extends Phaser.Physics.Arcade.Image {
  kind: FallingItemKind = 'apple';
  /** Sway state for hazards that weave side to side. */
  private swaySpeed = 0;
  private swayPhase = 0;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'apple');
  }

  /** Activates a pooled item at the top of the screen. */
  launch(kind: FallingItemKind, x: number, y: number, speed: number, spinDegPerSec: number, pulse: boolean): void {
    this.kind = kind;
    this.setTexture(kind);
    this.setDisplaySize(ITEM.displaySize, ITEM.displaySize);
    this.setAlpha(1).setAngle(0).setDepth(DEPTH.fallingItem);
    this.enableBody(true, x, y, true, true);

    const body = this.body;
    if (body instanceof Phaser.Physics.Arcade.Body) {
      // Size is in texture pixels; Phaser applies the display scale for us.
      const hitbox = ITEM.textureSize * ITEM.hitboxRatio;
      body.setSize(hitbox, hitbox, true);
      body.setAllowGravity(false);
    }
    this.swaySpeed = isHazard(kind) ? HAZARDS[kind].swaySpeed : 0;
    this.swayPhase = Math.random() * Math.PI * 2;
    this.setVelocity(0, speed);
    this.setAngularVelocity(spinDegPerSec);

    if (pulse && isHazard(kind)) {
      this.scene.tweens.add({
        targets: this,
        scale: this.scale * EFFECTS.bombPulse.scale,
        duration: EFFECTS.bombPulse.ms,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }
  }

  /** Per-frame motion: swaying hazards weave between the walls. */
  sway(dt: number, minX: number, maxX: number): void {
    if (this.swaySpeed === 0 || !this.body) return;
    this.swayPhase += dt * 3;
    let vx = Math.cos(this.swayPhase) * this.swaySpeed;
    // Turn back instead of drifting off-screen.
    if ((this.x <= minX && vx < 0) || (this.x >= maxX && vx > 0)) {
      this.swayPhase += Math.PI;
      vx = -vx;
    }
    this.setVelocityX(vx);
  }

  /** Stops collisions and idle animation, leaving the item visible for its catch animation. */
  freeze(): void {
    this.scene.tweens.killTweensOf(this);
    this.swaySpeed = 0;
    this.setDisplaySize(ITEM.displaySize, ITEM.displaySize);
    this.disableBody(false, false);
  }

  /** Returns the item to the pool. */
  recycle(): void {
    this.scene.tweens.killTweensOf(this);
    this.disableBody(true, true);
  }
}
