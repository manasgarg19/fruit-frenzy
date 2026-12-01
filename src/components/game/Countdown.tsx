import { useEffect, useEffectEvent, useState } from 'react';
import styles from './Countdown.module.css';

const STEPS = ['3', '2', '1', 'Go!'] as const;
const STEP_MS = 750;
const GO_MS = 650;

interface CountdownProps {
  readonly label: string;
  /** Called as each step appears (for sounds). `isGo` is true for the final step. */
  readonly onStep: (isGo: boolean) => void;
  readonly onDone: () => void;
}

/**
 * "3, 2, 1, Go!" shown over the play area. It ignores pointer input, so
 * players can line up the basket while it counts.
 */
export function Countdown({ label, onStep, onDone }: CountdownProps) {
  const [index, setIndex] = useState(0);
  const handleStep = useEffectEvent(onStep);
  const handleDone = useEffectEvent(onDone);

  useEffect(() => {
    const isGo = index === STEPS.length - 1;
    handleStep(isGo);
    const timer = window.setTimeout(() => (isGo ? handleDone() : setIndex(index + 1)), isGo ? GO_MS : STEP_MS);
    return () => window.clearTimeout(timer);
  }, [index]);

  const step = STEPS[index] ?? 'Go!';
  return (
    <div className={styles.countdown} role="status" aria-live="assertive">
      <p className={styles.label}>{label}</p>
      {/* Re-keying replays the pop animation for each number */}
      <span key={step} className={`${styles.number} ${styles[`step${index}`] ?? ''}`}>
        {step}
      </span>
    </div>
  );
}
