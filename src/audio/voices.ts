/**
 * Turns one note plus a Patch (see sounds.ts) into audio, added into a stereo
 * buffer. The signal path is: oscillators → distortion → filter or vowel shaping
 * → distortion → volume envelope.
 */

import { Svf, TAU, dbToGain, polyBlep, rng, sin1 } from "./dsp";
import { VOWELS, type Layer, type Patch } from "./sounds";

export type NoteEvent = {
  start: number; // samples
  length: number; // samples the note is held
  hz: number;
  /** Pitch to slide from, when the note was written with "~". */
  from: number | null;
  accent: boolean;
  /** Wobbles per second, from the pattern's "@" value. */
  lfoHz: number;
};

const CONTROL = 16; // recalculate the filter every 16 samples

/** Add one oscillator layer into `out`. `pitch` is a per-sample pitch multiplier. */
function addLayer(
  out: Float32Array,
  layer: Layer,
  hz: number,
  level: number,
  startPhase: number,
  pitch: Float32Array | null,
  sr: number,
): void {
  const n = out.length;
  const base = hz / sr;
  let p = startPhase;
  const decayMul = layer.decay ? Math.exp(-1 / (layer.decay * sr)) : 1;
  let amp = level;

  if (layer.wave === "sine") {
    const fm = layer.fm;
    let mp = 0;
    let index = fm ? fm.amount * (1 - (fm.hold ?? 0)) : 0;
    const held = fm ? fm.amount * (fm.hold ?? 0) : 0;
    const idxMul = fm ? Math.exp(-1 / (fm.decay * sr)) : 1;
    for (let i = 0; i < n; i++) {
      const inc = pitch ? base * pitch[i] : base;
      p += inc;
      if (p >= 1) p -= 1;
      if (fm) {
        mp += inc * fm.ratio;
        if (mp >= 1) mp -= 1;
        out[i] += sin1(p + (sin1(mp) * (index + held)) / TAU) * amp;
        index *= idxMul;
      } else {
        out[i] += sin1(p) * amp;
      }
      amp *= decayMul;
    }
    return;
  }

  if (layer.wave === "saw") {
    if (!pitch && decayMul === 1) {
      // The common case, kept free of per-sample checks because it runs the most.
      const slope = 2 * level;
      for (let i = 0; i < n; i++) {
        p += base;
        if (p >= 1) p -= 1;
        let v = p * slope - level;
        if (p < base || p > 1 - base) v -= polyBlep(p, base) * level;
        out[i] += v;
      }
      return;
    }
    for (let i = 0; i < n; i++) {
      const inc = pitch ? base * pitch[i] : base;
      p += inc;
      if (p >= 1) p -= 1;
      out[i] += (2 * p - 1 - polyBlep(p, inc)) * amp;
      amp *= decayMul;
    }
    return;
  }

  if (layer.wave === "tri") {
    for (let i = 0; i < n; i++) {
      p += pitch ? base * pitch[i] : base;
      if (p >= 1) p -= 1;
      out[i] += (4 * Math.abs(p - 0.5) - 1) * amp;
      amp *= decayMul;
    }
    return;
  }

  const w = layer.wave === "square" ? 0.5 : 0.28;
  const offset = 1 - 2 * w; // removes the constant offset of a narrow pulse
  for (let i = 0; i < n; i++) {
    const inc = pitch ? base * pitch[i] : base;
    p += inc;
    if (p >= 1) p -= 1;
    let q = p - w;
    if (q < 0) q += 1;
    out[i] += ((p < w ? 1 : -1) + polyBlep(p, inc) - polyBlep(q, inc) + offset) * amp;
    amp *= decayMul;
  }
}

