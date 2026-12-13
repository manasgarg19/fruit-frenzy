import { GameButton } from '../../components/GameButton';
import { Overlay } from '../../components/game/Overlay';
import { HomeIcon, PlayIcon, RestartIcon } from '../../components/icons';
import type { GameOverReason, GameOverResult, LevelClearResult } from './BubbleBridge';
import styles from './BubbleShooterScreen.module.css';

interface LevelClearOverlayProps {
  readonly result: LevelClearResult;
  readonly onNext: () => void;
  readonly onExit: () => void;
}

export function LevelClearOverlay({ result, onNext, onExit }: LevelClearOverlayProps) {
  return (
    <Overlay labelledBy="bubble-level-clear">
      <h2 id="bubble-level-clear" className={styles.title}>
        Level {result.level} clear!
      </h2>
      <dl className={styles.breakdown}>
        <dt>Bubbles</dt>
        <dd>{result.levelPoints.toLocaleString()}</dd>
        <dt>Shots left × {result.shotsLeft}</dt>
        <dd>+{result.bonus.toLocaleString()}</dd>
        <dt className={styles.total}>Score</dt>
        <dd className={styles.total}>{result.score.toLocaleString()}</dd>
      </dl>
      <div className={styles.buttons}>
        <GameButton variant="play" icon={<PlayIcon />} onClick={onNext}>
          Level {result.level + 1}
        </GameButton>
        <GameButton variant="secondary" icon={<HomeIcon />} onClick={onExit}>
          Back to games
        </GameButton>
      </div>
    </Overlay>
  );
}

const GAME_OVER_TEXT: Readonly<Record<GameOverReason, { readonly title: string; readonly message: string }>> = {
  'out-of-shots': { title: 'Out of shots!', message: 'So close. Plan your bank shots and try again.' },
  'board-full': { title: 'Board full!', message: 'The bubbles reached the line. Try again?' },
};

interface GameOverOverlayProps {
  readonly result: GameOverResult;
  readonly onRetry: () => void;
  readonly onExit: () => void;
}

export function BubbleGameOverOverlay({ result, onRetry, onExit }: GameOverOverlayProps) {
  const text = GAME_OVER_TEXT[result.reason];
  return (
    <Overlay labelledBy="bubble-game-over">
      <h2 id="bubble-game-over" className={styles.title}>
        {text.title}
      </h2>
      <p className={styles.message}>{text.message}</p>
      <p className={styles.finalScore}>
        Score <strong>{result.score.toLocaleString()}</strong>
      </p>
      <div className={styles.buttons}>
        <GameButton variant="play" icon={<RestartIcon />} onClick={onRetry}>
          Retry level {result.level}
        </GameButton>
        <GameButton variant="secondary" icon={<HomeIcon />} onClick={onExit}>
          Back to games
        </GameButton>
      </div>
    </Overlay>
  );
}
