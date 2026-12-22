/**
 * Drum sounds, synthesised from scratch as one-shot buffers. Each function
 * returns a mono hit whose loudest point is 1.0; the mixer sets its level.
 */

import { Svf, TAU, filterBuffer, noteToHz, rng } from "./dsp";
import type { DrumSound } from "./sounds";

const buf = (sr: number, seconds: number) => new Float32Array(Math.floor(sr * seconds));
const sat = (x: number, drive: number) => Math.tanh(x * drive) / Math.tanh(drive);

function normalise(b: Float32Array): Float32Array {
  let max = 1e-6;
  for (const v of b) max = Math.max(max, Math.abs(v));
  // Fade the last few milliseconds so no hit ends in a click.
  const fade = Math.min(b.length, 220);
  for (let i = 0; i < b.length; i++) {
    b[i] /= max;
    if (i > b.length - fade) b[i] *= (b.length - i) / fade;
  }
  return b;
}

type KickSpec = {
  from: number; // starting pitch, Hz
  to: number; // resting pitch, Hz
  drop: number; // how fast the pitch falls, seconds
  hold: number; // full-level time before the fade
  decay: number;
  click: number; // level of the attack click
  drive: number;
  len: number;
};

function kick(sr: number, k: KickSpec): Float32Array {
  const b = buf(sr, k.len);
  const rand = rng(11);
  const clickHp = new Svf("hp", sr, 1800, 0.7);
  let phase = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / sr;
    phase += (k.to + (k.from - k.to) * Math.exp(-t / k.drop)) / sr;
    const amp = t < k.hold ? 1 : Math.exp(-(t - k.hold) / k.decay);
    const click = clickHp.run(rand() * 2 - 1) * Math.exp(-t / 0.0022) * k.click;
    b[i] = sat(Math.sin(TAU * phase) * amp + click, k.drive);
  }
  return normalise(b);
}

/**
 * The hard dance kick: a short punch, then a tuned tone pushed through several
 * stages of distortion with filtering in between. `stages` sets how brutal.
 */
function distortedKick(sr: number, hz: number, stages: number, len: number): Float32Array {
  const b = buf(sr, len);
  const hp = new Svf("hp", sr, 60, 0.7);
  const peak = new Svf("bp", sr, 1500, 0.8);
  const top = new Svf("lp", sr, 7200, 0.7);
  let phase = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / sr;
    phase += (hz + 520 * Math.exp(-t / 0.011) + hz * 0.9 * Math.exp(-t / 0.05)) / sr;
    let x = Math.sin(TAU * phase);
    for (let s = 0; s < stages; s++) x = Math.tanh(x * 3.4 + 0.16);
    x = hp.run(x);
    x = Math.tanh(x * 1.7 + peak.run(x) * 1.3);
    const amp = Math.min(1, t / 0.0008) * (t < 0.12 ? 1 : Math.exp(-(t - 0.12) / (len * 0.28)));
    b[i] = top.run(x) * amp;
  }
  return normalise(b);
}

type SnareSpec = {
  body: number; // pitch of the drum shell, Hz
  bodyDecay: number;
  bodyLevel: number;
  noiseHz: number; // noise is high-passed here
  noiseDecay: number;
  drive: number;
  len: number;
  crush?: boolean; // sampler-style grit
};

function snare(sr: number, s: SnareSpec, seed = 21): Float32Array {
  const b = buf(sr, s.len);
  const rand = rng(seed);
  const hp = new Svf("hp", sr, s.noiseHz, 0.7);
  const tone = new Svf("bp", sr, s.noiseHz * 2.4, 0.9);
  let p1 = 0;
  let p2 = 0;
  let held = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / sr;
    const bend = 1 + 0.55 * Math.exp(-t / 0.012);
    p1 += (s.body * bend) / sr;
    p2 += (s.body * 1.74 * bend) / sr;
    const shell =
      (Math.sin(TAU * p1) + 0.55 * Math.sin(TAU * p2)) * Math.exp(-t / s.bodyDecay) * s.bodyLevel;
    const n = rand() * 2 - 1;
    const wires = (hp.run(n) * 0.75 + tone.run(n) * 0.6) * Math.exp(-t / s.noiseDecay);
    let v = sat(shell + wires, s.drive);
    if (s.crush) {
      // Hold every other sample and round to 12 bits, like an early sampler.
      if (i % 2 === 0) held = Math.round(v * 1024) / 1024;
      v = held;
    }
    b[i] = v;
  }
  return normalise(b);
}

/** Several very short noise bursts, then a tail: how a real group clap behaves. */
function clap(sr: number, hz: number, tail: number, body: number): Float32Array {
  const b = buf(sr, 0.12 + tail * 4);
  const rand = rng(31);
  const bp = new Svf("bp", sr, hz, 1.3);
  const hp = new Svf("hp", sr, 480, 0.7);
  const bursts = [0, 0.0105, 0.0215, 0.031];
  let p = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / sr;
    let env = 0;
    for (const at of bursts) if (t >= at) env = Math.max(env, Math.exp(-(t - at) / 0.0055));
    if (t > 0.031) env = Math.max(env, 0.75 * Math.exp(-(t - 0.031) / tail));
    const n = rand() * 2 - 1;
    p += 196 / sr;
    const thump = Math.sin(TAU * p) * Math.exp(-t / 0.05) * body;
    b[i] = sat((bp.run(n) * 1.6 + hp.run(n) * 0.22) * env + thump, 1.6);
  }
  return normalise(b);
}