/** Per-sample pitch multiplier for slides, bends and vibrato, or null if fixed. */
function pitchCurve(patch: Patch, ev: NoteEvent, n: number, sr: number): Float32Array | null {
  const { vibrato, bend, glide } = patch;
  const sliding = ev.from !== null && glide;
  if (!vibrato && !bend && !sliding) return null;
  const out = new Float32Array(n);
  const slide = sliding ? Math.log2(ev.from! / ev.hz) : 0;
  const slideMul = sliding ? Math.exp(-1 / ((glide! / 2.4) * sr)) : 0;
  let slideOct = slide;
  // A slide replaces the bend, otherwise both would move the pitch at once.
  let bendOct = bend && !sliding ? bend.semi / 12 : 0;
  const bendMul = bend ? Math.exp(-1 / (bend.time * sr)) : 0;
  let value = 1;
  for (let i = 0; i < n; i++) {
    slideOct *= slideMul;
    bendOct *= bendMul;
    if (i % 8 !== 0) {
      out[i] = value;
      continue;
    }
    let oct = slideOct + bendOct;
    if (vibrato) {
      const t = i / sr;
      const fade = Math.min(1, Math.max(0, (t - vibrato.delay) / 0.18));
      oct += (sin1(vibrato.hz * t) * fade * vibrato.cents) / 1200;
    }
    value = Math.pow(2, oct);
    out[i] = value;
  }
  return out;
}

export type NoteContext = {
  sr: number;
  /** Position in the loop (0..1) for a given sample, used by slow sweeps. */
  loopPhase: (sample: number) => number;
  seed: number;
};

