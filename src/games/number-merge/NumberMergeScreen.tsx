import { useEffect, useReducer, useState } from 'react';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { GameButton, IconButton } from '../../components/GameButton';
import { BackIcon, QuestionIcon, RestartIcon } from '../../components/icons';
import type { GameScreenProps } from '../../platform/games';
import { loadGameBestScore, loadGameFlag, saveGameBestScore, saveGameFlag } from '../../utils/storage';
import { Board } from './Board';
import { GAME_ID, RULES, START_TILES } from './config';
import { newGame, reduceGame, type GameAction, type GameState } from './logic/game';
import { rollSpawn } from './logic/spawn';
import { GameOverOverlay, WelcomeOverlay, WinOverlay } from './NumberMergeOverlays';
import { useMoveInput } from './useMoveInput';
import styles from './NumberMergeScreen.module.css';

const INTRO_FLAG = 'seen-intro';

interface ScreenState {
  readonly game: GameState;
  readonly best: number;
  /** Best score when this game began, to tell a new record apart from an old one. */
  readonly bestAtStart: number;
  /** Points from the last move, shown floating up from the score. */
  readonly lastGain: number;
}

/** The game rules plus best-score tracking, as one pure reducer. */
function screenReducer(state: ScreenState, action: GameAction): ScreenState {
  const game = reduceGame(state.game, action, RULES);
  if (game === state.game) return state;
  const bestAtStart = action.type === 'new-game' ? state.best : state.bestAtStart;
  const lastGain = action.type === 'move' ? game.score - state.game.score : 0;
  return { game, best: Math.max(state.best, game.score), bestAtStart, lastGain };
}

/** Rolls the dice for a new game's starting tiles (done here, outside the pure reducer). */
function rollStartTiles() {
  return Array.from({ length: START_TILES }, () => rollSpawn());
}

function initialState(): ScreenState {
  const best = loadGameBestScore(GAME_ID);
  return { game: newGame(rollStartTiles(), RULES), best, bestAtStart: best, lastGain: 0 };
}

/** Number Merge: header with scores and controls, the board, and the game's overlays. */
export default function NumberMergeScreen({ onExit }: GameScreenProps) {
  const [{ game, best, bestAtStart, lastGain }, dispatch] = useReducer(screenReducer, undefined, initialState);
  const [showHelp, setShowHelp] = useState(() => !loadGameFlag(GAME_ID, INTRO_FLAG));
  const [confirmingNewGame, setConfirmingNewGame] = useState(false);

  // Moves are accepted only while nothing is covering the board.
  const acceptingMoves = game.status === 'playing' && !showHelp && !confirmingNewGame;
  const swipeHandlers = useMoveInput((direction) => dispatch({ type: 'move', direction, roll: rollSpawn() }), acceptingMoves);

  // Keep the saved best score in step (localStorage is outside React).
  useEffect(() => {
    if (best > 0) saveGameBestScore(GAME_ID, best);
  }, [best]);

  const startNewGame = () => {
    setConfirmingNewGame(false);
    dispatch({ type: 'new-game', rolls: rollStartTiles() });
  };
  /** Ask first only when there is a game in progress worth keeping. */
  const requestNewGame = () => {
    if (game.status === 'playing' && game.moves > 0) setConfirmingNewGame(true);
    else startNewGame();
  };
  const closeHelp = () => {
    saveGameFlag(GAME_ID, INTRO_FLAG, true);
    setShowHelp(false);
  };

  return (
    <div className={styles.screen}>
      <header className={styles.header}>
        <div className={styles.titleRow}>
          <IconButton aria-label="Back to games" onClick={onExit} className={styles.iconButton}>
            <BackIcon />
          </IconButton>
          <div className={styles.titleBlock}>
            <h1 className={styles.title}>Number Merge</h1>
            <p className={styles.tagline}>Merge equal numbers. Reach {RULES.winValue}.</p>
          </div>
          <IconButton aria-label="How to play" onClick={() => setShowHelp(true)} className={styles.iconButton}>
            <QuestionIcon />
          </IconButton>
        </div>

        <div className={styles.statsRow}>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Score</span>
            <span className={styles.statValue} aria-live="polite">
              {game.score.toLocaleString()}
            </span>
            {/* Keyed by move so each gain animates afresh. */}
            {lastGain > 0 && (
              <span key={game.moves} className={styles.scoreGain} aria-hidden="true">
                +{lastGain}
              </span>
            )}
          </div>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Best</span>
            <span className={styles.statValue}>{best.toLocaleString()}</span>
          </div>
          <GameButton variant="primary" size="sm" icon={<RestartIcon />} onClick={requestNewGame} className={styles.newGame}>
            New game
          </GameButton>
        </div>
      </header>

      <main className={styles.playArea}>
        <Board tiles={game.tiles} consumed={game.consumed} size={RULES.size} swipeHandlers={swipeHandlers} />
        <p className={styles.hint}>Swipe or use the arrow keys to move the tiles.</p>
      </main>

      {showHelp && <WelcomeOverlay onStart={closeHelp} />}
      {!showHelp && game.status === 'won' && (
        <WinOverlay score={game.score} onContinue={() => dispatch({ type: 'continue' })} onNewGame={startNewGame} />
      )}
      {!showHelp && game.status === 'over' && (
        <GameOverOverlay score={game.score} isNewBest={game.score > bestAtStart} onNewGame={startNewGame} onExit={onExit} />
      )}
      {confirmingNewGame && (
        <ConfirmDialog
          title="Start a new game?"
          message={`Your current score of ${game.score.toLocaleString()} will be lost.`}
          confirmLabel="New game"
          cancelLabel="Keep playing"
          onConfirm={startNewGame}
          onCancel={() => setConfirmingNewGame(false)}
        />
      )}
    </div>
  );
}
