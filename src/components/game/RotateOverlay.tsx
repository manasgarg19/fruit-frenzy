import { FruitSprite } from '../FruitSprite';
import styles from './RotateOverlay.module.css';

/** Shown when a phone is held sideways during play. The game is paused underneath. */
export function RotateOverlay() {
  return (
    <div className={styles.overlay} role="alertdialog" aria-modal="true" aria-labelledby="rotate-title">
      <div className={styles.illustration} aria-hidden="true">
        <div className={styles.phone}>
          <FruitSprite kind="apple" className={styles.phoneFruit} />
        </div>
        <svg className={styles.arrow} viewBox="0 0 48 48">
          <path d="M10 26a15 15 0 0 1 26-12" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
          <path d="M37 5v10H27" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <h2 id="rotate-title" className={styles.title}>
        Turn your phone upright
      </h2>
      <p className={styles.text}>Fruit Frenzy plays best this way up!</p>
    </div>
  );
}