/** Render one note into its own stereo pair. Both sides are the same array if mono. */
export function renderNote(
  patch: Patch,
  ev: NoteEvent,
  gain: number,
  ctx: NoteContext,
): [Float32Array, Float32Array] {
  const { sr } = ctx;
  const [attack, decay, sustain, release] = patch.env;
  // A sound with no sustain is over long before a held note ends, so stop there.
  const held = sustain < 0.01 ? Math.min(ev.length, Math.floor(decay * 4 * sr)) : ev.length;
  const total = held + Math.floor(release * 4.6 * sr); // 4.6 time constants = -40 dB

  const rand = rng(ctx.seed);
  const pitch = pitchCurve(patch, ev, total, sr);
  const voices = patch.unison ?? 1;
  const width = patch.width ?? 0;
  const stereo = voices > 1 && width > 0;
  const l = new Float32Array(total);
  const r = stereo ? new Float32Array(total) : l;

  // ---- oscillators ----
  let layerSum = 0;
  patch.layers.forEach((layer, li) => {
    const hz = ev.hz * Math.pow(2, (layer.semi ?? 0) / 12);
    if (hz > sr * 0.42) return;
    const level = layer.level ?? 1;
    layerSum += level;
    // The first layer gets every detuned copy; the rest get two, to save time.
    const copies = li === 0 ? voices : Math.min(2, voices);
    const each = level / Math.sqrt(copies);
    for (let v = 0; v < copies; v++) {
      const spread = copies === 1 ? 0 : (v / (copies - 1)) * 2 - 1; // -1..1
      const cents = spread * ((patch.detune ?? 0) / 2);
      const vHz = hz * Math.pow(2, cents / 1200);
      // Low notes start in phase so every bass hit is equally loud.
      const phase = voices > 2 ? rand() : 0;
      if (!stereo) {
        addLayer(l, layer, vHz, each, phase, pitch, sr);
      } else {
        // Alternate copies left and right, so neither side is only flat or sharp.
        const pan = (v % 2 === 0 ? spread : -spread) * width;
        addLayer(l, layer, vHz, each * Math.min(1, 1 - pan) * 0.8, phase, pitch, sr);
        addLayer(r, layer, vHz, each * Math.min(1, 1 + pan) * 0.8, phase, pitch, sr);
      }
    }
  });
  const norm = 1 / Math.max(1, Math.sqrt(layerSum) * 1.05);

  // ---- shaping, one side at a time ----
  const accent = ev.accent ? 1.35 : 1;
  const legato = ev.from !== null;
  const f = patch.filter;
  const peakGain = gain * dbToGain(patch.gain ?? 0) * (ev.accent ? 1.2 : 1);
  const at = Math.max(1, (legato ? 0.003 : attack) * sr);
  const dMul = Math.exp(-1 / ((decay / 2.2) * sr));
  const rMul = Math.exp(-1 / (Math.max(release, 0.004) * sr));
  const drive = patch.drive ?? 0;
  const crunch = patch.crunch ?? 0;
  const breath = patch.breath ?? 0;
  const crush = patch.bits ? Math.pow(2, patch.bits - 1) : 0;

  for (const side of stereo ? [l, r] : [l]) {
    const f1 = f ? new Svf(f.type, sr) : null;
    const f2 = f?.steep ? new Svf(f.type, sr) : null;
    const hp = patch.hp ? new Svf("hp", sr, patch.hp, 0.7) : null;
    const formants = patch.vowel ? [0, 1, 2].map(() => new Svf("bp", sr)) : null;
    const noise = rng(ctx.seed + 7);
    const keyMul = f?.key ? Math.pow(ev.hz / 261.6, f.key) : 1;
    let env = 0;
    let d = 1;

    for (let i = 0; i < total; i++) {
      if (i % CONTROL === 0) {
        const t = i / sr;
        const lfo = ev.lfoHz > 0 ? 0.5 - 0.5 * Math.cos(TAU * ev.lfoHz * t) : 0;
        if (f && f1) {
          let oct = 0;
          if (f.env) oct += f.env * (legato ? 0.45 : 1) * accent * Math.exp(-t / (f.decay ?? 0.1));
          if (f.lfo) oct += f.lfo * lfo;
          if (f.sweep) oct += f.sweep * (0.5 - 0.5 * Math.cos(TAU * ctx.loopPhase(ev.start + i)));
          const hz = f.hz * keyMul * Math.pow(2, oct);
          const q = f.q * (ev.accent ? 1.2 : 1);
          f1.set(hz, f2 ? Math.max(0.7, q * 0.6) : q);
          f2?.set(hz, q);
        }
        if (formants && patch.vowel) {
          const [va, vb] = patch.vowel;
          const m = ev.lfoHz > 0 ? lfo : Math.min(1, t / 0.11);
          for (let k = 0; k < 3; k++) {
            const hz = VOWELS[va][k] * Math.pow(VOWELS[vb][k] / VOWELS[va][k], m);
            formants[k].set(hz, 5 + k * 2);
          }
        }
      }

      let x = side[i] * norm;
      if (breath) x += (noise() * 2 - 1) * breath;
      if (drive) x = Math.tanh(x * drive) / Math.sqrt(drive);
      if (formants) {
        const dry = x;
        x =
          formants[0].run(dry) * 1.5 +
          formants[1].run(dry) * 1.1 +
          formants[2].run(dry) * 0.6 +
          dry * 0.1;
      }
      if (f1) x = f1.run(x);
      if (f2) x = f2.run(x);
      if (crunch) x = Math.tanh(x * crunch) / Math.sqrt(crunch);
      if (hp) x = hp.run(x);
      if (crush) x = Math.round(x * crush) / crush;

      // volume envelope
      if (i < held) {
        if (i < at) env = i / at;
        else {
          env = sustain + (1 - sustain) * d;
          d *= dMul;
        }
      } else env *= rMul;
      let g = env;
      if (patch.tremolo && ev.lfoHz > 0) {
        const open = 0.5 + 0.5 * sin1((ev.lfoHz * i) / sr + 0.25);
        g *= 1 - patch.tremolo * (1 - open);
      }
      // Fade the last few milliseconds so cutting the tail off never clicks.
      if (total - i < 200) g *= (total - i) / 200;
      side[i] = x * g * peakGain;
    }
  }
  return [l, r];
}
