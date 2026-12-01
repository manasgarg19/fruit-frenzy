import { audio } from '../audio/AudioEngine';
import styles from './Toggle.module.css';

interface ToggleProps {
  readonly checked: boolean;
  readonly onChange: (checked: boolean) => void;
  readonly label: string;
  readonly disabled?: boolean;
}

/** Accessible on/off switch (role="switch"). */
export function Toggle({ checked, onChange, label, disabled = false }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      className={`${styles.toggle} ${checked ? styles.on : ''}`}
      onClick={() => {
        audio.play('click');
        onChange(!checked);
      }}
    >
      <span className={styles.knob} />
    </button>
  );
}
