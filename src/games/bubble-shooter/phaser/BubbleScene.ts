import * as Phaser from 'phaser';
import type { BubbleBridge, BubbleSnapshot, GameOverReason, LevelStart } from '../BubbleBridge';
import { AIM, DEPTH, GAME_HEIGHT, GAME_WIDTH, GRID, LAUNCHER, REMOVAL, SCORING, SHOT } from '../config';
import { getLevel } from '../levels';
import { Board, pickShotColor, type PlacedBubble } from '../logic/board';
import { cellKey, cellToPoint, gridWidth, rowHeight } from '../logic/hexGrid';
import { levelClearBonus, resolveShot } from '../logic/resolveShot';
import { aimAngle, clampAngle, pathLength, pointAlongPath, traceShot, type ShotTrace } from '../logic/shot';
import type { BubbleColor, Cell } from '../types';
import { prefersReducedMotion } from '../../../utils/motion';
import { AimGuide } from './AimGuide';
import { Launcher } from './Launcher';
import { bubbleTextureKey, ensureBubbleTextures } from './bubbleTextures';

export const BUBBLE_SCENE_KEY = 'bubble-shooter';

/** Ignore frame gaps longer than this (tab switches, hitches) so a shot never teleports. */
const MAX_FRAME_DELTA_MS = 100;
const QUEUED_SIZE = 0.7;

interface ShotBubble {
  color: BubbleColor;
  readonly sprite: Phaser.GameObjects.Image;
}

interface FlyingShot {
  readonly sprite: Phaser.GameObjects.Image;
  readonly color: BubbleColor;
  readonly trace: ShotTrace;
  readonly length: number;
  distance: number;
}

type Phase = 'aiming' | 'flying' | 'over';

/**
 * Plays one level: aiming, shooting, matching, popping and dropping.
 * Game rules live in ../logic; this scene renders them and handles input.
 * Every level (and every retry) restarts the scene with fresh state; the run
 * score is passed in, so the scene keeps nothing between levels.
 */
export class BubbleScene extends Phaser.Scene {
  private readonly bridge: BubbleBridge;
  private readonly renderScale: number;
  private levelStart: LevelStart = { level: 1, score: 0 };
  private board = new Board(GRID);
  private palette: BubbleColor[] = [];
  private readonly sprites = new Map<string, Phaser.GameObjects.Image>();
  private phase: Phase = 'aiming';
  private angle = AIM.startAngle;
  private trace: ShotTrace | null = null;
  private loaded: ShotBubble | null = null;
  private queued: ShotBubble | null = null;
  private flying: FlyingShot | null = null;
  private shotsLeft = 0;
  private levelPoints = 0;
  private guide: AimGuide | null = null;
  private launcher: Launcher | null = null;
  private reducedMotion = false;
  private turnLeftKeys: Phaser.Input.Keyboard.Key[] = [];
  private turnRightKeys: Phaser.Input.Keyboard.Key[] = [];
  private cleanups: Array<() => void> = [];

  constructor(bridge: BubbleBridge, renderScale: number) {
    super(BUBBLE_SCENE_KEY);
    this.bridge = bridge;
    this.renderScale = renderScale;
  }

  /** Receives the level to play from `scene.restart(data)`; the first boot gets `{}`. */
  init(data: Partial<LevelStart>): void {
    this.levelStart = { level: data.level ?? 1, score: data.score ?? 0 };
  }

  create(): void {
    // The canvas is renderScale × the logical size; zooming keeps all game code in logical units.
    this.cameras.main.setZoom(this.renderScale).centerOn(GAME_WIDTH / 2, GAME_HEIGHT / 2);
    ensureBubbleTextures(this);

    const level = getLevel(this.levelStart.level);
    this.board = Board.fromLayout(GRID, level.layout);
    this.palette = this.board.colors();
    this.sprites.clear();
    this.phase = 'aiming';
    this.angle = AIM.startAngle;
    this.flying = null;
    this.shotsLeft = level.shots;
    this.levelPoints = 0;
    this.reducedMotion = prefersReducedMotion();

    this.drawPlayArea();
    for (const { cell, color } of this.board.all()) this.placeSprite(cell, color);
    this.launcher = new Launcher(this);
    this.guide = new AimGuide(this);
    this.loaded = this.makeShotBubble(this.nextColor(), 1);
    this.queued = this.makeShotBubble(this.nextColor(), QUEUED_SIZE);
    this.layoutQueue();

    this.setUpInput();
    this.setUpBridge();
    this.setAngle(this.angle, true);
    this.publishState();
    this.bridge.events.emit('ready', undefined);
  }

