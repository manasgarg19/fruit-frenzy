/**
 * Original looping background tune: 8 bars in C major (C–G–Am–F) at a relaxed
 * tempo, scheduled ahead of time on the audio clock so it never drifts.
 */
import { midiToFreq, playNoise, playTone, type SynthContext } from './synth';

const BPM = 112;
/** Duration of one eighth note, in seconds. */
const STEP = 60 / BPM / 2;
const STEPS_PER_BAR = 8;
/** How far ahead notes are scheduled, and how often the scheduler wakes. */
const LOOKAHEAD_SECONDS = 0.15;
const SCHEDULER_INTERVAL_MS = 30;

type Note = number | null;

interface Bar {
  /** MIDI note of the bass root. */
  readonly bass: number;
  /** Eight eighth-note melody slots (null = rest). */
  readonly melody: readonly Note[];
}

const _ = null;
const SONG: readonly Bar[] = [
  { bass: 48, melody: [72, _, 76, 79, 76, _, 72, 74] }, // C
  { bass: 43, melody: [74, _, 79, 83, 79, _, 74, 71] }, // G
  { bass: 45, melody: [72, _, 76, 81, 79, 76, 72, _] }, // Am
  { bass: 41, melody: [77, _, 81, 84, 81, 77, 76, 74] }, // F
  { bass: 48, melody: [79, _, 76, 72, 76, 79, 84, _] }, // C
  { bass: 43, melody: [83, _, 79, 74, 79, 83, 86, _] }, // G
  { bass: 45, melody: [84, _, 81, 76, 81, _, 79, 76] }, // Am
  { bass: 41, melody: [77, 79, 81, 77, 74, _, 71, _] }, // F → leads back to C
];
const TOTAL_STEPS = SONG.length * STEPS_PER_BAR;

export interface MusicHandle {
  stop(): void;
}

function scheduleStep(synth: SynthContext, step: number, time: number): void {
  const bar = SONG[Math.floor(step / STEPS_PER_BAR)];
  if (!bar) return;
  const slot = step % STEPS_PER_BAR;

  const note = bar.melody[slot];
  if (note !== null && note !== undefined) {
    const freq = midiToFreq(note);
    playTone(synth, { freq, start: time, duration: STEP * 1.6, type: 'triangle', gain: 0.16, attack: 0.01 });
    playTone(synth, { freq: freq * 2, start: time, duration: STEP, gain: 0.025 });
  }
  // Bass on beats 1 and 3
  if (slot === 0 || slot === 4) {
    playTone(synth, { freq: midiToFreq(bar.bass), start: time, duration: STEP * 3.4, type: 'triangle', gain: 0.24, attack: 0.01 });
  }
  // Soft shaker on the off-beats
  if (slot % 2 === 1) {
    playNoise(synth, { start: time, duration: 0.05, gain: 0.035, filter: 'highpass', filterFreq: 7000 });
  }
}

export function startMusic(synth: SynthContext): MusicHandle {
  let step = 0;
  let nextTime = synth.ctx.currentTime + 0.1;

  const tick = () => {
    const now = synth.ctx.currentTime;
    // After the context was suspended (app in background), restart cleanly instead of catching up.
    if (nextTime < now - 0.25) nextTime = now + 0.05;
    while (nextTime < now + LOOKAHEAD_SECONDS) {
      scheduleStep(synth, step, nextTime);
      nextTime += STEP;
      step = (step + 1) % TOTAL_STEPS;
    }
  };

  tick();
  const timer = window.setInterval(tick, SCHEDULER_INTERVAL_MS);
  return { stop: () => window.clearInterval(timer) };
}
