import type { ReactNode } from 'react';
import { useBackNavigation } from '../hooks/useBackNavigation';
import { GameButton } from './GameButton';
import styles from './ConfirmDialog.module.css';

interface ConfirmDialogProps {
  readonly title: string;
  readonly message: ReactNode;
  readonly confirmLabel: string;
  readonly cancelLabel: string;
  readonly onConfirm: () => void;
  readonly onCancel: () => void;
}

/** Modal yes/no prompt. Escape or the back button cancels it. */
export function ConfirmDialog({ title, message, confirmLabel, cancelLabel, onConfirm, onCancel }: ConfirmDialogProps) {
  useBackNavigation(onCancel);
  return (
    <div className={styles.backdrop} onClick={onCancel}>
      <div
        className={styles.card}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="confirm-title" className={styles.title}>
          {title}
        </h2>
        <p className={styles.message}>{message}</p>
        <div className={styles.actions}>
          <GameButton variant="neutral" size="sm" onClick={onCancel} autoFocus>
            {cancelLabel}
          </GameButton>
          <GameButton variant="danger" size="sm" onClick={onConfirm}>
            {confirmLabel}
          </GameButton>
        </div>
      </div>
    </div>
  );
}
