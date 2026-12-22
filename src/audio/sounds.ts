/**
 * The instrument list: names of the drum sounds, and settings for every pitched
 * sound. voices.ts reads these settings and turns them into audio.
 */

import type { FilterType, Wave } from "./dsp";

export type DrumSound =
  | "kick909" | "kickSoft" | "kickTight" | "kickHeavy" | "kickTechno" | "kickPsy"
  | "kickBig" | "kickBreak" | "kickDnb" | "kickDub" | "kickHard" | "kickGabber"
  | "clap" | "clapBig" | "snap" | "rim"
  | "snareBreak" | "snareDnb" | "snareDub" | "snareTrap" | "snareGated"
  | "closedHat" | "openHat" | "ride" | "crash" | "tambourine" | "shaker" | "metal"
  | "conga" | "bongo" | "tom" | "cowbell";

export type Layer = {
  wave: Wave;
  semi?: number; // pitch offset in semitones
  level?: number;
  /** Frequency modulation: a second sine bends this one for bell and metal tones. */
  fm?: { ratio: number; amount: number; decay: number; hold?: number };
  /** Fade this layer out faster than the note (seconds). */
  decay?: number;
};

export type Patch = {
  layers: Layer[];
  /** Number of detuned copies, and how far apart they are in cents. */
  unison?: number;
  detune?: number;
  width?: number; // stereo width of the copies, 0..1
  /** Attack, decay, sustain level, release (seconds). */
  env: [number, number, number, number];
  filter?: {
    type: FilterType;
    hz: number;
    q: number;
    env?: number; // how far the note opens the filter, in octaves
    decay?: number; // how fast it closes again
    key?: number; // 1 = cutoff follows the pitch
    steep?: boolean; // run the filter twice
    lfo?: number; // wobble depth in octaves, at the note's @rate
    sweep?: number; // slow rise and fall across the whole loop, in octaves
  };
  /** Volume wobble at the note's @rate, 0..1. */
  tremolo?: number;
  /** Shape the sound like a mouth moving between two vowels. */
  vowel?: [Vowel, Vowel];
  drive?: number; // distortion before the filter
  crunch?: number; // distortion after the filter
  vibrato?: { hz: number; cents: number; delay: number };
  bend?: { semi: number; time: number }; // slide into the note from this offset
  glide?: number; // time taken by "~" slides
  breath?: number; // noise level
  chorus?: number;
  bits?: number; // reduce resolution for lo-fi grit
  hp?: number; // remove low end below this
  mono?: boolean; // one note cuts off the last
  gain?: number; // dB trim so patches sit at similar levels
};

export type Vowel = "ah" | "oh" | "oo" | "ee" | "eh";

/** Resonant peaks of a voice for each vowel, in Hz. */
export const VOWELS: Record<Vowel, [number, number, number]> = {
  ah: [780, 1250, 2700],
  oh: [500, 900, 2500],
  oo: [340, 760, 2250],
  ee: [300, 2250, 3000],
  eh: [560, 1800, 2600],
};

const def = <T extends Record<string, Patch>>(p: T): Record<keyof T, Patch> => p;

