import { useEffect, useEffectEvent, useState } from 'react';
import { audio } from '../audio/AudioEngine';
import { Countdown } from '../components/game/Countdown';
import { GameHud } from '../components/game/GameHud';
import { GameOverOverlay } from '../components/game/GameOverOverlay';
import { PauseOverlay } from '../components/game/PauseOverlay';
import { PhaserCanvas } from '../components/game/PhaserCanvas';
import { RotateOverlay } from '../components/game/RotateOverlay';
import { GameBridge, type GameEvents } from '../game/GameBridge';
import { GAME_WIDTH, getGameHeight, RULES } from '../game/config/gameConfig';
import type { GameResult, RoundSnapshot } from '../game/types';
import { useBackNavigation } from '../hooks/useBackNavigation';
import { useElementSize } from '../hooks/useElementSize';
import { PHONE_LANDSCAPE_QUERY, usePhoneLandscape } from '../hooks/usePhoneLandscape';
import { isVibrationSupported } from '../utils/device';
import styles from './GameScreen.module.css';

interface GameScreenProps {
  readonly bestScore: number;
  readonly vibrationEnabled: boolean;
  /** Saves the score if it is a new best. Returns true when it was. */
  readonly onRoundComplete: (score: number) => boolean;
  readonly onExit: () => void;
}

/**
 * loading → countdown → playing ⇄ paused → over
 * Resuming from pause also runs the countdown, so play never restarts abruptly.
 */
type Phase = 'loading' | 'countdown' | 'playing' | 'paused' | 'over';

const INITIAL_SNAPSHOT: RoundSnapshot = {
  score: 0,
  lives: RULES.startingLives,
  secondsLeft: RULES.durationSeconds,
};

const BOMB_VIBRATION_MS = 150;
/** Last seconds that get a ticking sound. */
const TICK_FROM_SECONDS = 5;

/**
 * Hosts one game session: the Phaser canvas plus the React HUD, countdown and
 * overlays. Phaser owns gameplay; this component mirrors its state, sends
 * commands and plays the matching sounds.
 */
