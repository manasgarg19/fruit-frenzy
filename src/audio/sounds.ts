/**
 * Sound effect recipes. Each one schedules its notes and returns its length
 * in seconds (used to briefly lower the music under longer jingles).
 */
import type { FruitKind } from '../game/types';
import { playNoise, playTone, type SynthContext } from './synth';

export type SoundName = 'click' | 'countdown' | 'go' | 'bomb' | 'tick' | 'gameOver' | 'newBest';

type Recipe = (synth: SynthContext, t: number) => number;

/** Bigger fruit, higher and happier note. */
const CATCH_PITCH: Readonly<Record<FruitKind, number>> = {
  apple: 784, // G5
  orange: 880, // A5
  banana: 988, // B5
  watermelon: 1175, // D6
};

export function playCatch(synth: SynthContext, t: number, kind: FruitKind): number {
  const f = CATCH_PITCH[kind];
  playTone(synth, { freq: f, start: t, duration: 0.12, type: 'triangle', gain: 0.28 });
  playTone(synth, { freq: f * 1.5, start: t + 0.06, duration: 0.18, type: 'triangle', gain: 0.24 });
  playTone(synth, { freq: f * 3, start: t + 0.06, duration: 0.12, gain: 0.05 });
  return 0.25;
}

export const SOUNDS: Readonly<Record<SoundName, Recipe>> = {
  // Soft bubbly pop for buttons
  click: (s, t) => {
    playTone(s, { freq: 520, slideTo: 820, start: t, duration: 0.07, gain: 0.22, attack: 0.002 });
    return 0.08;
  },
  countdown: (s, t) => {
    playTone(s, { freq: 660, start: t, duration: 0.16, type: 'triangle', gain: 0.3 });
    playTone(s, { freq: 1320, start: t, duration: 0.08, gain: 0.07 });
    return 0.16;
  },
  go: (s, t) => {
    playTone(s, { freq: 880, start: t, duration: 0.1, type: 'triangle', gain: 0.28 });
    playTone(s, { freq: 1175, start: t + 0.08, duration: 0.38, type: 'triangle', gain: 0.26 });
    playTone(s, { freq: 1760, start: t + 0.08, duration: 0.3, gain: 0.08 });
    return 0.46;
  },
  // Cartoon "poof" rather than a scary explosion
  bomb: (s, t) => {
    playNoise(s, { start: t, duration: 0.45, gain: 0.5, filterFreq: 1800, filterSlideTo: 180 });
    playTone(s, { freq: 150, slideTo: 45, start: t, duration: 0.4, gain: 0.6 });
    playTone(s, { freq: 95, slideTo: 40, start: t, duration: 0.16, type: 'square', gain: 0.08 });
    return 0.45;
  },
  tick: (s, t) => {
    playTone(s, { freq: 1600, start: t, duration: 0.04, gain: 0.09, attack: 0.002 });
    return 0.05;
  },
  // Gentle "wah-wah" — sympathetic, never harsh
  gameOver: (s, t) => {
    [784, 659].forEach((freq, i) => {
      playTone(s, { freq, start: t + i * 0.2, duration: 0.24, type: 'triangle', gain: 0.26 });
    });
    playTone(s, { freq: 523, slideTo: 466, start: t + 0.4, duration: 0.6, type: 'triangle', gain: 0.26, attack: 0.02 });
    return 1.1;
  },
  // Rising fanfare and a bright final chord
  newBest: (s, t) => {
    [523, 659, 784, 1047].forEach((freq, i) => {
      playTone(s, { freq, start: t + i * 0.1, duration: 0.16, type: 'triangle', gain: 0.26 });
    });
    [1047, 1319, 1568].forEach((freq) => {
      playTone(s, { freq, start: t + 0.45, duration: 0.7, type: 'triangle', gain: 0.14, attack: 0.02 });
    });
    return 1.25;
  },
};
