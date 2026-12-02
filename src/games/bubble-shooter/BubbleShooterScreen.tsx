import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { IconButton } from '../../components/GameButton';
import { BackIcon, RestartIcon } from '../../components/icons';
import { useElementSize } from '../../hooks/useElementSize';
import {
  BubbleBridge,
  type BubbleSnapshot,
  type GameOverResult,
  type LevelClearResult,
  type LevelStart,
} from './BubbleBridge';
import { BubbleGameOverOverlay, LevelClearOverlay } from './BubbleOverlays';
import { GAME_HEIGHT, GAME_WIDTH, getRenderScale } from './config';
import { createBubbleGame } from './phaser/createBubbleGame';
import styles from './BubbleShooterScreen.module.css';

const ASPECT = GAME_WIDTH / GAME_HEIGHT;
const FIRST_LEVEL: LevelStart = { level: 1, score: 0 };
const INITIAL_SNAPSHOT: BubbleSnapshot = { level: 1, score: 0, shotsLeft: 0, bubblesLeft: 0 };
/** The shots counter turns urgent at this many. */
const LOW_SHOTS = 5;

type Outcome = { readonly kind: 'clear'; readonly result: LevelClearResult } | { readonly kind: 'over'; readonly result: GameOverResult };

interface BubbleCanvasProps {
  readonly bridge: BubbleBridge;
  /** On-screen width in CSS pixels, used once to pick a sharp render resolution. */
  readonly displayWidth: number;
}

/** Hosts the Phaser game: created once per bridge, destroyed on unmount (canvas, textures, listeners). */
function BubbleCanvas({ bridge, displayWidth }: BubbleCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const displayWidthRef = useRef(displayWidth);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const game = createBubbleGame(host, bridge, getRenderScale(displayWidthRef.current, window.devicePixelRatio || 1));
    return () => game.destroy(true);
  }, [bridge]);

  return <div ref={hostRef} className={styles.canvasHost} />;
}

interface BubbleShooterScreenProps {
  readonly onExit: () => void;
}

/**
 * One Bubble Shooter run: the Phaser board plus the React HUD and overlays.
 * React owns the run (which level, score carried in); the scene plays one level at a time.
 */
export default function BubbleShooterScreen({ onExit }: BubbleShooterScreenProps) {
  const [bridge] = useState(() => new BubbleBridge());
  const [hud, setHud] = useState<BubbleSnapshot>(INITIAL_SNAPSHOT);
  /** Where the current level began; restart and retry return here. */
  const [levelStart, setLevelStart] = useState<LevelStart>(FIRST_LEVEL);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [screenRef, available] = useElementSize<HTMLDivElement>();
  const measured = available.width > 0 && available.height > 0;
  const fieldWidth = Math.floor(Math.min(available.width, available.height * ASPECT));
  const fieldHeight = Math.floor(fieldWidth / ASPECT);

  const loadLevel = (start: LevelStart) => {
    setOutcome(null);
    setLevelStart(start);
    bridge.commands.emit('load-level', start);
  };
  const retry = () => loadLevel(levelStart);

  const handleState = useEffectEvent((next: BubbleSnapshot) => setHud(next));
  const handleClear = useEffectEvent((result: LevelClearResult) => setOutcome({ kind: 'clear', result }));
  const handleGameOver = useEffectEvent((result: GameOverResult) => setOutcome({ kind: 'over', result }));

  useEffect(() => {
    const unsubscribers = [
      bridge.events.on('state', handleState),
      bridge.events.on('level-clear', handleClear),
      bridge.events.on('game-over', handleGameOver),
    ];
    return () => {
      for (const unsubscribe of unsubscribers) unsubscribe();
    };
  }, [bridge]);

  const lowShots = hud.shotsLeft <= LOW_SHOTS;

  return (
    <div ref={screenRef} className={styles.screen}>
      {measured && (
        <div className={styles.playfield} style={{ width: fieldWidth, height: fieldHeight }}>
          <BubbleCanvas bridge={bridge} displayWidth={fieldWidth} />
          <div className={styles.hud}>
            <IconButton aria-label="Back to games" onClick={onExit} className={styles.hudButton}>
              <BackIcon />
            </IconButton>
            <div className={styles.pills}>
              <span className={styles.pill}>Level {hud.level}</span>
              <span className={styles.pill} aria-label={`Score ${hud.score}`}>
                {hud.score.toLocaleString()}
              </span>
              <span
                className={`${styles.pill} ${lowShots ? styles.pillLow : ''}`}
                aria-label={`${hud.shotsLeft} shots left`}
              >
                Shots {hud.shotsLeft}
              </span>
            </div>
            <IconButton aria-label="Restart level" onClick={retry} className={styles.hudButton}>
              <RestartIcon />
            </IconButton>
          </div>
        </div>
      )}

      {outcome?.kind === 'clear' && (
        <LevelClearOverlay
          result={outcome.result}
          onNext={() => loadLevel({ level: outcome.result.level + 1, score: outcome.result.score })}
          onExit={onExit}
        />
      )}
      {outcome?.kind === 'over' && <BubbleGameOverOverlay result={outcome.result} onRetry={retry} onExit={onExit} />}
    </div>
  );
}