export default function GameScreen({ bestScore, vibrationEnabled, onRoundComplete, onExit }: GameScreenProps) {
  const [bridge] = useState(() => new GameBridge());
  const [hud, setHud] = useState<RoundSnapshot>(INITIAL_SNAPSHOT);
  const [phase, setPhase] = useState<Phase>('loading');
  const [result, setResult] = useState<(GameResult & { readonly isNewBest: boolean }) | null>(null);
  /** Whether the current round has begun (decides `start` vs `resume` after a countdown). */
  const [roundStarted, setRoundStarted] = useState(false);
  // The play area fills the space inside the safe-area padding, at the game's aspect ratio.
  const [screenRef, available] = useElementSize<HTMLDivElement>();
  const measured = available.width > 0 && available.height > 0;
  const gameHeight = getGameHeight(available.width, available.height);
  const aspect = GAME_WIDTH / gameHeight;
  const fieldWidth = Math.floor(Math.min(available.width, available.height * aspect));
  const fieldHeight = Math.floor(fieldWidth / aspect);
  const phoneLandscape = usePhoneLandscape();

  const pause = () => {
    if (phase === 'playing') bridge.commands.emit('pause', undefined);
    if (phase === 'playing' || phase === 'countdown') {
      audio.setPaused(true);
      setPhase('paused');
    }
  };
  const resume = () => {
    audio.setPaused(false);
    setPhase('countdown');
  };
  /** A round abandoned mid-way (Home or Restart) still counts towards the best score. */
  const recordUnfinishedRound = () => {
    if (phase !== 'over' && hud.score > 0) onRoundComplete(hud.score);
  };
  const restart = () => {
    recordUnfinishedRound();
    bridge.commands.emit('restart', undefined);
    setRoundStarted(false);
    audio.setPaused(false);
    setHud(INITIAL_SNAPSHOT);
    setResult(null);
    // The restarted scene reports `ready`, which starts the countdown.
    setPhase('loading');
  };
  const leave = () => {
    recordUnfinishedRound();
    onExit();
  };
  const handleCountdownDone = () => {
    bridge.commands.emit(roundStarted ? 'resume' : 'start', undefined);
    setRoundStarted(true);
    setPhase('playing');
  };

  // Escape / phone back: pause while playing, resume while paused, leave otherwise.
  useBackNavigation(() => {
    if (phase === 'playing' || phase === 'countdown') {
      pause();
      return true;
    }
    if (phase === 'paused') {
      resume();
      return true;
    }
    leave();
    return false;
  });

  // Effect events read the latest props/state without re-subscribing.
  const handleReady = useEffectEvent(() => setPhase((current) => (current === 'loading' ? 'countdown' : current)));
  const handleState = useEffectEvent((next: RoundSnapshot) => {
    if (next.secondsLeft < hud.secondsLeft && next.secondsLeft <= TICK_FROM_SECONDS && next.secondsLeft > 0) {
      audio.play('tick');
    }
    setHud(next);
  });
  const handleCaught = useEffectEvent(({ kind }: GameEvents['caught']) => audio.playCatch(kind));
  const handleBombHit = useEffectEvent(() => {
    audio.play('bomb');
    if (vibrationEnabled && isVibrationSupported()) navigator.vibrate(BOMB_VIBRATION_MS);
  });
  const handleGameOver = useEffectEvent((gameResult: GameResult) => {
    const isNewBest = onRoundComplete(gameResult.score);
    audio.play(isNewBest ? 'newBest' : 'gameOver');
    setResult({ ...gameResult, isNewBest });
    setPhase('over');
  });
  const pauseIfActive = useEffectEvent(() => pause());

  useEffect(() => {
    const unsubscribers = [
      bridge.events.on('ready', handleReady),
      bridge.events.on('state', handleState),
      bridge.events.on('caught', handleCaught),
      bridge.events.on('bomb-hit', handleBombHit),
      bridge.events.on('game-over', handleGameOver),
    ];
    return () => {
      for (const unsubscribe of unsubscribers) unsubscribe();
    };
  }, [bridge]);

  // Pause automatically when the app goes to the background (tab switch, phone call…)
  // or the phone is turned sideways.
  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.hidden) pauseIfActive();
    };
    const landscapeQuery = window.matchMedia(PHONE_LANDSCAPE_QUERY);
    const onOrientationChange = () => {
      if (landscapeQuery.matches) pauseIfActive();
    };
    // iOS Safari ignores user-scalable=no; block its pinch-zoom gesture while playing.
    const preventGesture = (event: Event) => event.preventDefault();

    document.addEventListener('visibilitychange', onVisibilityChange);
    landscapeQuery.addEventListener('change', onOrientationChange);
    document.addEventListener('gesturestart', preventGesture);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      landscapeQuery.removeEventListener('change', onOrientationChange);
      document.removeEventListener('gesturestart', preventGesture);
      audio.setPaused(false);
    };
  }, []);

  return (
    <div ref={screenRef} className={styles.screen}>
      {measured && (
        <div className={styles.playfield} style={{ width: fieldWidth, height: fieldHeight }}>
          <PhaserCanvas bridge={bridge} height={gameHeight} displayWidth={fieldWidth} />
          <GameHud
            score={hud.score}
            lives={hud.lives}
            maxLives={RULES.startingLives}
            secondsLeft={hud.secondsLeft}
            onPause={pause}
          />
          {/* The countdown waits while the phone is sideways */}
          {phase === 'countdown' && !phoneLandscape && (
            <Countdown
              label={roundStarted ? 'Ready again?' : 'Get ready!'}
              onStep={(isGo) => audio.play(isGo ? 'go' : 'countdown')}
              onDone={handleCountdownDone}
            />
          )}
        </div>
      )}

      {phase === 'paused' && <PauseOverlay onResume={resume} onRestart={restart} onHome={leave} />}
      {phase === 'over' && result && (
        <GameOverOverlay
          score={result.score}
          bestScore={bestScore}
          reason={result.reason}
          isNewBest={result.isNewBest}
          onPlayAgain={restart}
          onHome={onExit}
        />
      )}
      {phoneLandscape && <RotateOverlay />}
    </div>
  );
}