/** Six clashing square waves: the classic drum machine recipe for metal. */
function metal(
  sr: number,
  opts: { decay: number; len: number; hz: number; noise: number; ratio?: number; attack?: number },
): Float32Array {
  const b = buf(sr, opts.len);
  const rand = rng(41);
  const freqs = [205.3, 304.4, 369.6, 522.7, 540, 800].map((f) => f * (opts.ratio ?? 1.42));
  const phases = freqs.map((_, i) => i * 0.17);
  const hp1 = new Svf("hp", sr, opts.hz, 0.8);
  const hp2 = new Svf("hp", sr, opts.hz * 0.85, 0.7);
  for (let i = 0; i < b.length; i++) {
    const t = i / sr;
    let x = 0;
    for (let j = 0; j < 6; j++) {
      phases[j] = (phases[j] + freqs[j] / sr) % 1;
      x += phases[j] < 0.5 ? 1 : -1;
    }
    x = (x / 6) * (1 - opts.noise) + (rand() * 2 - 1) * opts.noise;
    const attack = opts.attack ? Math.min(1, t / opts.attack) : 1;
    b[i] = hp2.run(hp1.run(x)) * attack * Math.exp(-t / opts.decay);
  }
  return normalise(b);
}

function shaker(sr: number): Float32Array {
  const b = buf(sr, 0.11);
  const rand = rng(51);
  const bp = new Svf("bp", sr, 6800, 0.9);
  for (let i = 0; i < b.length; i++) {
    const t = i / sr;
    const env = t < 0.014 ? Math.pow(t / 0.014, 1.6) : Math.exp(-(t - 0.014) / 0.02);
    b[i] = bp.run(rand() * 2 - 1) * env;
  }
  return normalise(b);
}

function skin(sr: number, hz: number, decay: number, slap: number, bend = 0.25): Float32Array {
  const b = buf(sr, decay * 5);
  const rand = rng(61);
  const bp = new Svf("bp", sr, hz * 5, 1.2);
  let p = 0;
  let p2 = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / sr;
    const f = hz * (1 + bend * Math.exp(-t / 0.018));
    p += f / sr;
    p2 += (f * 1.59) / sr;
    b[i] =
      (Math.sin(TAU * p) + 0.3 * Math.sin(TAU * p2) * Math.exp(-t / (decay * 0.4))) *
        Math.exp(-t / decay) +
      bp.run(rand() * 2 - 1) * Math.exp(-t / 0.006) * slap;
  }
  return normalise(b);
}

function rim(sr: number): Float32Array {
  const b = buf(sr, 0.09);
  const rand = rng(71);
  let p1 = 0;
  let p2 = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / sr;
    p1 += 530 / sr;
    p2 += 1710 / sr;
    b[i] =
      sat(
        Math.sin(TAU * p1) * Math.exp(-t / 0.011) +
          Math.sin(TAU * p2) * Math.exp(-t / 0.008) +
          (rand() * 2 - 1) * 0.5 * Math.exp(-t / 0.0015),
        1.8,
      );
  }
  filterBuffer(b, "hp", 380, 0.7, sr);
  return normalise(b);
}

/** Two detuned square waves through a band-pass, like the 808 cowbell. */
function cowbell(sr: number): Float32Array {
  const b = buf(sr, 0.4);
  let p1 = 0;
  let p2 = 0;
  const bp = new Svf("bp", sr, 850, 0.9);
  for (let i = 0; i < b.length; i++) {
    const t = i / sr;
    p1 = (p1 + 540 / sr) % 1;
    p2 = (p2 + 800 / sr) % 1;
    const x = (p1 < 0.5 ? 1 : -1) + (p2 < 0.5 ? 1 : -1);
    b[i] = bp.run(x) * (0.6 * Math.exp(-t / 0.018) + 0.4 * Math.exp(-t / 0.11));
  }
  return normalise(b);
}

/** 1980s snare: a big reverb that is shut off after a quarter of a second. */
function gatedSnare(sr: number): Float32Array {
  const b = buf(sr, 0.36);
  const dry = snare(sr, {
    body: 176, bodyDecay: 0.09, bodyLevel: 1.1, noiseHz: 1100, noiseDecay: 0.09, drive: 1.6, len: 0.3,
  });
  const rand = rng(81);
  const lp = new Svf("lp", sr, 5200, 0.7);
  const hp = new Svf("hp", sr, 320, 0.7);
  for (let i = 0; i < b.length; i++) {
    const t = i / sr;
    const gate = t < 0.24 ? 1 - t * 1.1 : Math.max(0, 1 - (t - 0.24) / 0.028) * 0.74;
    const wash = hp.run(lp.run(rand() * 2 - 1)) * gate * Math.min(1, t / 0.006);
    b[i] = (dry[i] ?? 0) + wash * 0.42;
  }
  return normalise(b);
}

