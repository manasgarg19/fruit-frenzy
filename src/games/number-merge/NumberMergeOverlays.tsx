import { GameButton } from '../../components/GameButton';
import { Overlay } from '../../components/game/Overlay';
import { HomeIcon, PlayIcon, RestartIcon } from '../../components/icons';
import { cssVars } from '../../utils/cssVars';
import { RULES, tileColors } from './config';
import styles from './NumberMergeScreen.module.css';

/** A small static tile for illustrations. */
function MiniTile({ value }: { readonly value: number }) {
  const colors = tileColors(value);
  return (
    <span className={styles.miniTile} style={cssVars({ '--tile-bg': colors.background, '--tile-fg': colors.text })}>
      {value}
    </span>
  );
}

interface WelcomeOverlayProps {
  readonly onStart: () => void;
}

/** First-visit instructions; also opened from the "How to play" button. */
export function WelcomeOverlay({ onStart }: WelcomeOverlayProps) {
  return (
    <Overlay labelledBy="nm-welcome">
      <h2 id="nm-welcome" className={styles.overlayTitle}>
        How to play
      </h2>
      <ol className={styles.steps}>
        <li>
          <span className={styles.stepArt} aria-hidden="true">
            <span className={styles.keys}>← ↑ → ↓</span>
          </span>
          <span>
            <strong>Swipe</strong> or use the <strong>arrow keys</strong> (or W A S D) to slide every tile.
          </span>
        </li>
        <li>
          <span className={styles.stepArt} aria-hidden="true">
            <MiniTile value={2} />+<MiniTile value={2} />=<MiniTile value={4} />
          </span>
          <span>
            Two <strong>equal numbers</strong> that touch merge into one. Each merge adds to your score.
          </span>
        </li>
        <li>
          <span className={styles.stepArt} aria-hidden="true">
            <MiniTile value={RULES.winValue} />
          </span>
          <span>
            Reach <strong>{RULES.winValue}</strong> to win, then keep going for a high score. The game ends when no tile can move.
          </span>
        </li>
      </ol>
      <div className={styles.buttons}>
        <GameButton variant="play" icon={<PlayIcon />} onClick={onStart}>
          Start playing
        </GameButton>
      </div>
    </Overlay>
  );
}

interface WinOverlayProps {
  readonly score: number;
  readonly onContinue: () => void;
  readonly onNewGame: () => void;
}

export function WinOverlay({ score, onContinue, onNewGame }: WinOverlayProps) {
  return (
    <Overlay labelledBy="nm-win">
      <MiniTile value={RULES.winValue} />
      <h2 id="nm-win" className={styles.overlayTitle}>
        You made {RULES.winValue}!
      </h2>
      <p className={styles.overlayScore}>
        Score <strong>{score.toLocaleString()}</strong>
      </p>
      <div className={styles.buttons}>
        <GameButton variant="play" icon={<PlayIcon />} onClick={onContinue}>
          Keep going
        </GameButton>
        <GameButton variant="secondary" icon={<RestartIcon />} onClick={onNewGame}>
          New game
        </GameButton>
      </div>
    </Overlay>
  );
}

interface GameOverOverlayProps {
  readonly score: number;
  readonly isNewBest: boolean;
  readonly onNewGame: () => void;
  readonly onExit: () => void;
}

export function GameOverOverlay({ score, isNewBest, onNewGame, onExit }: GameOverOverlayProps) {
  return (
    <Overlay labelledBy="nm-over">
      <h2 id="nm-over" className={styles.overlayTitle}>
        No moves left
      </h2>
      <p className={styles.overlayScore}>
        Score <strong>{score.toLocaleString()}</strong>
      </p>
      {isNewBest && <p className={styles.newBest}>New best score!</p>}
      <div className={styles.buttons}>
        <GameButton variant="play" icon={<RestartIcon />} onClick={onNewGame}>
          New game
        </GameButton>
        <GameButton variant="secondary" icon={<HomeIcon />} onClick={onExit}>
          Back to games
        </GameButton>
      </div>
    </Overlay>
  );
}
