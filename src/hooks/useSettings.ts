import { useCallback, useState } from 'react';
import { loadSettings, saveSettings, type Settings } from '../utils/storage';

/** Player settings, loaded once from storage and saved on every change. */
export function useSettings() {
  const [settings, setSettings] = useState<Settings>(loadSettings);

  const updateSettings = useCallback(
    (patch: Partial<Settings>) => {
      const next: Settings = { ...settings, ...patch };
      setSettings(next);
      saveSettings(next);
    },
    [settings],
  );

  return { settings, updateSettings } as const;
}