/** Build a drum hit. `tune` is a note name, used only by kicks that have a pitch. */
export function makeDrum(sound: DrumSound, sr: number, tune?: string): Float32Array {
  const hz = tune ? noteToHz(tune) : 0;
  switch (sound) {
    case "kick909":
      return kick(sr, { from: 235, to: 49, drop: 0.026, hold: 0.045, decay: 0.1, click: 0.5, drive: 1.9, len: 0.44 });
    case "kickSoft":
      return kick(sr, { from: 150, to: 47, drop: 0.03, hold: 0.04, decay: 0.11, click: 0.1, drive: 1.2, len: 0.44 });
    case "kickTight":
      return kick(sr, { from: 270, to: 52, drop: 0.021, hold: 0.04, decay: 0.065, click: 0.45, drive: 2.2, len: 0.32 });
    case "kickHeavy":
      return kick(sr, { from: 330, to: 50, drop: 0.024, hold: 0.07, decay: 0.09, click: 0.65, drive: 3.6, len: 0.42 });
    case "kickTechno":
      return kick(sr, { from: 290, to: 46, drop: 0.024, hold: 0.055, decay: 0.12, click: 0.5, drive: 3, len: 0.46 });
    case "kickPsy":
      return kick(sr, { from: 620, to: 50, drop: 0.015, hold: 0.03, decay: 0.038, click: 0.6, drive: 2.2, len: 0.2 });
    case "kickBig":
      return kick(sr, { from: 420, to: hz || 43.6, drop: 0.03, hold: 0.16, decay: 0.14, click: 0.8, drive: 4.2, len: 0.47 });
    case "kickBreak": {
      const b = kick(sr, { from: 165, to: 62, drop: 0.02, hold: 0.012, decay: 0.07, click: 0.7, drive: 2.4, len: 0.28 });
      return b;
    }
    case "kickDnb":
      return kick(sr, { from: 300, to: 58, drop: 0.017, hold: 0.025, decay: 0.055, click: 0.7, drive: 2.8, len: 0.24 });
    case "kickDub":
      return kick(sr, { from: 340, to: 50, drop: 0.022, hold: 0.05, decay: 0.085, click: 0.6, drive: 2.8, len: 0.4 });
    case "kickHard":
      return distortedKick(sr, (hz || 41.2) * 1, 3, 0.37);
    case "kickGabber":
      return distortedKick(sr, (hz || 41.2) * 1.12, 5, 0.31);

    case "clap":
      return clap(sr, 1250, 0.055, 0);
    case "clapBig":
      return clap(sr, 1500, 0.085, 0.35);
    case "snap":
      return clap(sr, 2350, 0.028, 0);
    case "snareBreak":
      return snare(sr, { body: 208, bodyDecay: 0.05, bodyLevel: 0.95, noiseHz: 1500, noiseDecay: 0.075, drive: 2.4, len: 0.3, crush: true });
    case "snareDnb":
      return snare(sr, { body: 212, bodyDecay: 0.055, bodyLevel: 1.25, noiseHz: 2100, noiseDecay: 0.085, drive: 2.6, len: 0.34 });
    case "snareDub":
      return snare(sr, { body: 184, bodyDecay: 0.085, bodyLevel: 1.35, noiseHz: 1500, noiseDecay: 0.14, drive: 2.7, len: 0.55 });
    case "snareTrap":
      return snare(sr, { body: 228, bodyDecay: 0.045, bodyLevel: 0.85, noiseHz: 1900, noiseDecay: 0.1, drive: 2, len: 0.38 }, 23);
    case "snareGated":
      return gatedSnare(sr);
    case "rim":
      return rim(sr);

    case "closedHat":
      return metal(sr, { decay: 0.022, len: 0.1, hz: 7600, noise: 0.42 });
    case "openHat":
      return metal(sr, { decay: 0.095, len: 0.32, hz: 6900, noise: 0.4, attack: 0.001 });
    case "ride":
      return metal(sr, { decay: 0.2, len: 0.65, hz: 4600, noise: 0.18, ratio: 1.9 });
    case "crash":
      return metal(sr, { decay: 0.55, len: 1.9, hz: 3600, noise: 0.62, ratio: 1.63 });
    case "tambourine":
      return metal(sr, { decay: 0.045, len: 0.18, hz: 8200, noise: 0.25, ratio: 2.7, attack: 0.004 });
    case "shaker":
      return shaker(sr);
    case "metal":
      return metal(sr, { decay: 0.06, len: 0.24, hz: 1700, noise: 0.05, ratio: 2.31 });

    case "conga":
      return skin(sr, 206, 0.085, 0.5);
    case "bongo":
      return skin(sr, 372, 0.055, 0.45);
    case "tom":
      return skin(sr, 118, 0.15, 0.35, 0.7);
    case "cowbell":
      return cowbell(sr);
  }
}