export const PATCHES = def({
  // ---------- bass ----------
  organBass: {
    layers: [
      { wave: "sine" },
      { wave: "sine", semi: 12, level: 0.55 },
      { wave: "square", level: 0.16 },
      { wave: "sine", semi: 19, level: 0.18, decay: 0.09 },
    ],
    env: [0.004, 0.18, 0.55, 0.05],
    filter: { type: "lp", hz: 900, q: 0.8, env: 1, decay: 0.1 },
    drive: 1.4,
    mono: true,
  },
  roundBass: {
    layers: [{ wave: "sine" }, { wave: "tri", level: 0.55 }, { wave: "saw", level: 0.16 }],
    env: [0.006, 0.2, 0.7, 0.07],
    filter: { type: "lp", hz: 520, q: 0.9, env: 0.9, decay: 0.12 },
    drive: 1.3,
    mono: true,
  },
  rollBass: {
    layers: [{ wave: "saw", level: 0.8 }, { wave: "square", level: 0.4 }, { wave: "sine", level: 0.8 }],
    env: [0.003, 0.13, 0.35, 0.03],
    filter: { type: "lp", hz: 190, q: 2.6, env: 2.6, decay: 0.075, steep: true },
    drive: 1.6,
    mono: true,
  },
  psyBass: {
    layers: [{ wave: "saw" }, { wave: "sine", level: 0.7 }],
    env: [0.0015, 0.1, 0.25, 0.012],
    filter: { type: "lp", hz: 150, q: 1.8, env: 3.2, decay: 0.045, steep: true },
    drive: 1.7,
    mono: true,
  },
  funkBass: {
    layers: [{ wave: "saw", level: 0.7 }, { wave: "sine", level: 0.8 }, { wave: "tri", semi: 12, level: 0.3 }],
    env: [0.002, 0.16, 0.45, 0.04],
    filter: { type: "lp", hz: 380, q: 1.8, env: 2.1, decay: 0.07 },
    drive: 1.5,
    mono: true,
  },
  bounceBass: {
    layers: [
      { wave: "sine" },
      { wave: "square", level: 0.3 },
      { wave: "sine", semi: 12, level: 0.35, fm: { ratio: 1, amount: 1.6, decay: 0.1 } },
    ],
    env: [0.004, 0.26, 0.5, 0.07],
    filter: { type: "lp", hz: 620, q: 1.6, env: 1.5, decay: 0.11 },
    glide: 0.07,
    drive: 1.8,
    mono: true,
  },
  rockBass: {
    layers: [{ wave: "saw" }, { wave: "square", level: 0.5 }, { wave: "sine", level: 0.6 }],
    env: [0.002, 0.3, 0.55, 0.05],
    filter: { type: "lp", hz: 750, q: 1.3, env: 1.6, decay: 0.12 },
    drive: 3.4,
    crunch: 2.6,
    mono: true,
  },
  buzzBass: {
    layers: [{ wave: "saw" }, { wave: "saw", semi: 12, level: 0.75 }, { wave: "square", level: 0.5 }],
    unison: 3,
    detune: 22,
    width: 0.45,
    env: [0.002, 0.2, 0.75, 0.02],
    filter: { type: "lp", hz: 1500, q: 1.7, env: 1.6, decay: 0.12, sweep: 0.5 },
    drive: 2.4,
    crunch: 3,
    mono: true,
    gain: -1,
  },
  metalBass: {
    layers: [
      { wave: "sine", level: 0.9 },
      { wave: "sine", semi: 12, level: 0.75, fm: { ratio: 2, amount: 2.6, decay: 0.16, hold: 0.35 } },
      { wave: "sine", semi: 12, level: 0.4, fm: { ratio: 3, amount: 1.7, decay: 0.09, hold: 0.1 } },
    ],
    env: [0.003, 0.22, 0.6, 0.04],
    filter: { type: "lp", hz: 1700, q: 2.2, env: 1.4, decay: 0.11 },
    bend: { semi: -3, time: 0.035 },
    glide: 0.06,
    drive: 1.9,
    chorus: 0.15,
    mono: true,
  },
  rumble: {
    layers: [{ wave: "sine" }, { wave: "saw", level: 0.2 }],
    env: [0.02, 0.1, 0.8, 0.03],
    filter: { type: "lp", hz: 130, q: 0.9 },
    drive: 2,
    breath: 0.05,
    mono: true,
  },
  acid: {
    layers: [{ wave: "saw" }],
    env: [0.002, 0.24, 0.35, 0.02],
    filter: { type: "lp", hz: 260, q: 7.5, env: 2.7, decay: 0.12, steep: true, sweep: 1.7 },
    glide: 0.055,
    crunch: 2.6,
    mono: true,
    gain: 1,
  },
  sub: {
    layers: [{ wave: "sine" }, { wave: "tri", level: 0.2 }],
    env: [0.008, 0.3, 0.9, 0.08],
    drive: 1.3,
    mono: true,
  },
  sub808: {
    layers: [{ wave: "sine" }, { wave: "tri", level: 0.12 }],
    env: [0.002, 1.1, 0.35, 0.09],
    bend: { semi: 14, time: 0.022 },
    glide: 0.09,
    drive: 2.3,
    mono: true,
  },
  dirty808: {
    layers: [{ wave: "sine" }, { wave: "tri", level: 0.25 }],
    env: [0.002, 0.8, 0.5, 0.05],
    bend: { semi: 14, time: 0.022 },
    glide: 0.08,
    drive: 7,
    crunch: 1.8,
    filter: { type: "lp", hz: 2600, q: 0.8 },
    mono: true,
    gain: -2,
  },
  dubSub: {
    layers: [{ wave: "sine" }, { wave: "tri", level: 0.3 }],
    env: [0.01, 0.6, 0.8, 0.12],
    filter: { type: "lp", hz: 340, q: 0.8 },
    glide: 0.08,
    drive: 1.7,
    mono: true,
  },
  reese: {
    layers: [{ wave: "saw" }, { wave: "saw", semi: 12, level: 0.35 }],
    unison: 3,
    detune: 42,
    width: 0.7,
    env: [0.012, 0.3, 0.9, 0.06],
    filter: { type: "lp", hz: 520, q: 1.4, sweep: 0.9, steep: true },
    glide: 0.07,
    drive: 1.7,
    mono: true,
    gain: 1,
  },
  wobble: {
    layers: [{ wave: "saw" }, { wave: "square", semi: 12, level: 0.6 }, { wave: "saw", semi: 12, level: 0.5 }],
    unison: 3,
    detune: 26,
    width: 0.5,
    env: [0.006, 0.2, 1, 0.03],
    filter: { type: "lp", hz: 150, q: 2.4, lfo: 4.1, steep: true },
    glide: 0.05,
    drive: 2,
    crunch: 3,
    mono: true,
    gain: 1,
  },
  growl: {
    layers: [
      { wave: "saw" },
      { wave: "sine", semi: 12, level: 0.9, fm: { ratio: 1.5, amount: 3.2, decay: 0.5, hold: 0.7 } },
      { wave: "square", semi: 12, level: 0.35 },
    ],
    unison: 2,
    detune: 18,
    width: 0.5,
    env: [0.004, 0.2, 0.95, 0.025],
    vowel: ["oo", "ah"],
    filter: { type: "lp", hz: 900, q: 1.8, lfo: 2.4 },
    glide: 0.04,
    drive: 3.2,
    crunch: 2.6,
    mono: true,
  },
  gateBass: {
    layers: [{ wave: "saw" }, { wave: "square", level: 0.6 }, { wave: "saw", semi: 12, level: 0.4 }],
    unison: 2,
    detune: 16,
    width: 0.35,
    env: [0.002, 0.12, 0.85, 0.008],
    filter: { type: "lp", hz: 560, q: 3, env: 1.7, decay: 0.08, lfo: 1.8 },
    drive: 2.4,
    crunch: 2.4,
    glide: 0.04,
    mono: true,
  },
  reverseBass: {
    layers: [{ wave: "saw" }, { wave: "square", level: 0.4 }],
    env: [0.055, 0.1, 0.9, 0.012],
    filter: { type: "lp", hz: 430, q: 1.4 },
    drive: 3.2,
    crunch: 2.6,
    mono: true,
  },
  donk: {
    layers: [
      { wave: "sine" },
      { wave: "sine", semi: 12, level: 0.8, fm: { ratio: 1, amount: 2.8, decay: 0.05 } },
    ],
    env: [0.002, 0.13, 0.25, 0.03],
    drive: 1.8,
    mono: true,
  },
  logDrum: {
    layers: [
      { wave: "sine", fm: { ratio: 1, amount: 1.5, decay: 0.07, hold: 0.12 } },
      { wave: "sine", semi: 12, level: 0.32, fm: { ratio: 3, amount: 0.9, decay: 0.03 }, decay: 0.09 },
      { wave: "tri", level: 0.3 },
    ],
    env: [0.002, 0.34, 0.3, 0.09],
    bend: { semi: 5, time: 0.018 },
    glide: 0.085,
    drive: 2.7,
    mono: true,
    gain: 2,
  },
  synthBass: {
    layers: [{ wave: "saw" }, { wave: "square", level: 0.55 }, { wave: "sine", level: 0.4 }],
    unison: 2,
    detune: 9,
    width: 0.2,
    env: [0.002, 0.14, 0.4, 0.03],
    filter: { type: "lp", hz: 330, q: 1.9, env: 2.1, decay: 0.1, steep: true },
    mono: true,
  },

  // ---------- chords ----------
  piano: {
    layers: [
      { wave: "sine", fm: { ratio: 1, amount: 1.35, decay: 0.34, hold: 0.2 } },
      { wave: "sine", semi: 12, level: 0.42, fm: { ratio: 2, amount: 1.1, decay: 0.13 }, decay: 0.42 },
      { wave: "tri", level: 0.28 },
      { wave: "sine", semi: 24, level: 0.15, fm: { ratio: 7, amount: 0.8, decay: 0.022 }, decay: 0.09 },
    ],
    unison: 2,
    detune: 5,
    width: 0.4,
    env: [0.002, 0.75, 0.22, 0.09],
    hp: 130,
    drive: 1.2,
    gain: 1,
  },
  softPiano: {
    layers: [
      { wave: "sine", fm: { ratio: 1, amount: 0.75, decay: 0.42, hold: 0.12 } },
      { wave: "sine", semi: 12, level: 0.24, decay: 0.5 },
      { wave: "tri", level: 0.22 },
    ],
    unison: 2,
    detune: 5,
    width: 0.45,
    env: [0.004, 1.1, 0.25, 0.18],
    hp: 120,
    gain: 2,
  },
  rhodes: {
    layers: [
      { wave: "sine", fm: { ratio: 1, amount: 0.85, decay: 0.6, hold: 0.25 } },
      { wave: "sine", level: 0.3, fm: { ratio: 14, amount: 0.55, decay: 0.05 }, decay: 0.3 },
    ],
    unison: 2,
    detune: 6,
    width: 0.5,
    env: [0.003, 1.3, 0.35, 0.16],
    chorus: 0.35,
    hp: 110,
    gain: 2,
  },
  organ: {
    layers: [
      { wave: "sine" },
      { wave: "sine", semi: 12, level: 0.7 },
      { wave: "sine", semi: 19, level: 0.45 },
      { wave: "sine", semi: 24, level: 0.3, decay: 0.08 },
      { wave: "square", level: 0.12 },
    ],
    env: [0.003, 0.14, 0.5, 0.05],
    drive: 1.5,
    chorus: 0.2,
    hp: 140,
    gain: 1,
  },
  stab: {
    layers: [{ wave: "saw" }, { wave: "square", level: 0.4 }],
    unison: 4,
    detune: 20,
    width: 0.8,
    env: [0.002, 0.2, 0.15, 0.07],
    filter: { type: "lp", hz: 900, q: 1.6, env: 2.1, decay: 0.1 },
    hp: 170,
  },
  dubStab: {
    layers: [{ wave: "saw" }, { wave: "square", level: 0.5 }],
    unison: 2,
    detune: 12,
    width: 0.4,
    env: [0.002, 0.13, 0.06, 0.06],
    filter: { type: "bp", hz: 720, q: 1.5, env: 0.9, decay: 0.09, sweep: 0.8 },
    hp: 180,
    gain: 4,
  },
  raveStab: {
    layers: [{ wave: "saw" }, { wave: "saw", semi: 7, level: 0.55 }, { wave: "square", semi: -12, level: 0.35 }],
    unison: 3,
    detune: 26,
    width: 0.7,
    env: [0.002, 0.22, 0.3, 0.05],
    filter: { type: "lp", hz: 2100, q: 1.3, env: 1.4, decay: 0.1 },
    drive: 1.6,
    hp: 170,
  },
  powerSaw: {
    layers: [{ wave: "saw" }, { wave: "square", level: 0.5 }],
    unison: 4,
    detune: 26,
    width: 0.8,
    env: [0.002, 0.3, 0.65, 0.05],
    filter: { type: "lp", hz: 3200, q: 1.1 },
    drive: 2.6,
    crunch: 2,
    hp: 120,
  },
  discoStrum: {
    layers: [{ wave: "saw" }, { wave: "pulse", level: 0.7 }],
    unison: 2,
    detune: 14,
    width: 0.6,
    env: [0.002, 0.11, 0.1, 0.04],
    filter: { type: "lp", hz: 1500, q: 1.9, env: 1.1, decay: 0.07, sweep: 1.9 },
    hp: 190,
    gain: 3,
  },
  discoStrings: {
    layers: [{ wave: "saw" }, { wave: "saw", semi: 12, level: 0.5 }],
    unison: 5,
    detune: 22,
    width: 1,
    env: [0.09, 0.3, 0.9, 0.16],
    filter: { type: "lp", hz: 2400, q: 0.8, sweep: 1.6 },
    vibrato: { hz: 5.4, cents: 11, delay: 0.2 },
    glide: 0.08,
    hp: 260,
  },
  warmPad: {
    layers: [{ wave: "saw" }, { wave: "tri", level: 0.8 }],
    unison: 4,
    detune: 16,
    width: 1,
    env: [0.35, 0.5, 0.9, 0.5],
    filter: { type: "lp", hz: 900, q: 0.7, sweep: 0.5 },
    chorus: 0.4,
    hp: 150,
    gain: 4,
  },
  widePad: {
    layers: [{ wave: "saw" }, { wave: "saw", semi: 12, level: 0.3 }, { wave: "tri", level: 0.5 }],
    unison: 5,
    detune: 22,
    width: 1,
    env: [0.22, 0.5, 0.9, 0.4],
    filter: { type: "lp", hz: 1250, q: 0.8, sweep: 1.3 },
    chorus: 0.4,
    hp: 150,
    gain: 3,
  },
  darkPad: {
    layers: [{ wave: "saw" }, { wave: "square", semi: -12, level: 0.3 }],
    unison: 4,
    detune: 24,
    width: 1,
    env: [0.3, 0.5, 0.9, 0.4],
    filter: { type: "lp", hz: 620, q: 1, sweep: 0.9 },
    chorus: 0.3,
    hp: 140,
    gain: 5,
  },
  retroPad: {
    layers: [{ wave: "saw" }, { wave: "pulse", level: 0.6 }],
    unison: 4,
    detune: 20,
    width: 1,
    env: [0.12, 0.5, 0.85, 0.4],
    filter: { type: "lp", hz: 1500, q: 0.9, sweep: 0.5 },
    chorus: 0.6,
    hp: 150,
    gain: 2,
  },
  supersaw: {
    layers: [{ wave: "saw" }, { wave: "saw", semi: 12, level: 0.35 }],
    unison: 7,
    detune: 34,
    width: 1,
    env: [0.012, 0.4, 0.85, 0.16],
    filter: { type: "lp", hz: 5200, q: 0.7 },
    hp: 170,
    gain: 2,
  },
  wobbleChord: {
    layers: [{ wave: "saw" }, { wave: "saw", semi: 12, level: 0.4 }],
    unison: 7,
    detune: 36,
    width: 1,
    env: [0.01, 0.3, 0.95, 0.07],
    filter: { type: "lp", hz: 2600, q: 0.9, lfo: 1.4 },
    tremolo: 0.72,
    vibrato: { hz: 5.5, cents: 14, delay: 0 },
    hp: 170,
    gain: 3,
  },
  brass: {
    layers: [{ wave: "saw" }, { wave: "saw", semi: -12, level: 0.6 }, { wave: "square", level: 0.3 }],
    unison: 4,
    detune: 20,
    width: 0.75,
    env: [0.014, 0.18, 0.7, 0.06],
    filter: { type: "lp", hz: 1300, q: 1.1, env: 1.6, decay: 0.16 },
    bend: { semi: -1.5, time: 0.03 },
    drive: 2,
    hp: 160,
  },

  // ---------- leads and hooks ----------
  bell: {
    layers: [
      { wave: "sine", fm: { ratio: 3.5, amount: 1.4, decay: 0.28 } },
      { wave: "sine", semi: 12, level: 0.3, decay: 0.3 },
    ],
    env: [0.002, 0.9, 0, 0.3],
    unison: 2,
    detune: 6,
    width: 0.6,
    gain: 2,
  },
  marimba: {
    layers: [
      { wave: "sine" },
      { wave: "sine", semi: 24, level: 0.5, decay: 0.055 },
      { wave: "sine", semi: 38, level: 0.2, decay: 0.022 },
    ],
    env: [0.0015, 0.28, 0, 0.12],
    unison: 2,
    detune: 4,
    width: 0.35,
    gain: 2,
  },
  flute: {
    layers: [{ wave: "sine" }, { wave: "tri", level: 0.35 }, { wave: "sine", semi: 12, level: 0.16 }],
    env: [0.045, 0.2, 0.85, 0.12],
    breath: 0.13,
    vibrato: { hz: 5, cents: 18, delay: 0.14 },
    bend: { semi: -0.7, time: 0.05 },
    glide: 0.06,
    gain: 2,
  },
  softLead: {
    layers: [{ wave: "tri" }, { wave: "saw", level: 0.25 }],
    unison: 2,
    detune: 9,
    width: 0.5,
    env: [0.02, 0.3, 0.6, 0.25],
    filter: { type: "lp", hz: 1700, q: 0.9 },
    vibrato: { hz: 5, cents: 10, delay: 0.2 },
    glide: 0.07,
    gain: 2,
  },
  analogPluck: {
    layers: [{ wave: "saw" }, { wave: "square", level: 0.5 }],
    unison: 3,
    detune: 13,
    width: 0.7,
    env: [0.002, 0.28, 0.12, 0.16],
    filter: { type: "lp", hz: 620, q: 1.8, env: 2.3, decay: 0.12, sweep: 1 },
    hp: 180,
    gain: 2,
  },
  riseArp: {
    layers: [{ wave: "saw" }, { wave: "square", level: 0.35 }],
    unison: 3,
    detune: 14,
    width: 0.8,
    env: [0.002, 0.15, 0.25, 0.08],
    filter: { type: "lp", hz: 1050, q: 2, env: 1.2, decay: 0.09, sweep: 2.4 },
    hp: 190,
    gain: 2,
  },
  sequence: {
    layers: [{ wave: "square" }, { wave: "saw", level: 0.4 }],
    env: [0.002, 0.08, 0.1, 0.03],
    filter: { type: "lp", hz: 620, q: 3.2, env: 1.7, decay: 0.06, sweep: 1.5 },
    hp: 160,
    gain: 4,
  },
  blip: {
    layers: [{ wave: "square" }],
    env: [0.001, 0.05, 0, 0.03],
    filter: { type: "lp", hz: 3000, q: 1.4 },
    gain: 3,
  },
  tranceLead: {
    layers: [{ wave: "saw" }, { wave: "square", semi: 12, level: 0.22 }],
    unison: 5,
    detune: 22,
    width: 0.8,
    env: [0.004, 0.25, 0.65, 0.12],
    filter: { type: "lp", hz: 3600, q: 1, env: 0.9, decay: 0.16 },
    glide: 0.06,
    hp: 260,
    gain: 1,
  },
  bigLead: {
    layers: [{ wave: "saw" }, { wave: "saw", semi: -12, level: 0.5 }, { wave: "square", semi: 12, level: 0.25 }],
    unison: 6,
    detune: 30,
    width: 0.95,
    env: [0.002, 0.16, 0.35, 0.05],
    filter: { type: "lp", hz: 3800, q: 1.1, env: 1.1, decay: 0.08 },
    drive: 1.7,
    hp: 200,
  },
  fuzzLead: {
    layers: [{ wave: "saw" }, { wave: "square", level: 0.6 }],
    unison: 3,
    detune: 20,
    width: 0.6,
    env: [0.002, 0.16, 0.6, 0.03],
    filter: { type: "lp", hz: 2800, q: 2.2, env: 0.8, decay: 0.08 },
    drive: 3,
    crunch: 2.4,
    hp: 300,
    gain: -1,
  },
  squeal: {
    layers: [{ wave: "saw" }, { wave: "square", level: 0.7 }],
    unison: 2,
    detune: 14,
    width: 0.4,
    env: [0.003, 0.2, 0.8, 0.04],
    filter: { type: "lp", hz: 4200, q: 1.6 },
    vibrato: { hz: 6.5, cents: 24, delay: 0.08 },
    bend: { semi: -4, time: 0.04 },
    glide: 0.09,
    drive: 1.6,
    hp: 380,
  },
  screech: {
    layers: [{ wave: "saw" }, { wave: "saw", semi: 12, level: 0.6 }, { wave: "square", level: 0.5 }],
    unison: 4,
    detune: 26,
    width: 0.7,
    env: [0.004, 0.25, 0.8, 0.06],
    filter: { type: "lp", hz: 3400, q: 2, env: 0.8, decay: 0.2 },
    bend: { semi: -2, time: 0.03 },
    drive: 2.8,
    crunch: 2.2,
    glide: 0.05,
    hp: 320,
    gain: -1,
  },
  hoover: {
    layers: [{ wave: "saw" }, { wave: "pulse", semi: -12, level: 0.8 }, { wave: "saw", semi: 12, level: 0.4 }],
    unison: 4,
    detune: 48,
    width: 0.8,
    env: [0.02, 0.3, 0.95, 0.08],
    bend: { semi: 7, time: 0.13 },
    vibrato: { hz: 5.5, cents: 16, delay: 0.1 },
    glide: 0.14,
    filter: { type: "lp", hz: 3000, q: 1.1 },
    chorus: 0.6,
    drive: 1.8,
    hp: 180,
  },
  psyLead: {
    layers: [
      { wave: "saw" },
      { wave: "sine", semi: 12, level: 0.5, fm: { ratio: 2.01, amount: 2.4, decay: 0.08, hold: 0.2 } },
    ],
    env: [0.002, 0.1, 0.3, 0.03],
    filter: { type: "lp", hz: 800, q: 6.5, env: 2.2, decay: 0.07, sweep: 1.5 },
    glide: 0.04,
    crunch: 1.8,
    hp: 220,
    gain: 1,
  },
  zap: {
    layers: [{ wave: "sine", fm: { ratio: 1.41, amount: 5, decay: 0.12 } }],
    env: [0.002, 0.22, 0, 0.08],
    bend: { semi: 30, time: 0.07 },
    hp: 300,
  },
  cowbellLead: {
    layers: [
      { wave: "square", level: 0.8 },
      { wave: "square", semi: 6.8, level: 0.6 },
      { wave: "sine", semi: 12, level: 0.3, decay: 0.03 },
    ],
    env: [0.001, 0.2, 0.05, 0.05],
    filter: { type: "bp", hz: 1500, q: 0.8, key: 0.6 },
    drive: 2.6,
    hp: 350,
    gain: 4,
  },
  retroLead: {
    layers: [{ wave: "saw" }, { wave: "pulse", level: 0.8 }],
    unison: 2,
    detune: 13,
    width: 0.5,
    env: [0.02, 0.3, 0.75, 0.22],
    filter: { type: "lp", hz: 2300, q: 1.2, env: 0.6, decay: 0.3 },
    vibrato: { hz: 5.2, cents: 16, delay: 0.25 },
    glide: 0.07,
    chorus: 0.45,
    hp: 220,
    gain: 1,
  },

  // ---------- voice-like ----------
  vox: {
    layers: [{ wave: "saw" }, { wave: "pulse", level: 0.5 }],
    unison: 2,
    detune: 10,
    width: 0.4,
    env: [0.012, 0.16, 0.75, 0.07],
    vowel: ["eh", "ah"],
    vibrato: { hz: 5.6, cents: 20, delay: 0.12 },
    bend: { semi: -2.2, time: 0.035 },
    glide: 0.06,
    breath: 0.06,
    hp: 260,
    gain: 6,
  },
  voxLow: {
    layers: [{ wave: "saw" }, { wave: "pulse", level: 0.6 }],
    env: [0.008, 0.12, 0.6, 0.05],
    vowel: ["ah", "oh"],
    bend: { semi: 2.5, time: 0.05 },
    glide: 0.07,
    breath: 0.12,
    drive: 1.8,
    bits: 9,
    hp: 160,
    gain: 6,
  },
});

export type PatchName = keyof typeof PATCHES;
