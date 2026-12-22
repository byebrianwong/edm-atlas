/**
 * Signal-processing building blocks: oscillators, filters, reverb and delay.
 *
 * Everything here is plain math on Float32Arrays, with no Web Audio. That means
 * the loops render the same in every browser, can run in a worker, and can be
 * rendered and measured from Node.
 */

export const TAU = Math.PI * 2;

const SINE_SIZE = 4096;
const SINE = Float32Array.from({ length: SINE_SIZE + 1 }, (_, i) =>
  Math.sin((TAU * i) / SINE_SIZE),
);

/** Fast sine lookup. `turns` is in whole cycles, so 1 = 360°. */
export function sin1(turns: number): number {
  const x = (turns - Math.floor(turns)) * SINE_SIZE;
  const i = x | 0;
  const a = SINE[i];
  return a + (SINE[i + 1] - a) * (x - i);
}

export const dbToGain = (db: number): number => Math.pow(10, db / 20);

/** Seeded random numbers, so a loop sounds the same every time it renders. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SEMITONES: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** "F#3" → frequency in Hz. */
export function noteToHz(note: string): number {
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(note);
  if (!m) throw new Error(`Bad note: ${note}`);
  const semi =
    SEMITONES[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + (Number(m[3]) + 1) * 12;
  return 440 * Math.pow(2, (semi - 69) / 12);
}

/** Smooths the corner of a saw or square wave so it doesn't alias harshly. */
export function polyBlep(phase: number, inc: number): number {
  if (phase < inc) {
    const t = phase / inc;
    return t + t - t * t - 1;
  }
  if (phase > 1 - inc) {
    const t = (phase - 1) / inc;
    return t * t + t + t + 1;
  }
  return 0;
}

export type Wave = "saw" | "square" | "tri" | "sine" | "pulse";

/** One oscillator sample at `phase` (0..1). `inc` is the phase step per sample. */
export function osc(wave: Wave, phase: number, inc: number): number {
  switch (wave) {
    case "saw":
      return 2 * phase - 1 - polyBlep(phase, inc);
    case "square":
    case "pulse": {
      const w = wave === "square" ? 0.5 : 0.25;
      const p2 = phase + 1 - w >= 1 ? phase - w : phase + 1 - w;
      const v = (phase < w ? 1 : -1) + polyBlep(phase, inc) - polyBlep(p2, inc);
      return wave === "square" ? v : v + 0.5;
    }
    case "tri":
      return 4 * Math.abs(phase - 0.5) - 1;
    case "sine":
      return Math.sin(TAU * phase);
  }
}

export type FilterType = "lp" | "bp" | "hp";

/** State-variable filter. Stays stable while its cutoff moves quickly. */
export class Svf {
  private ic1 = 0;
  private ic2 = 0;
  private a1 = 0;
  private a2 = 0;
  private a3 = 0;
  private k = 1;
  private readonly type: FilterType;
  private readonly sr: number;

  constructor(type: FilterType, sr: number, hz = 1000, q = 0.7) {
    this.type = type;
    this.sr = sr;
    this.set(hz, q);
  }

  set(hz: number, q: number): void {
    const f = Math.min(Math.max(hz, 16), this.sr * 0.46);
    const g = Math.tan((Math.PI * f) / this.sr);
    this.k = 1 / Math.max(q, 0.3);
    this.a1 = 1 / (1 + g * (g + this.k));
    this.a2 = g * this.a1;
    this.a3 = g * this.a2;
  }

  run(x: number): number {
    const v3 = x - this.ic2;
    const v1 = this.a1 * this.ic1 + this.a2 * v3;
    const v2 = this.ic2 + this.a2 * this.ic1 + this.a3 * v3;
    this.ic1 = 2 * v1 - this.ic1;
    this.ic2 = 2 * v2 - this.ic2;
    if (this.type === "lp") return v2;
    if (this.type === "bp") return v1 * this.k;
    return x - this.k * v1 - v2;
  }
}

/** Run a buffer through a fixed filter, in place. */
export function filterBuffer(
  buf: Float32Array,
  type: FilterType,
  hz: number,
  q: number,
  sr: number,
): void {
  const f = new Svf(type, sr, hz, q);
  for (let i = 0; i < buf.length; i++) buf[i] = f.run(buf[i]);
}

/**
 * Stereo reverb: eight delay lines feeding back into each other, each losing a
 * little treble on every pass. `seconds` is the time to fade by 60 dB.
 * Adds the wet signal into outL/outR.
 */
export function reverb(
  input: Float32Array,
  outL: Float32Array,
  outR: Float32Array,
  seconds: number,
  sr: number,
): void {
  const scale = sr / 44100;
  const size = seconds > 2 ? 1.35 : seconds > 1.2 ? 1.05 : 0.75;
  const lens = [1557, 1617, 1491, 1422, 1277, 1356, 1188, 1116].map((n) =>
    Math.floor(n * scale * size * 1.55),
  );
  const lines = lens.map((n) => new Float32Array(n));
  const pos = new Int32Array(8);
  const damp = new Float32Array(8);
  const gains = lens.map((n) => Math.pow(10, (-3 * n) / (seconds * sr)));

  // Short all-pass filters blur the input first, so you don't hear single echoes.
  const apLen = [142, 107, 379, 277].map((n) => Math.floor(n * scale));
  const ap = apLen.map((n) => new Float32Array(n));
  const apPos = new Int32Array(4);

  const pre = Math.floor(0.012 * sr);
  const hp = new Svf("hp", sr, 220, 0.7);
  const s = new Float32Array(8);

  for (let i = 0; i < input.length; i++) {
    let x = i >= pre ? hp.run(input[i - pre]) : 0;
    for (let a = 0; a < 4; a++) {
      const b = ap[a];
      const d = b[apPos[a]];
      const y = d - 0.62 * x;
      b[apPos[a]] = x + 0.62 * y;
      apPos[a] = (apPos[a] + 1) % apLen[a];
      x = y;
    }
    let sum = 0;
    for (let j = 0; j < 8; j++) {
      const v = lines[j][pos[j]];
      damp[j] += (v - damp[j]) * 0.42;
      s[j] = damp[j] * gains[j];
      sum += s[j];
    }
    sum *= 0.25; // Householder matrix: keeps the energy constant while mixing
    for (let j = 0; j < 8; j++) {
      lines[j][pos[j]] = x + s[j] - sum;
      pos[j] = (pos[j] + 1) % lens[j];
    }
    outL[i] += (s[0] - s[2] + s[4] - s[6]) * 0.42;
    outR[i] += (s[1] - s[3] + s[5] - s[7]) * 0.42;
  }
}

/** Ping-pong delay. Adds the echoes into outL/outR. */
export function pingPong(
  input: Float32Array,
  outL: Float32Array,
  outR: Float32Array,
  samples: number,
  feedback: number,
  sr: number,
): void {
  const n = Math.max(1, Math.floor(samples));
  const a = new Float32Array(n);
  const b = new Float32Array(n);
  const lpA = new Svf("lp", sr, 3600, 0.7);
  const hpA = new Svf("hp", sr, 260, 0.7);
  let p = 0;
  for (let i = 0; i < input.length; i++) {
    const da = a[p];
    const db = b[p];
    a[p] = hpA.run(lpA.run(input[i] + db * feedback));
    b[p] = da * (feedback + 0.25);
    outL[i] += da * 0.8;
    outR[i] += db * 0.8;
    p = (p + 1) % n;
  }
}

/** Thickens a stereo signal by mixing in two slowly detuned copies, in place. */
export function chorus(l: Float32Array, r: Float32Array, sr: number, mix = 0.5): void {
  const max = Math.floor(0.03 * sr);
  const bl = new Float32Array(max);
  const br = new Float32Array(max);
  let p = 0;
  const read = (b: Float32Array, d: number): number => {
    let x = p - d;
    if (x < 0) x += max;
    const i = Math.floor(x);
    const f = x - i;
    return b[i % max] * (1 - f) + b[(i + 1) % max] * f;
  };
  for (let i = 0; i < l.length; i++) {
    bl[p] = l[i];
    br[p] = r[i];
    const t = i / sr;
    const dl = (0.011 + 0.0032 * Math.sin(TAU * 0.55 * t)) * sr;
    const dr = (0.013 + 0.0034 * Math.sin(TAU * 0.47 * t + 1.7)) * sr;
    l[i] = l[i] * (1 - mix * 0.35) + read(br, dl) * mix;
    r[i] = r[i] * (1 - mix * 0.35) + read(bl, dr) * mix;
    p = (p + 1) % max;
  }
}
