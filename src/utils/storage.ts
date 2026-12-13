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

/** A stored score, or 0 if missing or invalid. */
function readScore(key: string): number {
  const parsed = Number(readRaw(key));
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : 0;
}

function writeScore(key: string, score: number): void {
  writeRaw(key, String(Math.max(0, Math.floor(score))));
}

/** Fruit Catcher's best score (kept on its original key so existing records survive). */
export function loadBestScore(): number {
  return readScore(KEYS.bestScore);
}

export function saveBestScore(score: number): void {
  writeScore(KEYS.bestScore, score);
}

// ---------------------------------------------------------------- per-game values

/** Other games keep their values apart: `fruit-frenzy:<game slug>:<name>`. */
function gameKey(game: string, name: string): string {
  return `${STORAGE_PREFIX}${game}:${name}`;
}

export function loadGameBestScore(game: string): number {
  return readScore(gameKey(game, 'best-score'));
}

export function saveGameBestScore(game: string, score: number): void {
  writeScore(gameKey(game, 'best-score'), score);
}

/** A per-game yes/no preference, e.g. whether the instructions have been seen. */
export function loadGameFlag(game: string, name: string): boolean {
  return readRaw(gameKey(game, name)) === 'true';
}

export function saveGameFlag(game: string, name: string, value: boolean): void {
  writeRaw(gameKey(game, name), String(value));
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
