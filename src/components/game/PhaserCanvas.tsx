import { useEffect, useRef } from 'react';
import type * as Phaser from 'phaser';
import { createGame } from '../../game/createGame';
import type { GameBridge } from '../../game/GameBridge';
import { GAME_WIDTH, getRenderScale } from '../../game/config/gameConfig';
import styles from './PhaserCanvas.module.css';

interface PhaserCanvasProps {
  readonly bridge: GameBridge;
  /** Logical game height (width is always GAME_WIDTH). */
  readonly height: number;
  /** On-screen width in CSS pixels, used to pick a sharp render resolution. */
  readonly displayWidth: number;
}

/**
 * Hosts the Phaser game. The game is created once per bridge and destroyed on
 * unmount, so leaving the screen frees the canvas, textures and listeners.
 */
export function PhaserCanvas({ bridge, height, displayWidth }: PhaserCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Phaser.Game | null>(null);
  const heightRef = useRef(height);
  const displayWidthRef = useRef(displayWidth);
  const renderScaleRef = useRef(1);

  useEffect(() => {
    heightRef.current = height;
    displayWidthRef.current = displayWidth;
    const scale = renderScaleRef.current;
    gameRef.current?.scale.setGameSize(Math.round(GAME_WIDTH * scale), Math.round(height * scale));
  }, [height, displayWidth]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    // Chosen once per game: changing resolution mid-game would mean reloading textures.
    const renderScale = getRenderScale(displayWidthRef.current, window.devicePixelRatio || 1);
    renderScaleRef.current = renderScale;
    const game = createGame(host, bridge, heightRef.current, renderScale);
    gameRef.current = game;
    return () => {
      gameRef.current = null;
      game.destroy(true);
    };
  }, [bridge]);

  return <div ref={hostRef} className={styles.host} />;
}
