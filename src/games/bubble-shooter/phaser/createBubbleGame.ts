import * as Phaser from 'phaser';
import type { BubbleBridge } from '../BubbleBridge';
import { GAME_HEIGHT, GAME_WIDTH } from '../config';
import { BubbleScene } from './BubbleScene';

/**
 * Creates the Bubble Shooter Phaser game inside `parent`. The caller must call
 * `game.destroy(true)` when done. The canvas is `renderScale` × the logical
 * size; the scene's camera zooms to match.
 */
export function createBubbleGame(parent: HTMLElement, bridge: BubbleBridge, renderScale: number): Phaser.Game {
  return new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: Math.round(GAME_WIDTH * renderScale),
    height: Math.round(GAME_HEIGHT * renderScale),
    transparent: true,
    banner: false,
    disableContextMenu: true,
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    input: { activePointers: 1 },
    // Sound arrives in a later phase through the shared audio engine, not Phaser's.
    audio: { noAudio: true },
    render: { antialias: true, powerPreference: 'default' },
    scene: [new BubbleScene(bridge, renderScale)],
  });
}
