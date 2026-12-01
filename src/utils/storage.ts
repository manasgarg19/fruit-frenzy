/**
 * Typed, fault-tolerant wrapper around localStorage.
 *
 * localStorage can throw (private browsing, quota, disabled storage) and can
 * hold stale or hand-edited values. Every read validates its value and falls
 * back to a default, so a bad entry can never crash the game.
 */

const STORAGE_PREFIX = 'fruit-frenzy:';

export interface Settings {
  readonly soundEffects: boolean;
  readonly music: boolean;
  readonly vibration: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  soundEffects: true,
  music: true,
  vibration: true,
};

const KEYS = {
  bestScore: `${STORAGE_PREFIX}best-score`,
  settings: `${STORAGE_PREFIX}settings`,
} as const;

function readRaw(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeRaw(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage is unavailable; the game still works, it just won't persist.
  }
}

function removeRaw(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // See writeRaw.
  }
}

export function loadBestScore(): number {
  const parsed = Number(readRaw(KEYS.bestScore));
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : 0;
}

export function saveBestScore(score: number): void {
  writeRaw(KEYS.bestScore, String(Math.max(0, Math.floor(score))));
}

export function resetBestScore(): void {
  removeRaw(KEYS.bestScore);
}

function pickBoolean(source: Record<string, unknown>, key: keyof Settings): boolean {
  const value = source[key];
  return typeof value === 'boolean' ? value : DEFAULT_SETTINGS[key];
}

export function loadSettings(): Settings {
  const raw = readRaw(KEYS.settings);
  if (raw === null) return DEFAULT_SETTINGS;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return DEFAULT_SETTINGS;
    const source = parsed as Record<string, unknown>;
    return {
      soundEffects: pickBoolean(source, 'soundEffects'),
      music: pickBoolean(source, 'music'),
      vibration: pickBoolean(source, 'vibration'),
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: Settings): void {
  writeRaw(KEYS.settings, JSON.stringify(settings));
}