  override update(_time: number, rawDelta: number): void {
    const dt = Math.min(rawDelta, MAX_FRAME_DELTA_MS) / 1000;
    if (this.phase === 'flying') {
      this.updateFlight(dt);
      return;
    }
    if (this.phase !== 'aiming') return;

    const turn = (this.turnLeftKeys.some((k) => k.isDown) ? 1 : 0) - (this.turnRightKeys.some((k) => k.isDown) ? 1 : 0);
    if (turn !== 0) this.setAngle(this.angle + turn * AIM.keyboardTurnRate * dt);
    if (!this.reducedMotion) this.guide?.advance(dt);
  }

  // ---------------------------------------------------------------- setup

  private drawPlayArea(): void {
    const graphics = this.add.graphics().setDepth(0);
    const width = gridWidth(GRID);
    // Ceiling bar the top row hangs from.
    graphics.fillStyle(0x1b1f4d, 0.55);
    graphics.fillRect(0, 0, width, GRID.top);
    graphics.fillStyle(0xffffff, 0.25);
    graphics.fillRect(0, GRID.top - 3, width, 3);

    // Danger line: a bubble settling below it fills the board.
    const lineY = GRID.top + GRID.radius + (GRID.rows - 1) * rowHeight(GRID) + GRID.radius;
    graphics.lineStyle(2, 0xffffff, 0.35);
    for (let x = 8; x < width; x += 24) graphics.lineBetween(x, lineY, x + 12, lineY);
  }

  private setUpInput(): void {
    const toWorld = (pointer: Phaser.Input.Pointer) => this.cameras.main.getWorldPoint(pointer.x, pointer.y);
    /** True while the current press started on the launcher or next bubble (a swap, not an aim). */
    let pressOnSwapZone = false;

    // Mouse: aim follows the cursor. Touch: aim follows the finger while it is down.
    // Pointing at the launcher itself gives no direction, so it never moves the aim.
    const aimAt = (pointer: Phaser.Input.Pointer) => {
      const point = toWorld(pointer);
      if (this.phase === 'aiming' && !pressOnSwapZone && !this.isOnSwapZone(point)) {
        this.setAngle(aimAngle(LAUNCHER, point, AIM));
      }
    };
    this.input.on(Phaser.Input.Events.POINTER_MOVE, aimAt);
    this.input.on(Phaser.Input.Events.POINTER_DOWN, (pointer: Phaser.Input.Pointer) => {
      pressOnSwapZone = this.isOnSwapZone(toWorld(pointer));
      aimAt(pointer);
    });
    // Release on the launcher swaps; elsewhere it fires, except below the launcher (cancel, handy on touch).
    this.input.on(Phaser.Input.Events.POINTER_UP, (pointer: Phaser.Input.Pointer) => {
      const point = toWorld(pointer);
      if (pressOnSwapZone) {
        if (this.isOnSwapZone(point)) this.swap();
      } else if (point.y < LAUNCHER.cancelBelowY) {
        this.shoot();
      }
      pressOnSwapZone = false;
    });

    const keyboard = this.input.keyboard;
    if (!keyboard) return;
    const { LEFT, RIGHT, A, D, SPACE, UP, W, ENTER, S, DOWN } = Phaser.Input.Keyboard.KeyCodes;
    const keys = (codes: number[]) => codes.map((code) => keyboard.addKey(code));
    this.turnLeftKeys = keys([LEFT, A]);
    this.turnRightKeys = keys([RIGHT, D]);
    // Act on the key event itself: a quick tap whose down and up land in one frame
    // would be missed by polling. Phaser removes keys and their listeners on shutdown.
    for (const key of keys([SPACE, UP, W, ENTER])) key.on(Phaser.Input.Keyboard.Events.DOWN, () => this.shoot());
    for (const key of keys([S, DOWN])) key.on(Phaser.Input.Keyboard.Events.DOWN, () => this.swap());
  }

  /** On (or right around) the loaded bubble or the next bubble. */
  private isOnSwapZone(point: Phaser.Math.Vector2): boolean {
    const next = { x: LAUNCHER.x + LAUNCHER.nextOffset.x, y: LAUNCHER.y + LAUNCHER.nextOffset.y };
    const near = (x: number, y: number, radius: number) => Phaser.Math.Distance.Between(point.x, point.y, x, y) <= radius;
    return near(LAUNCHER.x, LAUNCHER.y, LAUNCHER.swapRadius) || near(next.x, next.y, LAUNCHER.swapRadius * 0.8);
  }

