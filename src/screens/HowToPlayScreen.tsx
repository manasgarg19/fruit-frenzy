import type { ReactNode } from 'react';
import { FruitSprite } from '../components/FruitSprite';
import { GameButton } from '../components/GameButton';
import { ClockIcon, HandIcon, HeartIcon, PlayIcon } from '../components/icons';
import { ScreenHeader } from '../components/ScreenHeader';
import { DIFFICULTY, FRUITS, HAZARDS, RULES } from '../game/config/gameConfig';
import { useBackNavigation } from '../hooks/useBackNavigation';
import { prefersTouchInput } from '../utils/device';
import { cssVars } from '../utils/cssVars';
import styles from './HowToPlayScreen.module.css';

interface HowToPlayScreenProps {
  readonly onBack: () => void;
  readonly onPlay: () => void;
}

function Step({ index, title, children }: { readonly index: number; readonly title: string; readonly children: ReactNode }) {
  return (
    <section className={styles.card} style={cssVars({ '--i': index })}>
      <span className={styles.stepNumber}>{index + 1}</span>
      <h2 className={styles.cardTitle}>{title}</h2>
      <div className={styles.cardBody}>{children}</div>
    </section>
  );
}

const TouchControls = () => (
  <div className={styles.control}>
    <span className={styles.handDemo}>
      <HandIcon />
    </span>
    <span className={styles.controlText}>Drag your finger</span>
  </div>
);

const KeyboardControls = () => (
  <div className={styles.control}>
    <span className={styles.keys}>
      <kbd>←</kbd>
      <kbd>→</kbd>
      <span className={styles.or}>or</span>
      <kbd>A</kbd>
      <kbd>D</kbd>
    </span>
  </div>
);

export function HowToPlayScreen({ onBack, onPlay }: HowToPlayScreenProps) {
  useBackNavigation(onBack);
  // Show the controls for this device first, but always show both.
  const touchFirst = prefersTouchInput();

  return (
    <div className={styles.screen}>
      <ScreenHeader title="How to Play" onBack={onBack} />

      <div className={styles.steps}>
        <Step index={0} title="Move the basket">
          {touchFirst ? (
            <>
              <TouchControls />
              <KeyboardControls />
            </>
          ) : (
            <>
              <KeyboardControls />
              <TouchControls />
            </>
          )}
        </Step>

        <Step index={1} title="Catch yummy fruit!">
          <ul className={styles.fruitList}>
            {Object.values(FRUITS).map((fruit) => (
              <li key={fruit.kind} className={styles.fruitItem}>
                <FruitSprite kind={fruit.kind} className={styles.fruitImage} />
                <span className={styles.points}>+{fruit.points}</span>
              </li>
            ))}
          </ul>
        </Step>

        <Step index={2} title="Dodge the dangers!">
          <ul className={styles.fruitList}>
            {Object.values(HAZARDS).map((hazard) => (
              <li key={hazard.kind} className={`${styles.fruitItem} ${styles.bombRow}`}>
                <FruitSprite kind={hazard.kind} className={styles.bombImage} />
                <span className={styles.loseLife}>
                  {RULES.startingLives > hazard.lifeCost ? (
                    <>
                      −{hazard.lifeCost} <HeartIcon />
                    </>
                  ) : (
                    'Game over!'
                  )}
                </span>
              </li>
            ))}
          </ul>
        </Step>

        <Step index={3} title={`Beat the clock — it speeds up every ${DIFFICULTY.speedStepSeconds}s!`}>
          <div className={styles.clockRow}>
            <span className={styles.clockBadge}>
              <ClockIcon /> {RULES.durationSeconds}s
            </span>
            {RULES.startingLives > 1 && (
              <span className={styles.hearts} aria-label={`${RULES.startingLives} lives`}>
                {Array.from({ length: RULES.startingLives }, (_, i) => (
                  <HeartIcon key={i} />
                ))}
              </span>
            )}
          </div>
        </Step>
      </div>

      <GameButton variant="play" icon={<PlayIcon />} onClick={onPlay} className={styles.playButton}>
        Let&apos;s Play!
      </GameButton>
    </div>
  );
}
