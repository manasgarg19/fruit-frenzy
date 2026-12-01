import type { GameOverReason } from '../../game/types';
import { useCountUp } from '../../hooks/useCountUp';
import { cssVars } from '../../utils/cssVars';
import { FruitSprite } from '../FruitSprite';
import { GameButton } from '../GameButton';
import { HomeIcon, RestartIcon, StarIcon, TrophyIcon } from '../icons';
import { Overlay } from './Overlay';
import styles from './GameOverlays.module.css';

interface GameOverOverlayProps {
  readonly score: number;
  readonly bestScore: number;
  readonly reason: GameOverReason;
  readonly isNewBest: boolean;
  readonly onPlayAgain: () => void;
  readonly onHome: () => void;
}

const TITLES: Readonly<Record<GameOverReason, string>> = {
  'time-up': "Time's Up!",
  'out-of-lives': 'Oops! Out of hearts',
};

const CONFETTI_COLORS = ['#ef3e4a', '#ff9a1f', '#ffd23f', '#5cbf4a', '#8e5cf7', '#3db8f5'];
const CONFETTI_PIECES = 18;

function Confetti() {
  return (
    <div className={styles.confetti} aria-hidden="true">
      {Array.from({ length: CONFETTI_PIECES }, (_, i) => (
        <span
          key={i}
          className={styles.confettiPiece}
          style={cssVars({
            '--x': `${(i / CONFETTI_PIECES) * 100}%`,
            '--delay': `${(i % 6) * 0.12}s`,
            '--color': CONFETTI_COLORS[i % CONFETTI_COLORS.length] ?? '#ffd23f',
            '--drift': `${(i % 2 === 0 ? 1 : -1) * (10 + (i % 4) * 8)}px`,
          })}
        />
      ))}
    </div>
  );
}

const COUNT_UP_MS = 900;

export function GameOverOverlay({ score, bestScore, reason, isNewBest, onPlayAgain, onHome }: GameOverOverlayProps) {
  const shownScore = useCountUp(score, COUNT_UP_MS);
  return (
    <Overlay labelledBy="game-over-title">
      {isNewBest && <Confetti />}
      <div className={styles.mascots} aria-hidden="true">
        <FruitSprite kind="orange" className={styles.mascot} />
        <FruitSprite kind={isNewBest ? 'watermelon' : 'apple'} className={styles.mascot} />
        <FruitSprite kind="banana" className={styles.mascot} />
      </div>

      <h2 id="game-over-title" className={styles.title}>
        {isNewBest ? 'New Best Score!' : TITLES[reason]}
      </h2>

      <div className={styles.scoreBlock}>
        <span className={styles.scoreLabel}>Your score</span>
        <span className={styles.finalScore}>
          <StarIcon className={styles.scoreStar} />
          <span aria-hidden="true">{shownScore.toLocaleString()}</span>
          <span className={styles.srOnly}>{score.toLocaleString()}</span>
        </span>
      </div>

      <p className={`${styles.best} ${isNewBest ? styles.bestNew : ''}`}>
        <TrophyIcon className={styles.bestTrophy} />
        Best: <strong>{bestScore.toLocaleString()}</strong>
      </p>

      <div className={styles.buttons}>
        <GameButton variant="play" icon={<RestartIcon />} onClick={onPlayAgain} autoFocus>
          Play Again
        </GameButton>
        <GameButton variant="neutral" icon={<HomeIcon />} onClick={onHome}>
          Home
        </GameButton>
      </div>
    </Overlay>
  );
}