  /** Exchanges the loaded and next bubbles (only while aiming, and only if there is a next one). */
  private swap(): void {
    const { loaded, queued } = this;
    if (this.phase !== 'aiming' || !loaded || !queued) return;
    this.loaded = queued;
    this.queued = loaded;
    this.layoutQueue();
  }

  private setUpBridge(): void {
    this.cleanups = [this.bridge.commands.on('load-level', (start) => this.scene.restart(start))];
    // Remove every external listener whether the scene restarts or the game is destroyed.
    const cleanUp = () => {
      for (const cleanup of this.cleanups) cleanup();
      this.cleanups = [];
    };
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, cleanUp);
    this.events.once(Phaser.Scenes.Events.DESTROY, cleanUp);
  }

  // ---------------------------------------------------------------- aiming & shooting

  /** Re-traces only when the angle actually changes (or `force` after the board changed). */
  private setAngle(angle: number, force = false): void {
    const next = clampAngle(angle, AIM);
    if (!force && next === this.angle) return;
    this.angle = next;
    this.launcher?.aim(next);
    this.trace = traceShot(this.board, LAUNCHER, next, SHOT);
    this.guide?.show(this.trace);
  }

  private shoot(): void {
    const { loaded, trace } = this;
    if (this.phase !== 'aiming' || !loaded || !trace || this.shotsLeft <= 0) return;
    this.phase = 'flying';
    this.shotsLeft -= 1;
    this.guide?.hide();
    loaded.sprite.setDepth(DEPTH.shot);
    this.flying = { sprite: loaded.sprite, color: loaded.color, trace, length: pathLength(trace.path), distance: 0 };
    this.loaded = null;
    this.advanceQueue();
    this.publishState();
  }

  private updateFlight(dt: number): void {
    const shot = this.flying;
    if (!shot) return;
    shot.distance = Math.min(shot.length, shot.distance + SHOT.speed * dt);
    const point = pointAlongPath(shot.trace.path, shot.distance);
    shot.sprite.setPosition(point.x, point.y);
    if (shot.distance >= shot.length) this.land(shot);
  }

  private land(shot: FlyingShot): void {
    this.flying = null;
    shot.sprite.destroy();
    const { cell } = shot.trace;
    this.placeSprite(cell, shot.color);

    const outcome = resolveShot(this.board, cell, shot.color, SCORING);
    this.levelPoints += outcome.points;
    this.animatePops(outcome.popped);
    this.animateDrops(outcome.dropped);
    this.refreshQueueColors();
    this.publishState();

    if (this.board.size === 0) {
      this.endLevel(() => this.announceClear());
    } else if ([...this.board.all()].some(({ cell: c }) => c.row >= GRID.rows)) {
      this.endLevel(() => this.announceGameOver('board-full'));
    } else if (this.shotsLeft === 0) {
      this.endLevel(() => this.announceGameOver('out-of-shots'));
    } else {
      this.phase = 'aiming';
      this.setAngle(this.angle, true);
    }
  }

  // ---------------------------------------------------------------- level end

  /** Stops play, then reports once the last pops and drops have had time to show. */
  private endLevel(announce: () => void): void {
    this.phase = 'over';
    this.guide?.hide();
    this.time.delayedCall(REMOVAL.resultDelayMs, announce);
  }

  private announceClear(): void {
    const bonus = levelClearBonus(this.shotsLeft, SCORING);
    this.levelPoints += bonus;
    this.publishState();
    this.bridge.events.emit('level-clear', {
      level: this.levelStart.level,
      levelPoints: this.levelPoints - bonus,
      shotsLeft: this.shotsLeft,
      bonus,
      score: this.score,
    });
  }

  private announceGameOver(reason: GameOverReason): void {
    this.bridge.events.emit('game-over', { level: this.levelStart.level, score: this.score, reason });
  }

  // ---------------------------------------------------------------- bubbles

  private nextColor(): BubbleColor {
    return pickShotColor(this.board, this.palette, Math.random);
  }

  /** The queued bubble moves into the launcher; a new one is queued only if there are shots for it. */
  private advanceQueue(): void {
    const queued = this.queued;
    this.queued = null;
    if (!queued) return;
    if (this.shotsLeft < 1) {
      queued.sprite.destroy();
      return;
    }
    this.loaded = queued;
    if (this.shotsLeft >= 2) this.queued = this.makeShotBubble(this.nextColor(), QUEUED_SIZE);
    this.layoutQueue();
  }

  private layoutQueue(): void {
    this.loaded?.sprite.setPosition(LAUNCHER.x, LAUNCHER.y).setScale(this.bubbleScale());
    this.queued?.sprite
      .setPosition(LAUNCHER.x + LAUNCHER.nextOffset.x, LAUNCHER.y + LAUNCHER.nextOffset.y)
      .setScale(this.bubbleScale() * QUEUED_SIZE);
  }

  /** A colour that just left the board can no longer match: swap waiting bubbles to one still in play. */
  private refreshQueueColors(): void {
    if (this.board.size === 0) return;
    const inPlay = new Set(this.board.colors());
    for (const bubble of [this.loaded, this.queued]) {
      if (!bubble || inPlay.has(bubble.color)) continue;
      bubble.color = this.nextColor();
      bubble.sprite.setTexture(bubbleTextureKey(bubble.color));
    }
  }

  private makeShotBubble(color: BubbleColor, sizeFactor: number): ShotBubble {
    const sprite = this.add.image(LAUNCHER.x, LAUNCHER.y, bubbleTextureKey(color)).setDepth(DEPTH.launcher);
    sprite.setScale(this.bubbleScale() * sizeFactor);
    return { color, sprite };
  }

  private placeSprite(cell: Cell, color: BubbleColor): void {
    const { x, y } = cellToPoint(GRID, cell);
    const sprite = this.add.image(x, y, bubbleTextureKey(color)).setDepth(DEPTH.bubbles).setScale(this.bubbleScale());
    this.sprites.set(cellKey(cell), sprite);
  }

  /** Detaches a bubble's sprite from the grid so it can animate away on its own. */
  private detachSprite(cell: Cell): Phaser.GameObjects.Image | null {
    const key = cellKey(cell);
    const sprite = this.sprites.get(key);
    this.sprites.delete(key);
    return sprite ?? null;
  }

  private animatePops(popped: readonly PlacedBubble[]): void {
    popped.forEach(({ cell }, index) => {
      const sprite = this.detachSprite(cell);
      if (!sprite) return;
      const delay = Math.min(index * REMOVAL.popStaggerMs, REMOVAL.popStaggerMaxMs);
      this.tweens.add({
        targets: sprite,
        alpha: 0,
        ...(this.reducedMotion ? {} : { scale: sprite.scale * REMOVAL.popScale }),
        delay,
        duration: this.reducedMotion ? REMOVAL.fadeMs : REMOVAL.popMs,
        ease: 'Quad.easeOut',
        onComplete: () => sprite.destroy(),
      });
    });
  }

  private animateDrops(dropped: readonly PlacedBubble[]): void {
    for (const { cell } of dropped) {
      const sprite = this.detachSprite(cell);
      if (!sprite) continue;
      sprite.setDepth(DEPTH.shot);
      if (this.reducedMotion) {
        this.tweens.add({ targets: sprite, alpha: 0, duration: REMOVAL.fadeMs, onComplete: () => sprite.destroy() });
        continue;
      }
      this.tweens.add({
        targets: sprite,
        y: sprite.y + REMOVAL.dropDistance,
        // A little sideways drift so a falling cluster breaks apart naturally.
        x: sprite.x + Phaser.Math.Between(-30, 30),
        delay: REMOVAL.dropDelayMs + Phaser.Math.Between(0, 80),
        duration: REMOVAL.dropMs,
        ease: 'Quad.easeIn',
        onComplete: () => sprite.destroy(),
      });
    }
  }

  /** Textures are drawn at high resolution; this scales them to one bubble diameter. */
  private bubbleScale(): number {
    const frame = this.textures.getFrame(bubbleTextureKey('red'));
    return (GRID.radius * 2) / frame.width;
  }

  // ---------------------------------------------------------------- state

  private get score(): number {
    return this.levelStart.score + this.levelPoints;
  }

  private snapshot(): BubbleSnapshot {
    return { level: this.levelStart.level, score: this.score, shotsLeft: this.shotsLeft, bubblesLeft: this.board.size };
  }

  private publishState(): void {
    this.bridge.events.emit('state', this.snapshot());
  }
}
