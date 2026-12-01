import { IconButton } from '../GameButton';
import { ClockIcon, HeartIcon, PauseIcon, StarIcon } from '../icons';
import styles from './GameHud.module.css';

interface GameHudProps {
  readonly score: number;
  readonly lives: number;
  readonly maxLives: number;
  readonly secondsLeft: number;
  readonly onPause: () => void;
}

/** Seconds left at which the timer turns red and pulses. */
const HURRY_SECONDS = 10;

export function GameHud({ score, lives, maxLives, secondsLeft, onPause }: GameHudProps) {
  const hurry = secondsLeft <= HURRY_SECONDS;
  return (
    <div className={styles.hud}>
      <div className={styles.left}>
        <IconButton aria-label="Pause" onClick={onPause} className={styles.pause}>
          <PauseIcon />
        </IconButton>
        {/* Hearts only mean something when there is more than one life */}
        {maxLives > 1 && (
          <div className={styles.hearts} role="img" aria-label={`${lives} of ${maxLives} lives left`}>
            {Array.from({ length: maxLives }, (_, i) => (
              <span key={i} className={i < lives ? styles.heart : `${styles.heart} ${styles.lost}`}>
                <HeartIcon empty={i >= lives} />
              </span>
            ))}
          </div>
        )}
      </div>

      <div className={`${styles.pill} ${styles.timer} ${hurry ? styles.hurry : ''}`} aria-label={`${secondsLeft} seconds left`}>
        <ClockIcon className={styles.pillIcon} />
        <span>{secondsLeft}</span>
      </div>

      <div className={`${styles.pill} ${styles.score}`} aria-label={`Score ${score}`} aria-live="polite">
        <StarIcon className={styles.pillIcon} />
        {/* Re-keying replays the bump animation on every score change */}
        <span key={score} className={styles.scoreValue}>
          {score}
        </span>
      </div>
    </div>
  );
}
