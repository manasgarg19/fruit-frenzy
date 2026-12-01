import * as Phaser from 'phaser';
import type { GameBridge } from '../GameBridge';
import { DEPTH, FEEDBACK, FRUITS, HAZARDS, ITEM, RULES, TIMING, isHazard } from '../config/gameConfig';
import { prefersReducedMotion } from '../../utils/motion';
import { Basket } from '../objects/Basket';
import { CatchEffects } from '../objects/CatchEffects';
import { FallingItem } from '../objects/FallingItem';
import { getDifficulty } from '../systems/difficulty';
import { RoundState } from '../systems/RoundState';
import { Spawner } from '../systems/Spawner';
import type { GameOverReason, RoundSnapshot } from '../types';
import { randomBetween } from '../utils/random';
import { SCENE_KEYS } from './sceneKeys';

/**
 * Runs one round: input, spawning, catching, scoring, lives and the clock.
 * All UI lives in React; this scene only reports state through the bridge.
 * Restarting calls create() again, so every round starts from fresh state.
 *
 * After create() the scene waits (basket movable, clock stopped) until React
 * sends `start` at the end of its 3-2-1 countdown.
 */
export class GameScene extends Phaser.Scene {
  private readonly bridge: GameBridge;
  /** Canvas pixels per logical pixel (see createGame). */
  private readonly renderScale: number;
  private round = new RoundState(RULES);
  private spawner = new Spawner();
  private basket: Basket | null = null;
  private items: Phaser.Physics.Arcade.Group | null = null;
  private effects: CatchEffects | null = null;
  private reducedMotion = false;
  /** True until the countdown finishes. */
  private waiting = true;
  private leftKeys: Phaser.Input.Keyboard.Key[] = [];
  private rightKeys: Phaser.Input.Keyboard.Key[] = [];
  private lastSnapshot: RoundSnapshot | null = null;
  /** Last announced speed step, so "Faster!" shows once per step. */
  private speedStep = 0;
  private cleanups: Array<() => void> = [];

  constructor(bridge: GameBridge, renderScale: number) {
    super(SCENE_KEYS.game);
    this.bridge = bridge;
    this.renderScale = renderScale;
  }

  /** Visible play area in logical units (independent of render resolution). */
  private get worldWidth(): number {
    return this.scale.gameSize.width / this.renderScale;
  }

  private get worldHeight(): number {
    return this.scale.gameSize.height / this.renderScale;
  }

  /** Zoom the camera so the logical play area exactly fills the canvas. */
  private fitCamera(): void {
    const camera = this.cameras.main;
    camera.setZoom(this.renderScale);
    camera.centerOn(this.worldWidth / 2, this.worldHeight / 2);
  }

  create(): void {
    this.fitCamera();
    const width = this.worldWidth;
    const height = this.worldHeight;
    this.round = new RoundState(RULES);
    this.spawner = new Spawner();
    this.lastSnapshot = null;
    this.speedStep = 0;
    this.waiting = true;
    this.reducedMotion = prefersReducedMotion();

    this.basket = new Basket(this, width, height, this.reducedMotion);
    this.effects = new CatchEffects(this, this.reducedMotion, () => this.worldWidth);
    this.items = this.physics.add.group({ classType: FallingItem, maxSize: ITEM.poolSize, allowGravity: false });
    this.physics.add.overlap(this.basket.catchZone, this.items, (_zone, item) => {
      if (item instanceof FallingItem) this.handleCatch(item);
    });

    this.setUpInput();
    this.setUpBridgeAndLifecycle();
    this.publishState();
    this.bridge.events.emit('ready', undefined);
  }

  override update(_time: number, rawDelta: number): void {
    const { basket, items } = this;
    if (!basket || !items || this.round.isOver) return;

    const deltaMs = Math.min(rawDelta, TIMING.maxFrameDeltaMs);
    const dt = deltaMs / 1000;

    basket.nudge(this.keyboardDirection(), dt);
    basket.update(dt);
    // During the countdown players can line up the basket, but nothing else moves.
    if (this.waiting) return;

    const timeUp = this.round.tick(deltaMs);
    this.spawnIfDue(deltaMs);
    this.updateItems(items, dt);
    this.publishState();
    if (timeUp) this.endRound(timeUp);
  }

  // ---------------------------------------------------------------- setup

  private setUpInput(): void {
    // Finger drag on touch screens, plain mouse movement on desktop.
    const follow = (pointer: Phaser.Input.Pointer) => {
      // Convert from canvas pixels to logical world units.
      this.basket?.setTarget(this.cameras.main.getWorldPoint(pointer.x, pointer.y).x);
    };
    this.input.on(Phaser.Input.Events.POINTER_DOWN, follow);
    this.input.on(Phaser.Input.Events.POINTER_MOVE, follow);

    const keyboard = this.input.keyboard;
    if (keyboard) {
      const { LEFT, RIGHT, A, D } = Phaser.Input.Keyboard.KeyCodes;
      this.leftKeys = [keyboard.addKey(LEFT), keyboard.addKey(A)];
      this.rightKeys = [keyboard.addKey(RIGHT), keyboard.addKey(D)];
    }
  }

