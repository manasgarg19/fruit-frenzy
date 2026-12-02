/**
 * Owns the single AudioContext and everything that plays through it.
 *
 * - Nothing is created or played until the player's first tap or key press
 *   (browser autoplay rules, and politeness).
 * - Sound effects and music have separate buses so each can be toggled.
 * - Audio is suspended while the app is in the background, saving battery.
 */
import type { FruitKind } from '../game/types';
import { startMusic, type MusicHandle } from './music';
import { playCatch, SOUNDS, type SoundName } from './sounds';
import { createNoiseBuffer, type SynthContext } from './synth';

const LEVELS = {
  master: 0.8,
  sfx: 0.9,
  music: 0.32,
  /** Music level under pause menus and jingles. */
  musicDucked: 0.1,
  /** Smoothing time constant for volume changes, seconds. */
  fade: 0.08,
} as const;

type DuckReason = 'paused' | 'jingle';

const UNLOCK_EVENTS = ['pointerup', 'touchend', 'keydown'] as const;

class AudioEngine {
  private ctx: AudioContext | null = null;
  private sfx: SynthContext | null = null;
  private music: SynthContext | null = null;
  private musicBus: GainNode | null = null;
  private musicHandle: MusicHandle | null = null;
  private sfxEnabled = true;
  /** Off until a game turns it on: the game list and games without music stay quiet. */
  private musicEnabled = false;
  private readonly duckReasons = new Set<DuckReason>();
  private jingleTimer: number | undefined;
  private installed = false;

  /** Call once at startup. Waits for the first user gesture before creating audio. */
  install(): void {
    if (this.installed || typeof window === 'undefined') return;
    this.installed = true;
    for (const type of UNLOCK_EVENTS) window.addEventListener(type, this.unlock, { capture: true });
    document.addEventListener('visibilitychange', this.onVisibilityChange);
  }

  configure(options: { readonly soundEffects: boolean; readonly music: boolean }): void {
    this.sfxEnabled = options.soundEffects;
    this.musicEnabled = options.music;
    this.syncMusic();
  }

  play(name: SoundName): void {
    const synth = this.readySfx();
    if (!synth) return;
    const duration = SOUNDS[name](synth, synth.ctx.currentTime);
    if (name === 'gameOver' || name === 'newBest') this.duckFor(duration);
  }

  playCatch(kind: FruitKind): void {
    const synth = this.readySfx();
    if (synth) playCatch(synth, synth.ctx.currentTime, kind);
  }

  /** Lowers the music while a pause menu is open. */
  setPaused(paused: boolean): void {
    if (paused) this.duckReasons.add('paused');
    else this.duckReasons.delete('paused');
    this.applyMusicLevel();
  }

  // ------------------------------------------------------------ internals

  private readonly unlock = (): void => {
    if (!this.ctx) this.createContext();
    const ctx = this.ctx;
    if (!ctx) return;
    void ctx.resume().then(() => {
      if (ctx.state !== 'running') return;
      for (const type of UNLOCK_EVENTS) window.removeEventListener(type, this.unlock, { capture: true });
      this.syncMusic();
    });
  };

  private createContext(): void {
    if (typeof AudioContext === 'undefined') return;
    try {
      const ctx = new AudioContext({ latencyHint: 'interactive' });
      const master = ctx.createGain();
      master.gain.value = LEVELS.master;
      master.connect(ctx.destination);

      const sfxBus = ctx.createGain();
      sfxBus.gain.value = LEVELS.sfx;
      sfxBus.connect(master);

      const musicBus = ctx.createGain();
      musicBus.gain.value = 0;
      musicBus.connect(master);

      const noise = createNoiseBuffer(ctx);
      this.ctx = ctx;
      this.sfx = { ctx, out: sfxBus, noise };
      this.music = { ctx, out: musicBus, noise };
      this.musicBus = musicBus;
    } catch {
      // Audio unavailable on this device; the game stays fully playable in silence.
      this.ctx = null;
    }
  }

  private readySfx(): SynthContext | null {
    if (!this.sfxEnabled || !this.sfx || this.sfx.ctx.state !== 'running') return null;
    return this.sfx;
  }

  private syncMusic(): void {
    const { music, ctx } = this;
    if (!music || !ctx || ctx.state !== 'running') return;
    if (this.musicEnabled && !this.musicHandle) {
      this.musicHandle = startMusic(music);
    } else if (!this.musicEnabled && this.musicHandle) {
      this.musicHandle.stop();
      this.musicHandle = null;
    }
    this.applyMusicLevel();
  }

  private applyMusicLevel(): void {
    const { musicBus, ctx } = this;
    if (!musicBus || !ctx) return;
    let target = 0;
    if (this.musicEnabled) target = this.duckReasons.size > 0 ? LEVELS.musicDucked : LEVELS.music;
    musicBus.gain.setTargetAtTime(target, ctx.currentTime, LEVELS.fade);
  }

  private duckFor(seconds: number): void {
    this.duckReasons.add('jingle');
    this.applyMusicLevel();
    window.clearTimeout(this.jingleTimer);
    this.jingleTimer = window.setTimeout(() => {
      this.duckReasons.delete('jingle');
      this.applyMusicLevel();
    }, seconds * 1000);
  }

  private readonly onVisibilityChange = (): void => {
    const ctx = this.ctx;
    if (!ctx) return;
    if (document.hidden) void ctx.suspend();
    else void ctx.resume();
  };
}

/** The game's single audio engine. */
export const audio = new AudioEngine();
