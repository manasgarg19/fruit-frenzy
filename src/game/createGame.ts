import * as Phaser from 'phaser';
import type { GameBridge } from './GameBridge';
import { GAME_WIDTH } from './config/gameConfig';
import { BootScene } from './scenes/BootScene';
import { GameScene } from './scenes/GameScene';

/**
 * Creates the Phaser game inside `parent`. The caller must call `game.destroy(true)` when done.
 *
 * The canvas is `renderScale` times the logical size and the scene's camera zooms
 * by the same amount, so gameplay code always works in logical units.
 */
export function createGame(parent: HTMLElement, bridge: GameBridge, logicalHeight: number, renderScale: number): Phaser.Game {
  return new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: Math.round(GAME_WIDTH * renderScale),
    height: Math.round(logicalHeight * renderScale),
    // The animated React sky shows through, so menus and gameplay share one world.
    transparent: true,
    banner: false,
    disableContextMenu: true,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    physics: {
      default: 'arcade',
      arcade: { gravity: { x: 0, y: 0 }, debug: false },
    },
    input: { activePointers: 2 },
    // Audio arrives in Phase 8; disabling it avoids creating an AudioContext early.
    audio: { noAudio: true },
    render: { antialias: true, powerPreference: 'default' },
    scene: [new BootScene(), new GameScene(bridge, renderScale)],
  });
}