  private setUpBridgeAndLifecycle(): void {
    const onResize = () => {
      this.fitCamera();
      this.basket?.layout(this.worldWidth, this.worldHeight);
    };
    this.scale.on(Phaser.Scale.Events.RESIZE, onResize);

    this.cleanups = [
      this.bridge.commands.on('start', () => {
        this.waiting = false;
      }),
      this.bridge.commands.on('pause', () => this.scene.pause()),
      this.bridge.commands.on('resume', () => this.scene.resume()),
      this.bridge.commands.on('restart', () => this.scene.restart()),
      () => this.scale.off(Phaser.Scale.Events.RESIZE, onResize),
    ];

    // Remove every external listener whether the scene restarts or the game is destroyed.
    const cleanUp = () => {
      for (const cleanup of this.cleanups) cleanup();
      this.cleanups = [];
    };
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, cleanUp);
    this.events.once(Phaser.Scenes.Events.DESTROY, cleanUp);
  }

  // ---------------------------------------------------------------- per frame

  private keyboardDirection(): number {
    const left = this.leftKeys.some((key) => key.isDown) ? 1 : 0;
    const right = this.rightKeys.some((key) => key.isDown) ? 1 : 0;
    return right - left;
  }

  private spawnIfDue(deltaMs: number): void {
    const difficulty = getDifficulty(this.round.progress, this.round.elapsedSeconds);
    if (difficulty.step > this.speedStep) {
      this.speedStep = difficulty.step;
      this.effects?.speedUp(this.worldHeight * 0.3);
    }
    const minX = ITEM.spawnMarginX;
    const maxX = this.worldWidth - ITEM.spawnMarginX;
    const request = this.spawner.update(deltaMs, difficulty, minX, maxX);
    if (!request || !this.items) return;

    // get() reuses a pooled item, or returns null if the pool is full.
    const item: unknown = this.items.get(request.x, ITEM.spawnY);
    if (!(item instanceof FallingItem)) return;

    const speedMultiplier = isHazard(request.kind) ? HAZARDS[request.kind].speedMultiplier : 1;
    const speed = difficulty.fallSpeed * speedMultiplier * randomBetween(1 - ITEM.speedJitter, 1 + ITEM.speedJitter, Math.random);
    const spin = randomBetween(-ITEM.maxSpinDegPerSec, ITEM.maxSpinDegPerSec, Math.random);
    item.launch(request.kind, request.x, ITEM.spawnY, speed, spin, !this.reducedMotion);
  }

  private updateItems(items: Phaser.Physics.Arcade.Group, dt: number): void {
    const limit = this.worldHeight + ITEM.despawnMargin;
    const minX = ITEM.spawnMarginX;
    const maxX = this.worldWidth - ITEM.spawnMarginX;
    for (const child of items.getChildren()) {
      if (!(child instanceof FallingItem) || !child.active || !child.body?.enable) continue;
      // Missed fruit carries no penalty (RULES.missPenaltyLives is 0 in v1).
      if (child.y > limit) child.recycle();
      else child.sway(dt, minX, maxX);
    }
  }

  private publishState(): void {
    const next = this.round.snapshot();
    const prev = this.lastSnapshot;
    if (prev && prev.score === next.score && prev.lives === next.lives && prev.secondsLeft === next.secondsLeft) {
      return;
    }
    this.lastSnapshot = next;
    this.bridge.events.emit('state', next);
  }

  // ---------------------------------------------------------------- events

  private handleCatch(item: FallingItem): void {
    if (this.round.isOver || !this.basket) return;
    item.freeze();

    if (isHazard(item.kind)) {
      this.handleHazard(item, HAZARDS[item.kind].lifeCost);
      return;
    }

    const points = FRUITS[item.kind].points;
    this.round.addPoints(points);
    this.bridge.events.emit('caught', { kind: item.kind, points });

    const target = this.basket.sinkPoint;
    this.effects?.fruitCaught(item.kind, item.x, target.y - 20, points);
    this.basket.bounce();

    // Sink the fruit into the basket, between handle and body.
    item.setDepth(DEPTH.caughtItem);
    this.tweens.add({
      targets: item,
      x: target.x,
      y: target.y,
      scale: item.scale * 0.6,
      alpha: 0,
      duration: FEEDBACK.catchSinkMs,
      ease: 'Quad.easeIn',
      onComplete: () => item.recycle(),
    });
  }

  private handleHazard(item: FallingItem, lifeCost: number): void {
    const ended = this.round.hitHazard(lifeCost);
    this.bridge.events.emit('bomb-hit', { livesLeft: this.round.snapshot().lives });
    this.basket?.flashHit();
    this.basket?.wobble();
    this.effects?.bombHit(item.x, item.y);
    if (!this.reducedMotion) this.cameras.main.shake(FEEDBACK.bombShakeMs, FEEDBACK.bombShakeIntensity);

    this.tweens.add({
      targets: item,
      scale: item.scale * 1.5,
      alpha: 0,
      duration: FEEDBACK.bombFlashMs,
      ease: 'Quad.easeOut',
      onComplete: () => item.recycle(),
    });
    this.publishState();
    if (ended) this.endRound(ended);
  }

  private endRound(reason: GameOverReason): void {
    // Freeze the world so the final moment stays on screen briefly.
    this.physics.pause();
    this.publishState();
    const score = this.round.score;
    this.time.delayedCall(FEEDBACK.gameOverDelayMs, () => {
      this.bridge.events.emit('game-over', { score, reason });
    });
  }
}
