import { useState, type ReactNode } from 'react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { GameButton } from '../components/GameButton';
import { ScreenHeader } from '../components/ScreenHeader';
import { Toggle } from '../components/Toggle';
import { useBackNavigation } from '../hooks/useBackNavigation';
import { isVibrationSupported } from '../utils/device';
import type { Settings } from '../utils/storage';
import styles from './SettingsScreen.module.css';

interface SettingsScreenProps {
  readonly settings: Settings;
  readonly bestScore: number;
  readonly onChange: (patch: Partial<Settings>) => void;
  readonly onResetBestScore: () => void;
  readonly onBack: () => void;
}

function SettingRow({ emoji, label, hint, children }: { readonly emoji: string; readonly label: string; readonly hint?: string; readonly children: ReactNode }) {
  return (
    <div className={styles.row}>
      <span className={styles.emoji} aria-hidden="true">
        {emoji}
      </span>
      <span className={styles.labelGroup}>
        <span className={styles.label}>{label}</span>
        {hint !== undefined && <span className={styles.hint}>{hint}</span>}
      </span>
      {children}
    </div>
  );
}

export function SettingsScreen({ settings, bestScore, onChange, onResetBestScore, onBack }: SettingsScreenProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);
  const vibrationSupported = isVibrationSupported();
  useBackNavigation(onBack);

  return (
    <div className={styles.screen}>
      <ScreenHeader title="Settings" onBack={onBack} />

      <div className={styles.card}>
        <SettingRow emoji="🔊" label="Sound effects">
          <Toggle label="Sound effects" checked={settings.soundEffects} onChange={(on) => onChange({ soundEffects: on })} />
        </SettingRow>
        <SettingRow emoji="🎵" label="Music">
          <Toggle label="Music" checked={settings.music} onChange={(on) => onChange({ music: on })} />
        </SettingRow>
        <SettingRow emoji="📳" label="Vibration" {...(vibrationSupported ? {} : { hint: 'Not available on this device' })}>
          <Toggle
            label="Vibration"
            checked={vibrationSupported && settings.vibration}
            disabled={!vibrationSupported}
            onChange={(on) => onChange({ vibration: on })}
          />
        </SettingRow>
      </div>

      <div className={`${styles.card} ${styles.resetCard}`}>
        <p className={styles.bestText}>
          Best score: <strong>{bestScore.toLocaleString()}</strong>
        </p>
        <GameButton variant="danger" size="sm" disabled={bestScore === 0} onClick={() => setConfirmingReset(true)}>
          Reset best score
        </GameButton>
      </div>

      {confirmingReset && (
        <ConfirmDialog
          title="Reset best score?"
          message="Your best score will go back to 0. This can't be undone."
          confirmLabel="Yes, reset"
          cancelLabel="Keep it"
          onCancel={() => setConfirmingReset(false)}
          onConfirm={() => {
            onResetBestScore();
            setConfirmingReset(false);
          }}
        />
      )}
    </div>
  );
}
