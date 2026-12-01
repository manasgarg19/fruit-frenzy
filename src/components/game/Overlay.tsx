import type { ReactNode } from 'react';
import styles from './Overlay.module.css';

interface OverlayProps {
  readonly labelledBy: string;
  readonly children: ReactNode;
}

/** Dimmed full-screen layer with a centred card, used by Pause and Game Over. */
export function Overlay({ labelledBy, children }: OverlayProps) {
  return (
    <div className={styles.backdrop}>
      <div className={styles.card} role="dialog" aria-modal="true" aria-labelledby={labelledBy}>
        {children}
      </div>
    </div>
  );
}
