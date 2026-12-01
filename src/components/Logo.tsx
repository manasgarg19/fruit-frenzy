import { cssVars } from '../utils/cssVars';
import styles from './Logo.module.css';

const WORDS = ['FRUIT', 'FRENZY'] as const;
/** Index of each word's first letter across the whole logo, for staggered animation. */
const WORD_OFFSETS = WORDS.map((_, w) => WORDS.slice(0, w).reduce((sum, word) => sum + word.length, 0));

/** Bouncy multi-colour game logo. Each letter wobbles slightly after the one before it. */
export function Logo() {
  return (
    <div className={styles.logo}>
      <h1 className={styles.title} aria-label="Fruit Frenzy">
        {WORDS.map((word, w) => (
          <span key={word} className={styles.word} aria-hidden="true">
            {[...word].map((letter, i) => (
              <span key={`${word}-${i}`} className={styles.letter} style={cssVars({ '--i': (WORD_OFFSETS[w] ?? 0) + i })}>
                {letter}
              </span>
            ))}
          </span>
        ))}
      </h1>
      <p className={styles.ribbon}>Catch the Fun!</p>
    </div>
  );
}
