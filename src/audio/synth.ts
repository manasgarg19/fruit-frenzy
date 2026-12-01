/**
 * Tiny Web Audio synthesiser. Every sound in the game is generated from these
 * building blocks at runtime, so there are no audio files to license or download.
 */

export interface SynthContext {
  readonly ctx: AudioContext;
  /** Bus the sound connects to (sfx or music). */
  readonly out: AudioNode;
  /** Shared white-noise buffer for percussion and explosions. */
  readonly noise: AudioBuffer;
}

/** Smallest gain we ramp to; exponential ramps cannot reach exactly 0. */
const SILENCE = 0.0001;

export interface ToneOptions {
  readonly freq: number;
  readonly start: number;
  readonly duration: number;
  readonly type?: OscillatorType;
  readonly gain?: number;
  readonly attack?: number;
  /** Glide the pitch to this frequency over the note. */
  readonly slideTo?: number;
}

export function playTone(synth: SynthContext, options: ToneOptions): void {
  const { ctx, out } = synth;
  const { freq, start, duration, type = 'sine', gain = 0.3, attack = 0.005, slideTo } = options;

  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo !== undefined) osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration);

  amp.gain.setValueAtTime(SILENCE, start);
  amp.gain.exponentialRampToValueAtTime(gain, start + attack);
  amp.gain.exponentialRampToValueAtTime(SILENCE, start + duration);

  osc.connect(amp).connect(out);
  osc.start(start);
  osc.stop(start + duration + 0.05);
}

export interface NoiseOptions {
  readonly start: number;
  readonly duration: number;
  readonly gain?: number;
  readonly filter?: BiquadFilterType;
  readonly filterFreq?: number;
  /** Sweep the filter to this frequency over the sound. */
  readonly filterSlideTo?: number;
}

export function playNoise(synth: SynthContext, options: NoiseOptions): void {
  const { ctx, out, noise } = synth;
  const { start, duration, gain = 0.3, filter = 'lowpass', filterFreq = 2000, filterSlideTo } = options;

  const source = ctx.createBufferSource();
  source.buffer = noise;
  const biquad = ctx.createBiquadFilter();
  biquad.type = filter;
  biquad.frequency.setValueAtTime(filterFreq, start);
  if (filterSlideTo !== undefined) biquad.frequency.exponentialRampToValueAtTime(filterSlideTo, start + duration);

  const amp = ctx.createGain();
  amp.gain.setValueAtTime(gain, start);
  amp.gain.exponentialRampToValueAtTime(SILENCE, start + duration);

  source.connect(biquad).connect(amp).connect(out);
  source.start(start);
  source.stop(start + duration + 0.05);
}

export function createNoiseBuffer(ctx: AudioContext, seconds = 1): AudioBuffer {
  const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

/** MIDI note number to frequency (A4 = 69 = 440 Hz). */
export function midiToFreq(note: number): number {
  return 440 * 2 ** ((note - 69) / 12);
}
