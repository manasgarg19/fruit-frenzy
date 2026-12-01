import { GameButton } from '../GameButton';
import { HomeIcon, PlayIcon, RestartIcon } from '../icons';
import { Overlay } from './Overlay';
import styles from './GameOverlays.module.css';

interface PauseOverlayProps {
  readonly onResume: () => void;
  readonly onRestart: () => void;
  readonly onHome: () => void;
}

export function PauseOverlay({ onResume, onRestart, onHome }: PauseOverlayProps) {
  return (
    <Overlay labelledBy="pause-title">
      <h2 id="pause-title" className={styles.title}>
        Paused
      </h2>
      <div className={styles.buttons}>
        <GameButton variant="play" icon={<PlayIcon />} onClick={onResume} autoFocus>
          Resume
        </GameButton>
        <GameButton variant="secondary" icon={<RestartIcon />} onClick={onRestart}>
          Restart
        </GameButton>
        <GameButton variant="neutral" icon={<HomeIcon />} onClick={onHome}>
          Home
        </GameButton>
      </div>
    </Overlay>
  );
}
