import { FruitSprite } from './FruitSprite';
import styles from './LoadingScreen.module.css';

/** Shown for the moment it takes to download the game engine on first play. */
export function LoadingScreen() {
  return (
    <div className={styles.loading} role="status">
      <FruitSprite kind="apple" className={styles.apple} />
      <p className={styles.text}>Getting ready…</p>
    </div>
  );
}
