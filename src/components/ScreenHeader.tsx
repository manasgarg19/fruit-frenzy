import { BackIcon } from './icons';
import { IconButton } from './GameButton';
import styles from './ScreenHeader.module.css';

interface ScreenHeaderProps {
  readonly title: string;
  readonly onBack: () => void;
}

/** Title bar for secondary screens, with a back button. */
export function ScreenHeader({ title, onBack }: ScreenHeaderProps) {
  return (
    <header className={styles.header}>
      <IconButton aria-label="Back" onClick={onBack}>
        <BackIcon />
      </IconButton>
      <h1 className={styles.title}>{title}</h1>
      {/* Spacer keeps the title centred opposite the back button */}
      <span className={styles.spacer} />
    </header>
  );
}
