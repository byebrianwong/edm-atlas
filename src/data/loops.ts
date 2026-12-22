/**
 * One short original loop per genre, written as step patterns.
 *
 * The same data drives three things, so they can never disagree:
 *  - the audio engine (src/audio), which turns it into sound
 *  - the step grid in the detail panel
 *  - the rings around each genre in the Sequencer view of the map
 *
 * Pattern format. One bar is 16 steps (16th notes). Separate bars with "|". A
 * pattern shorter than the loop repeats.
 *
 * Drums, one character per step:
 *   x hit   X accent   o quiet ghost hit   r two fast hits   t three fast hits   . rest
 *
 * Notes, one token per step, separated by spaces:
 *   A1 note   A1! accent   ~A1 slide in from the previous note   - hold   . rest
 *   A1@3 sets the wobble speed (filter or volume movements per beat)
 *   A token that matches a name in `chords` plays that whole chord.
 *
 * These are teaching demos written for this site. None of them copies a song.
 */

import type { DrumSound, PatchName } from "../audio/sounds";

export type StemId = "drums" | "bass" | "harmony" | "hook";
export const STEMS: StemId[] = ["drums", "bass", "harmony", "hook"];

type Mix = {
  gain?: number; // dB
  pan?: number; // -1..1
  rev?: number; // reverb send, 0..1
  dly?: number; // delay send, 0..1
};

export type DrumPart = Mix & {
  name: string;
  sound: DrumSound;
  steps: string;
  /** Pitch per bar, for kicks that play a note. */
  tune?: string[];
};

export type NotePart = Mix & {
  sound: PatchName;
  notes: string;
  /** How far the kick pushes this part down in volume (sidechain), 0..1. */
  duck?: number;
};

export type Loop = {
  bpm: number;
  bars: number;
  /** How late the off 16ths land: 0 is straight, 0.33 is a triplet shuffle. */
  swing?: number;
  key: string;
  chords?: Record<string, string>;
  /** Reverb length in seconds. */
  room?: number;
  /** Delay time in 16th steps. */
  delay?: number;
  /** Louder or quieter than the usual level for each layer, in dB. */
  mix?: Partial<Record<StemId, number>>;
  drums: DrumPart[];
  bass?: NotePart[];
  harmony?: NotePart[];
  hook?: NotePart[];
};

const FOUR = "x...x...x...x...";
const OFFBEAT = "..x...x...x...x.";
const CLAP24 = "....x.......x...";

export const LOOPS: Record<string, Loop> = {
  // ---------- HOUSE ----------
  house: {
    bpm: 124,
    bars: 4,
    swing: 0.18,
    key: "A minor",
    room: 1.6,
    chords: {
      Am7: "A2 G3 C4 E4",
      Dm9: "D3 F3 C4 E4",
      Fmaj7: "F2 A3 C4 E4",
      Em7: "E2 G3 B3 D4",
    },
    drums: [
      { name: "Kick", sound: "kick909", steps: FOUR },
      { name: "Clap", sound: "clap", steps: CLAP24, gain: -7, rev: 0.2 },
      { name: "Open hat", sound: "openHat", steps: OFFBEAT, gain: -13 },
      { name: "Closed hat", sound: "closedHat", steps: "o.oxo.oxo.oxo.ox", gain: -19, pan: 0.2 },
      { name: "Shaker", sound: "shaker", steps: "oxoxoxoxoxoxoxox", gain: -22, pan: -0.3 },
    ],
    bass: [
      {
        sound: "organBass",
        notes:
          "A1 . . . . . A1 . . A2 . . G1 . A1 . | D2 . . . . . D2 . . D2 . . C2 . D2 . | F1 . . . . . F1 . . F2 . . E1 . F1 . | E1 . . . . . E1 . . E2 . . G1 . E1 .",
        gain: -5,
        duck: 0.35,
      },
    ],
    harmony: [
      {
        sound: "piano",
        notes:
          "Am7 . . Am7 . . Am7! . . . Am7 . . Am7 . . | Dm9 . . Dm9 . . Dm9! . . . Dm9 . . Dm9 . . | Fmaj7 . . Fmaj7 . . Fmaj7! . . . Fmaj7 . . Fmaj7 . . | Em7 . . Em7 . . Em7! . . . Em7 . Em7 . Em7 .",
        gain: -10,
        rev: 0.22,
        duck: 0.3,
      },
    ],
    hook: [
      {
        sound: "vox",
        notes:
          ". . . . . . . . . . E4 . G4 - . . | . . . . . . . . . . . . . . . . | . . . . . . . . . . E4 . G4 - ~A4 - | . . . . G4 - ~E4 - - - . . . . . .",
        gain: -12,
        rev: 0.35,
        dly: 0.3,
      },
    ],
  },
  tech: {
    bpm: 126,
    bars: 4,
    mix: { harmony: -2 },
    swing: 0.22,
    key: "F minor",
    room: 0.9,
    chords: { Fm: "F3 Ab3 C4" },
    drums: [
      { name: "Kick", sound: "kickTight", steps: FOUR },
      { name: "Clap", sound: "clap", steps: CLAP24, gain: -8, rev: 0.12 },
      { name: "Open hat", sound: "openHat", steps: OFFBEAT, gain: -14 },
      { name: "Shaker", sound: "shaker", steps: "xoxoxoxoxoxoxoxo", gain: -18, pan: -0.25 },
      { name: "Conga", sound: "conga", steps: "...x..x....x.oo. | ...x..x..o.x..x.", gain: -12, pan: 0.35 },
      { name: "Rim", sound: "rim", steps: ".......x..x..... | .......x..x...x.", gain: -14, pan: -0.4, rev: 0.15 },
    ],
    bass: [
      {
        sound: "rollBass",
        notes:
          ". . F1 F1! . F1 . Ab1 . . F1 . . Eb1 F1 . | . . F1 F1! . F1 . Ab1 . . C2 . . Ab1 F1 .",
        gain: -4,
        duck: 0.4,
      },
    ],
    harmony: [
      {
        sound: "stab",
        notes:
          ". . . . . . . . . . . . . . . . | . . . . . . Fm . . . . . . . . .",
        gain: -14,
        rev: 0.3,
        dly: 0.5,
        duck: 0.3,
      },
    ],
    hook: [
      {
        sound: "blip",
        notes:
          "C5 . . . . . C5 . . . . . . . . . | C5 . . . . . C5 . . Eb5 . . . . . .",
        gain: -19,
        dly: 0.45,
        pan: 0.2,
      },
      {
        sound: "voxLow",
        notes:
          ". . . . . . . . . . . . . . . . | . . . . . . . . . . . . . . . . | . . . . . . . . . . . . . . . . | . . . . . . . . F2 . F2 . ~Eb2 - . .",
        gain: -11,
        rev: 0.15,
        dly: 0.2,
      },
    ],
  },
  deep: {
    bpm: 121,
    bars: 4,
    mix: { drums: -3, harmony: 2 },
    swing: 0.16,
    key: "A minor",
    room: 2.6,
    chords: {
      Am9: "A2 G3 B3 C4 E4",
      Fmaj9: "F2 A3 C4 E4 G4",
      Dm9: "D3 F3 A3 C4 E4",
      "E7#9": "E2 G#3 D4 G4",
    },
    drums: [
      { name: "Kick", sound: "kickSoft", steps: FOUR, gain: -1 },
      { name: "Rimshot", sound: "rim", steps: "....x.......x..o", gain: -12, rev: 0.3 },
      { name: "Open hat", sound: "openHat", steps: OFFBEAT, gain: -18 },
      { name: "Shaker", sound: "shaker", steps: "oxoxoxoxoxoxoxox", gain: -21, pan: 0.3 },
    ],
    bass: [
      {
        sound: "roundBass",
        notes:
          "A1 - - . . . A1 . C2 - . E2 - . . . | F1 - - . . . F1 . A1 - . C2 - . . . | D2 - - . . . D2 . A1 - . D2 - . C2 . | E1 - - . . . E1 . G#1 - . B1 - . . .",
        gain: -4,
        duck: 0.35,
      },
    ],
    harmony: [
      {
        sound: "rhodes",
        notes:
          "Am9 - - . . . Am9 - - - . . . . . . | Fmaj9 - - . . . Fmaj9 - - - . . . . . . | Dm9 - - . . . Dm9 - - - . . . . . . | E7#9 - - . . . E7#9 - - - . . . . . .",
        gain: -9,
        rev: 0.35,
        duck: 0.35,
      },
      {
        sound: "warmPad",
        notes:
          "Am9 - - - - - - - - - - - - - - - | Fmaj9 - - - - - - - - - - - - - - - | Dm9 - - - - - - - - - - - - - - - | E7#9 - - - - - - - - - - - - - - -",
        gain: -18,
        rev: 0.4,
        duck: 0.5,
      },
    ],
    hook: [
      {
        sound: "softLead",
        notes:
          ". . . . . . . . . . . . E5 . D5 . | C5 - - - . . . . . . . . . . . . | . . . . . . . . . . . . A4 . C5 . | B4 - - - . . . . . . . . . . . .",
        gain: -16,
        rev: 0.5,
        dly: 0.4,
      },
    ],
  },
  prog: {
    bpm: 128,
    bars: 8,
    mix: { hook: 1 },
    key: "D minor",
    room: 2.8,
    chords: {
      Dm: "D3 A3 D4 F4",
      Bb: "Bb2 F3 Bb3 D4",
      F: "F3 A3 C4 F4",
      C: "C3 G3 C4 E4",
    },
    drums: [
      { name: "Kick", sound: "kick909", steps: FOUR },
      { name: "Clap", sound: "clap", steps: CLAP24, gain: -9, rev: 0.25 },
      { name: "Open hat", sound: "openHat", steps: OFFBEAT, gain: -14 },
      { name: "Closed hat", sound: "closedHat", steps: "x.xxx.xxx.xxx.xx", gain: -20, pan: 0.2 },
      { name: "Ride", sound: "ride", steps: "................|................|................|................|..x...x...x...x.", gain: -20 },
    ],
    bass: [
      {
        sound: "roundBass",
        notes:
          ". . D2 . . . D2 . . . D2 . . . D2 . | . . D2 . . . D2 . . . D2 . . . D2 . | . . Bb1 . . . Bb1 . . . Bb1 . . . Bb1 . | . . Bb1 . . . Bb1 . . . Bb1 . . . Bb1 . | . . F1 . . . F1 . . . F1 . . . F1 . | . . F1 . . . F1 . . . F1 . . . F1 . | . . C2 . . . C2 . . . C2 . . . C2 . | . . C2 . . . C2 . . . C2 . . . C2 .",
        gain: -3,
        duck: 0.3,
      },
    ],
    harmony: [
      {
        sound: "widePad",
        notes:
          "Dm - - - - - - - - - - - - - - - | - - - - - - - - - - - - - - - - | Bb - - - - - - - - - - - - - - - | - - - - - - - - - - - - - - - - | F - - - - - - - - - - - - - - - | - - - - - - - - - - - - - - - - | C - - - - - - - - - - - - - - - | - - - - - - - - - - - - - - - -",
        gain: -14,
        rev: 0.4,
        duck: 0.6,
      },
    ],
    hook: [
      {
        sound: "riseArp",
        notes:
          "D4 A4 D5 F5 E5 A4 D5 A4 D4 A4 D5 F5 G5 F5 E5 D5 | D4 A4 D5 F5 E5 A4 D5 A4 D4 A4 D5 F5 G5 F5 E5 D5 | D4 Bb4 D5 F5 E5 Bb4 D5 Bb4 D4 Bb4 D5 F5 G5 F5 E5 D5 | D4 Bb4 D5 F5 E5 Bb4 D5 Bb4 D4 Bb4 D5 F5 A5 G5 F5 E5 | C4 A4 C5 F5 E5 A4 C5 A4 C4 A4 C5 F5 G5 F5 E5 C5 | C4 A4 C5 F5 E5 A4 C5 A4 C4 A4 C5 F5 G5 F5 E5 C5 | C4 G4 C5 E5 D5 G4 C5 G4 C4 G4 C5 E5 G5 E5 D5 C5 | C4 G4 C5 E5 D5 G4 C5 G4 C4 G4 C5 E5 A5 G5 E5 C5",
        gain: -12,
        rev: 0.3,
        dly: 0.3,
        duck: 0.35,
      },
    ],
  },
  melodic: {
    bpm: 122,
    bars: 4,
    mix: { drums: -3, harmony: 1, hook: 1.5 },
    swing: 0.06,
    key: "F minor",
    room: 3.2,
    delay: 3,
    chords: {
      Fm: "F3 C4 F4 Ab4",
      Db: "Db3 Ab3 Db4 F4",
      Ab: "Ab2 Eb3 Ab3 C4",
      Eb: "Eb3 Bb3 Eb4 G4",
    },
    drums: [
      { name: "Kick", sound: "kickSoft", steps: FOUR },
      { name: "Clap", sound: "snap", steps: CLAP24, gain: -14, rev: 0.4 },
      { name: "Open hat", sound: "openHat", steps: OFFBEAT, gain: -20 },
      { name: "Shaker", sound: "shaker", steps: "..xo..xo..xo..xo", gain: -19, pan: 0.25 },
    ],
    bass: [
      {
        sound: "roundBass",
        notes:
          ". . F1 . . . F1 . . . F1 . . . F1 C2 | . . Db2 . . . Db2 . . . Db2 . . . Db2 . | . . Ab1 . . . Ab1 . . . Ab1 . . . Ab1 . | . . Eb1 . . . Eb1 . . . Eb1 . . . G1 .",
        gain: -3,
        duck: 0.3,
      },
    ],
    harmony: [
      {
        sound: "widePad",
        notes:
          "Fm - - - - - - - - - - - - - - - | Db - - - - - - - - - - - - - - - | Ab - - - - - - - - - - - - - - - | Eb - - - - - - - - - - - - - - -",
        gain: -15,
        rev: 0.4,
        duck: 0.45,
      },
    ],
    hook: [
      {
        sound: "analogPluck",
        notes:
          "F4 . C5 . Ab4 . C5 . F4 . C5 . Eb5 . C5 . | F4 . Db5 . Ab4 . Db5 . F4 . Db5 . F5 . Eb5 . | Eb4 . C5 . Ab4 . C5 . Eb4 . C5 . Eb5 . C5 . | Eb4 . Bb4 . G4 . Bb4 . Eb4 . Bb4 . G5 . F5 .",
        gain: -11,
        rev: 0.35,
        dly: 0.5,
        duck: 0.15,
      },
    ],
  },
  futurehouse: {
    bpm: 126,
    bars: 4,
    mix: { bass: 2 },
    swing: 0.12,
    key: "G minor",
    room: 1.2,
    chords: { Gm7: "G3 Bb3 D4 F4", Eb: "Eb3 G3 Bb3 D4" },
    drums: [
      { name: "Kick", sound: "kickTight", steps: FOUR },
      { name: "Clap", sound: "clapBig", steps: CLAP24, gain: -6, rev: 0.15 },
      { name: "Open hat", sound: "openHat", steps: OFFBEAT, gain: -13 },
      { name: "Closed hat", sound: "closedHat", steps: "..ox..ox..ox..ox", gain: -18, pan: 0.2 },
    ],
    bass: [
      {
        sound: "metalBass",
        notes:
          "G1 . . G2 . ~F2 . G1 . . Bb1 . ~D2 - . . | G1 . . G2 . ~F2 . G1 . . D2 . ~Bb1 - . . | Eb1 . . Eb2 . ~D2 . Eb1 . . G1 . ~Bb1 - . . | F1 . . F2 . ~Eb2 . F1 . F2 . D2 . ~C2 - .",
        gain: -3,
        duck: 0.45,
      },
    ],
    harmony: [
      {
        sound: "stab",
        notes:
          ". . . . . . . . . . . . . . Gm7 . | . . . . . . . . . . . . . . . . | . . . . . . . . . . . . . . Eb . | . . . . . . . . . . . . . . . .",
        gain: -12,
        rev: 0.3,
        dly: 0.2,
      },
    ],
    hook: [
      {
        sound: "vox",
        notes:
          ". . . . . . . . . . . . . . . . | . . . . . . . . . . . . D5 . F5 . | . . . . . . . . . . . . . . . . | . . . . . . . . . . . . Bb4 . ~D5 -",
        gain: -13,
        rev: 0.25,
        dly: 0.25,
      },
    ],
  },
  bigroom: {
    bpm: 128,
    bars: 4,
    mix: { drums: 1, hook: 1.5 },
    key: "F minor",
    room: 3.8,
    drums: [
      { name: "Kick", sound: "kickBig", steps: FOUR, tune: ["F1", "F1", "Db1", "Eb1"], rev: 0.06 },
      { name: "Crash", sound: "crash", steps: "x...............|................|................|................", gain: -14, rev: 0.2 },
      { name: "Clap", sound: "clapBig", steps: "................|................|................|........x.x.xxxx", gain: -10, rev: 0.3 },
    ],
    hook: [
      {
        sound: "bigLead",
        notes:
          "F4 . . F4 . . F4 . . . Ab4 . F4 . Eb4 . | F4 . . F4 . . F4 . . . Ab4 . Bb4 . Ab4 . | Db4 . . Db4 . . Db4 . . . F4 . Db4 . C4 . | Eb4 . . Eb4 . . Eb4 . . . G4 . Bb4 . G4 .",
        gain: -6,
        rev: 0.4,
        duck: 0.55,
      },
    ],
  },
  basshouse: {
    bpm: 128,
    bars: 4,
    mix: { bass: 2.5 },
    swing: 0.2,
    key: "F minor",
    room: 1,
    chords: { Fm: "F3 C4 Ab4" },
    drums: [
      { name: "Kick", sound: "kickHeavy", steps: FOUR },
      { name: "Clap", sound: "clapBig", steps: CLAP24, gain: -6, rev: 0.12 },
      { name: "Open hat", sound: "openHat", steps: OFFBEAT, gain: -14 },
      { name: "Closed hat", sound: "closedHat", steps: "o.xo.oxoo.xo.oxo", gain: -17, pan: 0.25 },
    ],
    bass: [
      {
        sound: "growl",
        notes:
          ". . F1@4 - . . F1@2 - . . F1@6 . Ab1@4 - . . | . . F1@4 - . . F1@2 - . . . . . . . . | . . F1@4 - . . F1@2 - . . F1@6 . Eb1@4 - . . | . . F1@3 - - . F1@6 - . . C2@4 - ~Ab1@8 - - .",
        gain: -4,
        duck: 0.5,
      },
    ],
    harmony: [
      {
        sound: "stab",
        notes: "Fm . . . . . . . . . . . . . . . | . . . . . . . . . . . . . . . .",
        gain: -16,
        rev: 0.4,
        dly: 0.3,
      },
    ],
    hook: [
      {
        sound: "squeal",
        notes:
          ". . . . . . . . . . . . . . . . | . . . . . . . . . . F4 . ~Ab4 . F4 . | . . . . . . . . . . . . . . . . | . . . . . . . . . . . . . . . .",
        gain: -12,
        rev: 0.15,
        dly: 0.15,
      },
      {
        sound: "voxLow",
        notes:
          ". . . . . . . . . . . . . . . . | . . . . . . . . . . . . . . . . | . . . . . . . . . . . . . . . . | . . . . . . . . . . . . . . F2 .",
        gain: -10,
        rev: 0.1,
      },
    ],
  },
  electrohouse: {
    bpm: 128,
    bars: 4,
    mix: { bass: 2 },
    key: "G minor",
    room: 1,
    chords: { G5: "G2 D3 G3", F5: "F2 C3 F3" },
    drums: [
      { name: "Kick", sound: "kickHeavy", steps: "x...x...x...x... | x...x...x...x... | x...x...x...x... | x...x...x......." },
      { name: "Clap", sound: "clapBig", steps: CLAP24, gain: -6, rev: 0.15 },
      { name: "Open hat", sound: "openHat", steps: OFFBEAT, gain: -14 },
    ],
    bass: [
      {
        sound: "buzzBass",
        notes:
          "G1 . G1 G1 . . Bb1 . G1 . . F1 . . G1 . | G1 . G1 G1 . . Bb1 . D2 . ~C2 . Bb1 . . . | G1 . G1 G1 . . Bb1 . G1 . . F1 . . G1 . | Eb1 . Eb1 Eb1 . . F1 . F1 . F1 . F1 F1 F1 F1",
        gain: -4,
        duck: 0.55,
      },
    ],
    harmony: [
      {
        sound: "powerSaw",
        notes:
          "G5 . . . . . . . . . . . . . . . | . . . . . . . . . . . . . . . . | G5 . . . . . . . . . . . . . . . | . . . . . . . . F5 - - . . . . .",
        gain: -12,
        duck: 0.4,
        rev: 0.15,
      },
    ],
    hook: [
      {
        sound: "fuzzLead",
        notes:
          ". . . . D5 . . . . . D5 . F5 . D5 . | . . . . D5 . . . . . . . . . . . | . . . . D5 . . . . . D5 . F5 . G5 . | . . . . . . . . . . . . . . . .",
        gain: -13,
        duck: 0.4,
        dly: 0.15,
      },
    ],
  },
  frenchhouse: {
    bpm: 122,
    bars: 4,
    mix: { harmony: 3 },
    swing: 0.14,
    key: "D minor",
    room: 1.2,
    chords: {
      Dm7: "D3 A3 C4 F4",
      G7: "G2 B3 D4 F4",
      Cmaj7: "C3 G3 B3 E4",
      Am7: "A2 G3 C4 E4",
    },
    drums: [
      { name: "Kick", sound: "kick909", steps: FOUR },
      { name: "Clap", sound: "clap", steps: CLAP24, gain: -8, rev: 0.12 },
      { name: "Open hat", sound: "openHat", steps: OFFBEAT, gain: -12 },
      { name: "Tambourine", sound: "tambourine", steps: "oxoxoxoxoxoxoxox", gain: -21, pan: -0.25 },
    ],
    bass: [
      {
        sound: "funkBass",
        notes:
          "D2 . D2 D3 . D2 . . C2 . D2 . . F2 . D2 | G1 . G1 G2 . G1 . . F1 . G1 . . B1 . D2 | C2 . C2 C3 . C2 . . B1 . C2 . . E2 . G2 | A1 . A1 A2 . A1 . . G1 . A1 . C2 . C#2 .",
        gain: -5,
        duck: 0.5,
      },
    ],
    harmony: [
      {
        sound: "discoStrum",
        notes:
          ". . Dm7 . Dm7 . . Dm7 . . Dm7 . Dm7 Dm7 . . | . . G7 . G7 . . G7 . . G7 . G7 G7 . . | . . Cmaj7 . Cmaj7 . . Cmaj7 . . Cmaj7 . Cmaj7 Cmaj7 . . | . . Am7 . Am7 . . Am7 . . Am7 . Am7 Am7 . .",
        gain: -8,
        rev: 0.12,
        duck: 0.65,
      },
    ],
    hook: [
      {
        sound: "discoStrings",
        notes:
          "A4 - - - - - - - - - - - C5 - A4 - | G4 - - - - - - - - - - - B4 - D5 - | E5 - - - - - - - - - - - D5 - B4 - | C5 - - - - - - - - - - - ~A4 - - -",
        gain: -14,
        rev: 0.25,
        duck: 0.65,
      },
    ],
  },
  acidhouse: {
    bpm: 122,
    bars: 4,
    mix: { hook: 2 },
    swing: 0.08,
    key: "A minor",
    room: 1,
    delay: 3,
    drums: [
      { name: "Kick", sound: "kick909", steps: FOUR },
      { name: "Clap", sound: "clap", steps: CLAP24, gain: -8 },
      { name: "Open hat", sound: "openHat", steps: OFFBEAT, gain: -14 },
      { name: "Closed hat", sound: "closedHat", steps: "x.x.x.x.x.x.x.xx", gain: -19 },
      { name: "Cowbell", sound: "cowbell", steps: "................|......x..x......", gain: -18, pan: 0.3 },
    ],
    bass: [
      {
        sound: "acid",
        notes:
          "A1 A1 ~A2! A1 . A1 ~C2 A1! G1 . A1 ~A2 A1! . E2 ~D2 | A1 A1 ~A2! A1 . A1 ~C2 A1! G1 . A1 ~A2 C2! ~D2 E2 ~G1",
        gain: -4,
        dly: 0.14,
        rev: 0.06,
      },
    ],
  },
  tropical: {
    bpm: 112,
    bars: 4,
    mix: { drums: -3, hook: 1 },
    swing: 0.1,
    key: "C major",
    room: 2.2,
    chords: { F: "F2 A3 C4 E4", G: "G2 B3 D4 G4", Am: "A2 C4 E4 G4", C: "C3 G3 C4 E4" },
    drums: [
      { name: "Kick", sound: "kickSoft", steps: FOUR },
      { name: "Snap", sound: "snap", steps: CLAP24, gain: -9, rev: 0.3 },
      { name: "Shaker", sound: "shaker", steps: "xoxoxoxoxoxoxoxo", gain: -20, pan: 0.25 },
      { name: "Bongo", sound: "bongo", steps: "...x..x....x.xx.", gain: -15, pan: -0.3, rev: 0.15 },
    ],
    bass: [
      {
        sound: "roundBass",
        notes:
          "F1 - . F1 . . F1 . . . F1 - . . C2 . | G1 - . G1 . . G1 . . . G1 - . . D2 . | A1 - . A1 . . A1 . . . A1 - . . G1 . | C2 - . C2 . . C2 . . . C2 - . . E1 .",
        gain: -4,
        duck: 0.4,
      },
    ],
    harmony: [
      {
        sound: "softPiano",
        notes:
          "F - - F - - F - - - F - - - F - | G - - G - - G - - - G - - - G - | Am - - Am - - Am - - - Am - - - Am - | C - - C - - C - - - C - - - C -",
        gain: -12,
        rev: 0.3,
        duck: 0.45,
      },
    ],
    hook: [
      {
        sound: "marimba",
        notes:
          "C5 . . E5 . . G5 . E5 . . C5 . D5 . . | D5 . . G5 . . D5 . B4 . . D5 . E5 . . | E5 . . G5 . . A5 . G5 . . E5 . D5 . . | E5 . . D5 . . C5 . . . G4 . C5 . . .",
        gain: -6,
        rev: 0.3,
        dly: 0.22,
      },
      {
        sound: "flute",
        notes:
          ". . . . . . . . . . . . . . . . | . . . . . . . . . . . . . . . . | . . . . . . . . . . . . . . . . | . . . . . . . . G5 - ~A5 - G5 - E5 -",
        gain: -15,
        rev: 0.45,
        dly: 0.3,
      },
    ],
  },

  // ---------- TECHNO ----------
  techno: {
    bpm: 132,
    bars: 4,
    mix: { drums: 1, harmony: -2, hook: -2 },
    key: "A minor",
    room: 3,
    delay: 3,
    chords: { Am: "A3 C4 E4" },
    drums: [
      { name: "Kick", sound: "kickTechno", steps: FOUR, rev: 0.05 },
      { name: "Closed hat", sound: "closedHat", steps: "xoxoxoxoxoxoxoxo", gain: -17, pan: 0.15 },
      { name: "Open hat", sound: "openHat", steps: OFFBEAT, gain: -14 },
      { name: "Clap", sound: "clap", steps: "............x... | ....x.......x...", gain: -13, rev: 0.35 },
      { name: "Metal", sound: "metal", steps: "...x..x..x..x..x", gain: -20, pan: -0.4, rev: 0.3, dly: 0.2 },
    ],
    bass: [
      {
        sound: "rumble",
        notes: ". A1 A1 A1 . A1 A1 A1 . A1 A1 A1 . A1 A1 A1",
        gain: -5,
        duck: 0.8,
      },
    ],
    harmony: [
      {
        sound: "dubStab",
        notes:
          ". . . . . . Am . . . . . . . . . | . . . . . . . . . . . Am . . . .",
        gain: -12,
        rev: 0.4,
        dly: 0.6,
        duck: 0.4,
      },
    ],
    hook: [
      {
        sound: "sequence",
        notes:
          "A3 . A3 C4 . A3 . E3 A3 . A3 C4 . G3 . A3",
        gain: -16,
        dly: 0.25,
        rev: 0.2,
        duck: 0.3,
      },
    ],
  },

  // ---------- TRANCE ----------
  trance: {
    bpm: 138,
    bars: 4,
    mix: { hook: 1.5 },
    key: "E minor",
    room: 3,
    delay: 3,
    chords: {
      Em: "E3 G3 B3 E4",
      C: "C3 G3 C4 E4",
      G: "G3 B3 D4 G4",
      D: "D3 A3 D4 F#4",
    },
    drums: [
      { name: "Kick", sound: "kick909", steps: FOUR },
      { name: "Clap", sound: "clap", steps: CLAP24, gain: -9, rev: 0.25 },
      { name: "Open hat", sound: "openHat", steps: OFFBEAT, gain: -11 },
      { name: "Closed hat", sound: "closedHat", steps: "x.xxx.xxx.xxx.xx", gain: -20, pan: 0.2 },
    ],
    bass: [
      {
        sound: "rollBass",
        notes:
          ". E1 E1 E1 . E1 E1 E1 . E1 E1 E1 . E1 E1 E1 | . C1 C1 C1 . C1 C1 C1 . C1 C1 C1 . C1 C1 C1 | . G1 G1 G1 . G1 G1 G1 . G1 G1 G1 . G1 G1 G1 | . D1 D1 D1 . D1 D1 D1 . D1 D1 D1 . D1 D1 D1",
        gain: -4,
        duck: 0.3,
      },
    ],
    harmony: [
      {
        sound: "supersaw",
        notes:
          "Em - - - - - - - - - - - - - - - | C - - - - - - - - - - - - - - - | G - - - - - - - - - - - - - - - | D - - - - - - - - - - - - - - -",
        gain: -11,
        rev: 0.35,
        duck: 0.75,
      },
    ],
    hook: [
      {
        sound: "tranceLead",
        notes:
          "B4 . . B4 . . E5 - . D5 . . B4 - - . | G4 . . G4 . . C5 - . B4 . . G4 - - . | B4 . . B4 . . D5 - . E5 . . G5 - - . | F#5 . . F#5 . . D5 - . E5 . . F#5 - - .",
        gain: -9,
        rev: 0.35,
        dly: 0.4,
        duck: 0.2,
      },
    ],
  },
  psytrance: {
    bpm: 145,
    bars: 4,
    mix: { bass: 1.5, hook: -1 },
    key: "E Phrygian",
    room: 1.4,
    delay: 3,
    drums: [
      { name: "Kick", sound: "kickPsy", steps: FOUR },
      { name: "Open hat", sound: "openHat", steps: OFFBEAT, gain: -14 },
      { name: "Closed hat", sound: "closedHat", steps: "x.xxx.xxx.xxx.xx", gain: -21, pan: 0.2 },
      { name: "Clap", sound: "clap", steps: CLAP24, gain: -15, rev: 0.2 },
    ],
    bass: [
      {
        sound: "psyBass",
        notes: ". E1 E1 E1 . E1 E1 E1 . E1 E1 E1 . E1 E1 E1",
        gain: -2,
      },
    ],
    hook: [
      {
        sound: "psyLead",
        notes:
          "E4 . E4 F4 . E4 G4 . E4 . B4 . ~A4 . F4 . | E4 . E4 F4 . E4 G4 . E5 . ~D5 . B4 . ~F4 .",
        gain: -12,
        dly: 0.35,
        rev: 0.15,
      },
      {
        sound: "zap",
        notes:
          ". . . . . . . . . . . . . . . . | . . . . . . . . . . . . E5 . . . | . . . . . . . . . . . . . . . . | . . . . . . . . E6 . . . B5 . . .",
        gain: -17,
        dly: 0.6,
        rev: 0.4,
        pan: -0.4,
      },
    ],
  },

  // ---------- BREAKBEAT & JUNGLE ----------
  dnb: {
    bpm: 174,
    bars: 4,
    mix: { bass: 1 },
    key: "F minor",
    room: 1.8,
    chords: { "Fm9": "F3 Ab3 C4 G4", "Dbmaj7": "Db3 F3 Ab3 C4" },
    drums: [
      { name: "Kick", sound: "kickDnb", steps: "x.........x..... | x.........x..... | x.........x..... | x.....x...x....." },
      { name: "Snare", sound: "snareDnb", steps: "....x.......x...", gain: -2, rev: 0.12 },
      { name: "Ghost snare", sound: "snareBreak", steps: ".......o.o.....o", gain: -13, pan: 0.1 },
      { name: "Hats", sound: "closedHat", steps: "x.x.x.x.x.x.x.x.", gain: -14, pan: 0.15 },
      { name: "Ride", sound: "ride", steps: "x...x...x...x...", gain: -20, pan: -0.2 },
    ],
    bass: [
      {
        sound: "reese",
        notes:
          "F1 - - - - - - . . . F1 - - . Ab1 - | - - - - . . . . . . . . C2 - ~Bb1 - | Db1 - - - - - - . . . Db1 - - . Eb1 - | - - - - - - . . F1 . Eb1 . ~C1 - - -",
        gain: -5,
        duck: 0.35,
      },
    ],
    harmony: [
      {
        sound: "warmPad",
        notes:
          "Fm9 - - - - - - - - - - - - - - - | - - - - - - - - - - - - - - - - | Dbmaj7 - - - - - - - - - - - - - - - | - - - - - - - - - - - - - - - -",
        gain: -13,
        rev: 0.45,
        duck: 0.25,
      },
    ],
    hook: [
      {
        sound: "vox",
        notes:
          "C5 - - - . . . . . . . . . . . . | . . . . . . . . Ab4 - ~C5 - . . . . | . . . . . . . . . . . . . . . . | . . . . . . . . . . . . . . . .",
        gain: -13,
        rev: 0.5,
        dly: 0.4,
      },
    ],
  },
  ukg: {
    bpm: 133,
    bars: 4,
    mix: { bass: 1 },
    swing: 0.32,
    key: "D minor",
    room: 1.2,
    chords: { Dm9: "D3 F3 C4 E4", Gm7: "G2 Bb3 D4 F4", Bbmaj7: "Bb2 A3 D4 F4", A7: "A2 C#4 E4 G4" },
    drums: [
      { name: "Kick", sound: "kickTight", steps: "x.........x..... | x.........x....x" },
      { name: "Snare", sound: "clap", steps: CLAP24, gain: -6, rev: 0.15 },
      { name: "Rim", sound: "rim", steps: ".......x.x...... | ...x...x.x....x.", gain: -11, pan: -0.25, rev: 0.12 },
      { name: "Closed hat", sound: "closedHat", steps: "..xo..xx..xo..xx", gain: -14, pan: 0.2 },
      { name: "Open hat", sound: "openHat", steps: "......x.......x.", gain: -16 },
    ],
    bass: [
      {
        sound: "bounceBass",
        notes:
          "D1 . . D2 . . . D1 . . . F1 . ~A1 . . | G1 . . G2 . . . G1 . . . Bb1 . ~G1 . . | Bb1 . . Bb1 . . . D2 . . . Bb1 . ~F1 . . | A1 . . A1 . . . C#2 . . . A1 . ~E1 . .",
        gain: -3,
      },
    ],
    harmony: [
      {
        sound: "organ",
        notes:
          ". . Dm9 . . . Dm9 . . . . Dm9 . . . . | . . Gm7 . . . Gm7 . . . . Gm7 . . . . | . . Bbmaj7 . . . Bbmaj7 . . . . Bbmaj7 . . . . | . . A7 . . . A7 . . . . A7 . . A7 .",
        gain: -9,
        rev: 0.2,
      },
    ],
    hook: [
      {
        sound: "vox",
        notes:
          ". . . . . . A4 . . A4 . . D5 . . . | . . . . F5 . ~D5 - . . . . . . . . | . . . . . . A4 . . A4 . . D5 . . . | . . . . E5 . . E5 . ~C#5 - . . . . .",
        gain: -10,
        rev: 0.25,
        dly: 0.25,
      },
    ],
  },
  bigbeat: {
    bpm: 122,
    bars: 4,
    mix: { drums: 1 },
    swing: 0.14,
    key: "E minor",
    room: 0.8,
    chords: { E5: "E3 B3 E4", G5: "G3 D4 G4", A5: "A3 E4 A4" },
    drums: [
      { name: "Kick", sound: "kickBreak", steps: "x.x.......xx.... | x.x....x..x.....", gain: 1 },
      { name: "Snare", sound: "snareBreak", steps: "....x..o.o..x..o | ....x..o.o..x.o.", gain: -1, rev: 0.14 },
      { name: "Hats", sound: "openHat", steps: "x.x.x.x.x.x.x.x.", gain: -15 },
      { name: "Crash", sound: "crash", steps: "x...............|................|................|................", gain: -16 },
    ],
    bass: [
      {
        sound: "rockBass",
        notes:
          "E1 . E1 . . . G1 . . E1 . . D1 . . . | E1 . E1 . . . G1 . A1 . . G1 . E1 . . | E1 . E1 . . . G1 . . E1 . . D1 . . . | E1 . E1 . . . B1 . A1 . ~G1 . D1 . . .",
        gain: -4,
      },
    ],
    harmony: [
      {
        sound: "brass",
        notes:
          "E5 . . . . . . . . . . . . . . . | . . . . . . . . . . . . . . G5 . | E5 . . . . . . . . . . . . . . . | . . . . . . . . A5 . . . G5 . . .",
        gain: -12,
        rev: 0.2,
      },
    ],
    hook: [
      {
        sound: "acid",
        notes:
          ". . . . . . . . . . . . . . . . | . . . . . . . . . . . . . . . . | E2 E2 ~E3 E2 . G2 ~E2 . E2 . ~E3 D2 E2 . G2 ~A2 | E2 E2 ~E3 E2 . G2 ~E2 . E2 . ~E3 D2 E2 . B2 ~A2",
        gain: -12,
        dly: 0.15,
      },
      {
        sound: "voxLow",
        notes:
          ". . . . . . . . . . . . . . . . | . . . . E3 . . E3 . ~G3 - . . . . . | . . . . . . . . . . . . . . . . | . . . . . . . . . . . . . . . .",
        gain: -10,
        rev: 0.15,
      },
    ],
  },
  jungle: {
    bpm: 164,
    bars: 4,
    mix: { drums: 1, harmony: -1 },
    key: "A minor",
    room: 2.4,
    delay: 3,
    chords: { Am9: "A3 C4 E4 B4", Fmaj7: "F3 A3 C4 E4" },
    drums: [
      { name: "Kick", sound: "kickBreak", steps: "x.x.......xx.... | x.x.......xx.... | x.x.......x..... | ..xx......x....." },
      { name: "Snare", sound: "snareBreak", steps: "....x..o.o..x..o | ....x..o.o..x..o | ....x..o.o....x. | .o..x..o.ot.r.x.", gain: -1, rev: 0.1 },
      { name: "Ride", sound: "ride", steps: "x.x.x.x.x.x.x.x.", gain: -15, pan: 0.15 },
      { name: "Shaker", sound: "shaker", steps: "oxoxoxoxoxoxoxox", gain: -21, pan: -0.3 },
    ],
    bass: [
      {
        sound: "dubSub",
        notes:
          "A1 - - - - - . . . . A1 - - - C2 - | - - . . . . . . E1 - - - ~G1 - - . | F1 - - - - - . . . . F1 - - - A1 - | - - . . . . . . E1 - - - - - - .",
        gain: -1,
      },
    ],
    harmony: [
      {
        sound: "warmPad",
        notes:
          "Am9 - - - - - - - - - - - - - - - | - - - - - - - - - - - - - - - - | Fmaj7 - - - - - - - - - - - - - - - | - - - - - - - - - - - - - - - -",
        gain: -13,
        rev: 0.5,
      },
    ],
    hook: [
      {
        sound: "voxLow",
        notes:
          ". . . . . . . . . . . . . . . . | . . . . . . E3 . E3 . ~G3 - . . . . | . . . . . . . . . . . . . . . . | . . . . . . . . . . . . . . . .",
        gain: -9,
        rev: 0.3,
        dly: 0.45,
      },
    ],
  },

  // ---------- BASS MUSIC ----------
  dubstep: {
    bpm: 140,
    bars: 4,
    mix: { bass: 3 },
    swing: 0.08,
    key: "F minor",
    room: 2,
    chords: { Fm: "F3 Ab3 C4", Db: "Db3 F3 Ab3" },
    drums: [
      { name: "Kick", sound: "kickDub", steps: "x............... | x.....x......... | x............... | x.....x...x....." },
      { name: "Snare", sound: "snareDub", steps: "........x.......", gain: -1, rev: 0.2 },
      { name: "Hats", sound: "closedHat", steps: "..x...x...x..xx. | ..x..tx...x...x.", gain: -14, pan: 0.2 },
    ],
    bass: [
      {
        sound: "wobble",
        notes:
          "F1@2 - - - - - - - . . F1@3 - - - - - | F1@4 - - - - - - . Ab1@2 - - - ~Eb1@6 - - - | F1@2 - - - - - - - . . F1@3 - - - - - | Db1@4 - - - - - . . Eb1@3 - - - ~C1@8 - - -",
        gain: -4,
      },
    ],
    harmony: [
      {
        sound: "darkPad",
        notes:
          "Fm - - - - - - - - - - - - - - - | - - - - - - - - - - - - - - - - | Fm - - - - - - - - - - - - - - - | Db - - - - - - - - - - - - - - -",
        gain: -17,
        rev: 0.4,
      },
    ],
    hook: [
      {
        sound: "growl",
        notes:
          ". . . . . . . . . . . . . . . . | . . . . . . . . . . . . . . . . | . . . . . . . . C3@4 . Ab2@6 . F2@4 - - - | . . . . . . . . . . . . . . . .",
        gain: -9,
        rev: 0.1,
      },
    ],
  },
  futurebass: {
    bpm: 150,
    bars: 4,
    mix: { harmony: 4 },
    key: "C major",
    room: 2.4,
    chords: {
      Fmaj9: "F3 A3 C4 E4 G4",
      G6: "G3 B3 D4 E4",
      Em7: "E3 G3 B3 D4 G4",
      Am9: "A3 C4 E4 G4 B4",
    },
    drums: [
      { name: "Kick", sound: "kickTight", steps: "x.........x..... | x.....x........." },
      { name: "Snare", sound: "snareTrap", steps: "........x.......", gain: -1, rev: 0.25 },
      { name: "Hats", sound: "closedHat", steps: "x.x.x.xtx.x.xrx. | x.x.xtx.x.x.x.xr", gain: -16, pan: 0.2 },
      { name: "Crash", sound: "crash", steps: "x...............|................|................|................", gain: -17, rev: 0.2 },
    ],
    bass: [
      {
        sound: "sub808",
        notes:
          "F1 - - - - - - . . . F1 - - - . . | G1 - - - - - G1 - - - . . . . . . | E1 - - - - - - . . . E1 - - - . . | A1 - - - - - A1 - - - . . ~G1 - - -",
        gain: -4,
        duck: 0.3,
      },
    ],
    harmony: [
      {
        sound: "wobbleChord",
        notes:
          "Fmaj9@2 - - - - - Fmaj9@2 - . . Fmaj9@4 - - - - - | G6@2 - - - - - G6@2 - . . G6@3 - - - - - | Em7@2 - - - - - Em7@2 - . . Em7@4 - - - - - | Am9@2 - - - - - Am9@4 - - - . . Am9@4 - - -",
        gain: -5,
        rev: 0.3,
        duck: 0.7,
      },
    ],
    hook: [
      {
        sound: "vox",
        notes:
          "G5 . . E5 . . G5 . . . C5 . D5 . ~E5 - | D5 . . B4 . . D5 . . . G4 . B4 . ~D5 - | B4 . . G5 . . E5 . . . B4 . D5 . ~E5 - | C5 . . E5 . . G5 . . . E5 . ~C5 - - .",
        gain: -9,
        rev: 0.3,
        dly: 0.3,
        duck: 0.2,
      },
    ],
  },
  trap: {
    bpm: 140,
    bars: 4,
    mix: { bass: 2, hook: 0.5 },
    key: "F minor",
    room: 1.6,
    chords: { F5: "F3 C4 F4", Gb5: "Gb3 Db4 Gb4" },
    drums: [
      { name: "Kick", sound: "kickDub", steps: "x.....x......... | x.....x...x.....", gain: -3 },
      { name: "Snare", sound: "snareTrap", steps: "........x.......", gain: -1, rev: 0.2 },
      { name: "Hats", sound: "closedHat", steps: "x.x.x.t.x.x.xrx. | x.xtx.x.x.r.x.tt", gain: -13, pan: 0.15 },
      { name: "Open hat", sound: "openHat", steps: "..............x.", gain: -17 },
    ],
    bass: [
      {
        sound: "sub808",
        notes:
          "F1 - - - - - F1 - - - - - . . . . | F1 - - - - - F1 - . . ~Ab1 - - - ~Gb1 - | F1 - - - - - F1 - - - - - . . . . | Gb1 - - - - - Gb1 - . . ~F1 - - - - -",
        gain: -2,
      },
    ],
    harmony: [
      {
        sound: "bell",
        notes:
          "F5 . . . Ab5 . . . . . Gb5 . F5 . . . | C5 . . . . . . . . . Db5 . C5 . . . | F5 . . . Ab5 . . . . . Gb5 . F5 . . . | Db5 . . . . . . . . . C5 . Db5 . . .",
        gain: -15,
        rev: 0.45,
        dly: 0.2,
      },
    ],
    hook: [
      {
        sound: "brass",
        notes:
          "F5 - . F5 . . F5 - . . . . . . . . | . . . . . . . . . . . . . . Gb5 . | F5 - . F5 . . F5 - . . . . . . . . | Gb5 - . Gb5 . . F5 - - . . . . . . .",
        gain: -7,
        rev: 0.25,
      },
    ],
  },
  meldubstep: {
    bpm: 145,
    bars: 4,
    mix: { harmony: 3, hook: 1 },
    key: "F minor",
    room: 3.2,
    delay: 3,
    chords: {
      Db: "Db3 Ab3 Db4 F4",
      Eb: "Eb3 Bb3 Eb4 G4",
      Fm: "F3 C4 F4 Ab4",
      Ab: "Ab2 Eb4 Ab4 C5",
    },
    drums: [
      { name: "Kick", sound: "kickDub", steps: "x............... | x.........x....." },
      { name: "Snare", sound: "snareDub", steps: "........x.......", gain: -1, rev: 0.35 },
      { name: "Hats", sound: "closedHat", steps: "x...x...x...x...", gain: -15, pan: 0.2 },
      { name: "Crash", sound: "crash", steps: "x...............|................", gain: -15, rev: 0.25 },
    ],
    bass: [
      {
        sound: "sub",
        notes:
          "Db1 - - - - - - - - - - - - - . . | Eb1 - - - - - - - - - - - - - . . | F1 - - - - - - - - - - - - - . . | Ab1 - - - - - - - - - . . Eb1 - . .",
        gain: -4,
        duck: 0.3,
      },
    ],
    harmony: [
      {
        sound: "supersaw",
        notes:
          "Db - - - - - - - - - - - - - - - | Eb - - - - - - - - - - - - - - - | Fm - - - - - - - - - - - - - - - | Ab - - - - - - - - - - - - - - -",
        gain: -7,
        rev: 0.4,
        duck: 0.55,
      },
    ],
    hook: [
      {
        sound: "tranceLead",
        notes:
          "F5 - - - ~Ab5 - - - C5 - - - Db5 - Eb5 - | G5 - - - ~F5 - - - Eb5 - - - . . . . | Ab5 - - - ~G5 - - - F5 - - - Eb5 - C5 - | Eb5 - - - - - - - ~F5 - - - . . . .",
        gain: -11,
        rev: 0.45,
        dly: 0.4,
      },
      {
        sound: "growl",
        notes:
          ". . . . . . . . . . . . . . . . | . . . . . . . . . . . . Eb2@6 - Eb2@4 . | . . . . . . . . . . . . . . . . | . . . . . . . . . . . . Ab1@4 - ~Eb2@8 -",
        gain: -13,
      },
    ],
  },
  glitchhop: {
    bpm: 105,
    bars: 4,
    mix: { bass: 1.5 },
    swing: 0.24,
    key: "E minor",
    room: 0.9,
    chords: { Em7: "E3 G3 B3 D4", A7: "A2 G3 C#4 E4" },
    drums: [
      { name: "Kick", sound: "kickDub", steps: "x.....x...x..... | x..x......x..x.." },
      { name: "Snare", sound: "snareTrap", steps: "....x.......x... | ....x.......x..r", gain: -3, rev: 0.12 },
      { name: "Hats", sound: "closedHat", steps: "x.xox.xtx.xox.xo | x.xox.r.x.toxoxr", gain: -15, pan: 0.2 },
      { name: "Glitch", sound: "metal", steps: "................ | .........rr.t...", gain: -17, pan: -0.4 },
    ],
    bass: [
      {
        sound: "gateBass",
        notes:
          "E1@4 - - . E1 E1 . . G1@4 - . E1 . . D1 . | E1@4 - - . E1 E1 . . B1@4 - . A1 . ~G1 . . | E1@4 - - . E1 E1 . . G1@4 - . E1 . . D1 . | A1@4 - - . A1 A1 . . G1 . G1 G1 . E1@8 - -",
        gain: -3,
      },
    ],
    harmony: [
      {
        sound: "rhodes",
        notes:
          ". . . Em7 . . Em7 . . . . . . . . . | . . . Em7 . . . . . . . . . . . . | . . . Em7 . . Em7 . . . . . . . . . | . . . A7 . . . . . . A7 . . . . .",
        gain: -9,
        rev: 0.15,
      },
    ],
    hook: [
      {
        sound: "vox",
        notes:
          ". . . . . . . . . . . . . . . . | . . . . . . . . B4 B4 B4 . ~E5 . D5 . | . . . . . . . . . . . . . . . . | . . . . . . . . . . . . . . . .",
        gain: -11,
        dly: 0.2,
        rev: 0.1,
      },
    ],
  },

  // ---------- HARD DANCE ----------
  hardstyle: {
    bpm: 152,
    bars: 4,
    mix: { drums: 1.5, hook: 1 },
    key: "E minor",
    room: 2.8,
    delay: 3,
    chords: { Em: "E3 B3 E4 G4", C: "C3 G3 C4 E4", G: "G3 B3 D4 G4", D: "D3 A3 D4 F#4" },
    drums: [
      { name: "Kick", sound: "kickHard", steps: FOUR, tune: ["E1", "C1", "G1", "D1"], gain: 0 },
      { name: "Open hat", sound: "openHat", steps: OFFBEAT, gain: -16 },
      { name: "Clap", sound: "clap", steps: CLAP24, gain: -13, rev: 0.2 },
    ],
    bass: [
      {
        sound: "reverseBass",
        notes:
          ". . E1 - . . E1 - . . E1 - . . E1 - | . . C1 - . . C1 - . . C1 - . . C1 - | . . G1 - . . G1 - . . G1 - . . G1 - | . . D1 - . . D1 - . . D1 - . . D1 -",
        gain: -6,
        duck: 0.6,
      },
    ],
    harmony: [
      {
        sound: "supersaw",
        notes:
          "Em - - - - - - - - - - - - - - - | C - - - - - - - - - - - - - - - | G - - - - - - - - - - - - - - - | D - - - - - - - - - - - - - - -",
        gain: -14,
        rev: 0.35,
        duck: 0.7,
      },
    ],
    hook: [
      {
        sound: "screech",
        notes:
          "B4 - . B4 - . E5 - - - D5 - B4 - . . | G4 - . G4 - . C5 - - - B4 - G4 - . . | B4 - . B4 - . D5 - - - E5 - G5 - . . | F#5 - . F#5 - . E5 - - - D5 - F#5 - . .",
        gain: -8,
        rev: 0.35,
        dly: 0.25,
        duck: 0.35,
      },
    ],
  },
  happyhardcore: {
    bpm: 170,
    bars: 4,
    mix: { harmony: 1, hook: 1 },
    key: "C major",
    room: 1.8,
    chords: { C: "C4 E4 G4 C5", G: "B3 D4 G4 B4", Am: "A3 C4 E4 A4", F: "A3 C4 F4 A4" },
    drums: [
      { name: "Kick", sound: "kickHeavy", steps: FOUR },
      { name: "Snare", sound: "snareBreak", steps: "....x..o.o..x..o", gain: -9, rev: 0.1 },
      { name: "Open hat", sound: "openHat", steps: OFFBEAT, gain: -12 },
    ],
    bass: [
      {
        sound: "donk",
        notes:
          ". . C2 . . . C2 . . . C2 . . . C2 . | . . G1 . . . G1 . . . G1 . . . G1 . | . . A1 . . . A1 . . . A1 . . . A1 . | . . F1 . . . F1 . . . F1 . . . F1 .",
        gain: -4,
      },
    ],
    harmony: [
      {
        sound: "piano",
        notes:
          "C . . C . . C . . . C . C . . . | G . . G . . G . . . G . G . . . | Am . . Am . . Am . . . Am . Am . . . | F . . F . . F . . . F . G . G .",
        gain: -7,
        rev: 0.25,
      },
    ],
    hook: [
      {
        sound: "vox",
        notes:
          "G5 - . E5 . . G5 - . . A5 . G5 - . . | D5 - . D5 . . G5 - . . B5 . A5 - . . | C6 - . B5 . . A5 - . . G5 . E5 - . . | F5 - . G5 . . A5 - . . B5 . ~C6 - - .",
        gain: -10,
        rev: 0.3,
        dly: 0.2,
      },
    ],
  },
  gabber: {
    bpm: 180,
    bars: 4,
    mix: { drums: 3, hook: -1 },
    key: "E minor",
    room: 1.2,
    chords: { Em: "E3 G3 B3 E4", Fm: "F3 Ab3 C4 F4" },
    drums: [
      { name: "Kick", sound: "kickGabber", steps: "x...x...x...x... | x...x...x...x... | x...x...x...x... | x...x...x.x.x.x.", tune: ["E1", "E1", "E1", "G1"] },
      { name: "Open hat", sound: "openHat", steps: OFFBEAT, gain: -15 },
    ],
    harmony: [
      {
        sound: "raveStab",
        notes:
          "Em . . Em . . Em . . . . . . . . . | . . . . . . . . . . . . . . . . | Em . . Em . . Em . . . . . . . . . | Fm . . Fm . . Em . . . . . . . . .",
        gain: -9,
        rev: 0.25,
        duck: 0.3,
      },
    ],
    hook: [
      {
        sound: "hoover",
        notes:
          ". . . . . . . . . . . . . . . . | E3 - - - - - ~G3 - - - ~D3 - - - . . | . . . . . . . . . . . . . . . . | . . . . . . . . . . . . . . . .",
        gain: -7,
        rev: 0.2,
        duck: 0.3,
      },
      {
        sound: "voxLow",
        notes:
          ". . . . . . . . . . . . . . . . | . . . . . . . . . . . . . . . . | . . . . . . . . E3 . E3 . E3 . . . | . . . . . . . . . . . . . . . .",
        gain: -7,
        rev: 0.1,
      },
    ],
  },

  // ---------- GLOBAL ----------
  phonk: {
    bpm: 132,
    bars: 4,
    mix: { bass: 1, hook: 2 },
    key: "F# minor",
    room: 1,
    drums: [
      { name: "Kick", sound: "kickHeavy", steps: "x...x...x...x... | x...x...x...x.x." },
      { name: "Clap", sound: "clapBig", steps: CLAP24, gain: -7 },
      { name: "Hats", sound: "closedHat", steps: "x.x.x.x.x.x.xtx. | x.x.xrx.x.x.x.tt", gain: -13, pan: 0.15 },
      { name: "Open hat", sound: "openHat", steps: OFFBEAT, gain: -18 },
    ],
    bass: [
      {
        sound: "dirty808",
        notes:
          "F#1 - - - . . F#1 - . . F#1 - . . A1 - | F#1 - - - . . F#1 - . . ~E1 - - - . . | D1 - - - . . D1 - . . D1 - . . E1 - | F#1 - - - . . F#1 - . . ~C#2 - ~B1 - . .",
        gain: -5,
        duck: 0.45,
      },
    ],
    hook: [
      {
        sound: "cowbellLead",
        notes:
          "F#5 . F#5 A5 . F#5 . E5 F#5 . . C#5 . E5 . . | F#5 . F#5 A5 . F#5 . B5 A5 . . F#5 . E5 . . | D5 . D5 F#5 . D5 . C#5 D5 . . A4 . C#5 . . | F#5 . F#5 A5 . C#6 . B5 A5 . F#5 . E5 . C#5 .",
        gain: -5,
        rev: 0.15,
      },
      {
        sound: "voxLow",
        notes:
          ". . . . . . . . . . . . . . . . | . . . . . . . . . . C#3 . C#3 . ~B2 - | . . . . . . . . . . . . . . . . | . . . . . . . . . . . . . . . .",
        gain: -12,
        rev: 0.2,
      },
    ],
  },
  amapiano: {
    bpm: 112,
    bars: 4,
    mix: { drums: -2, bass: 2, harmony: 1 },
    swing: 0.12,
    key: "F minor",
    room: 2.6,
    chords: {
      Fm9: "F3 Ab3 C4 Eb4 G4",
      Dbmaj9: "Db3 F3 Ab3 C4 Eb4",
      Ebmaj7: "Eb3 G3 Bb3 D4",
      Cm7: "C3 Eb3 G3 Bb3",
    },
    drums: [
      { name: "Shaker", sound: "shaker", steps: "xoXoxoXoxoXoxoXo", gain: -11, pan: 0.15 },
      { name: "Kick", sound: "kickSoft", steps: "x...x...x...x... | x...x...x...x... | x...x...x...x... | ................", gain: -5 },
      { name: "Rim", sound: "rim", steps: "...x..x....x..x. | ...x..x...x..x..", gain: -11, pan: -0.3, rev: 0.25 },
      { name: "Snare", sound: "snap", steps: "............x... | ......x.....x.o.", gain: -13, rev: 0.25 },
    ],
    bass: [
      {
        sound: "logDrum",
        notes:
          ". . . F1! . . F1 . ~Ab1 . . F1 . . C2 . | . . . Db2! . . Db2 . ~C2 . . Ab1 . Db2 . . | . . . Eb1! . . Eb1 . ~G1 . . Bb1 . . Eb2 . | C2 . C2 . ~Bb1 . . G1! . C2 . C2 ~Eb2 . C2 .",
        gain: 0,
        rev: 0.05,
      },
    ],
    harmony: [
      {
        sound: "softPiano",
        notes:
          "Fm9 - - . . . Fm9 - - - - . . . . . | Dbmaj9 - - . . . Dbmaj9 - - - - . . . . . | Ebmaj7 - - . . . Ebmaj7 - - - - . . . . . | Cm7 - - . . . Cm7 - - - - . . . . .",
        gain: -9,
        rev: 0.4,
      },
      {
        sound: "warmPad",
        notes:
          "Fm9 - - - - - - - - - - - - - - - | Dbmaj9 - - - - - - - - - - - - - - - | Ebmaj7 - - - - - - - - - - - - - - - | Cm7 - - - - - - - - - - - - - - -",
        gain: -19,
        rev: 0.4,
      },
    ],
    hook: [
      {
        sound: "flute",
        notes:
          ". . . . . . . . . . . . C5 . Eb5 . | F5 - - - ~Eb5 - . . . . . . . . . . | . . . . . . . . . . . . G4 . Bb4 . | C5 - - - . . . . . . . . . . . .",
        gain: -13,
        rev: 0.5,
        dly: 0.35,
      },
    ],
  },
  moombahton: {
    bpm: 108,
    bars: 4,
    mix: { hook: 1 },
    key: "G minor",
    room: 1.2,
    chords: { Gm: "G3 Bb3 D4", Eb: "Eb3 G3 Bb3", F: "F3 A3 C4" },
    drums: [
      { name: "Kick", sound: "kickHeavy", steps: FOUR },
      { name: "Dembow snare", sound: "snareTrap", steps: "...x..x....x..x.", gain: -5, rev: 0.12 },
      { name: "Open hat", sound: "openHat", steps: OFFBEAT, gain: -16 },
      { name: "Tom", sound: "tom", steps: "................ | ..............xx", gain: -8, pan: -0.3 },
    ],
    bass: [
      {
        sound: "sub808",
        notes:
          "G1 - . G1 . . G1 - G1 - . G1 . . F1 . | G1 - . G1 . . G1 - ~Bb1 - - . ~F1 - . . | Eb1 - . Eb1 . . Eb1 - Eb1 - . Eb1 . . F1 . | F1 - . F1 . . F1 - ~A1 - - . ~D1 - . .",
        gain: -3,
        duck: 0.35,
      },
    ],
    harmony: [
      {
        sound: "stab",
        notes:
          ". . . Gm . . Gm . . . . Gm . . Gm . | . . . Gm . . Gm . . . . . . . . . | . . . Eb . . Eb . . . . Eb . . Eb . | . . . F . . F . . . . . . . . .",
        gain: -11,
        rev: 0.15,
        duck: 0.35,
      },
    ],
    hook: [
      {
        sound: "squeal",
        notes:
          "D5 - . D5 . ~G5 . . D5 - . F5 . ~D5 . . | D5 - . D5 . ~G5 . . ~Bb5 - . ~A5 . ~G5 . . | D5 - . D5 . ~G5 . . D5 - . F5 . ~D5 . . | C5 - . C5 . ~F5 . . ~A5 - ~G5 - ~F5 - . .",
        gain: -10,
        rev: 0.15,
        dly: 0.15,
      },
    ],
  },

  // ---------- RETRO ----------
  synthwave: {
    bpm: 96,
    bars: 4,
    mix: { drums: -1, harmony: 1, hook: 1 },
    key: "A minor",
    room: 3,
    delay: 3,
    chords: {
      Am: "A3 C4 E4 A4",
      F: "F3 A3 C4 F4",
      C: "C3 G3 C4 E4",
      G: "G3 B3 D4 G4",
    },
    drums: [
      { name: "Kick", sound: "kick909", steps: "x.......x.x..... | x.......x......." },
      { name: "Snare", sound: "snareGated", steps: CLAP24, gain: -2 },
      { name: "Hats", sound: "closedHat", steps: "x.x.x.x.x.x.x.x.", gain: -17 },
      { name: "Tom", sound: "tom", steps: "................|................|................|..........x.x.xx", gain: -8, rev: 0.3, pan: -0.2 },
    ],
    bass: [
      {
        sound: "synthBass",
        notes:
          "A1 A1 A2 A1 A1 A1 A2 A1 A1 A1 A2 A1 A1 A1 A2 A1 | F1 F1 F2 F1 F1 F1 F2 F1 F1 F1 F2 F1 F1 F1 F2 F1 | C2 C2 C3 C2 C2 C2 C3 C2 C2 C2 C3 C2 C2 C2 C3 C2 | G1 G1 G2 G1 G1 G1 G2 G1 G1 G1 G2 G1 G1 G1 B1 G1",
        gain: -6,
      },
    ],
    harmony: [
      {
        sound: "retroPad",
        notes:
          "Am - - - - - - - - - - - - - - - | F - - - - - - - - - - - - - - - | C - - - - - - - - - - - - - - - | G - - - - - - - - - - - - - - -",
        gain: -12,
        rev: 0.35,
      },
    ],
    hook: [
      {
        sound: "retroLead",
        notes:
          "E5 - - - - - D5 - C5 - - - ~A4 - - - | C5 - - - - - . . A4 - C5 - ~D5 - - - | E5 - - - - - G5 - ~E5 - - - D5 - C5 - | D5 - - - - - - - ~B4 - - - . . . .",
        gain: -10,
        rev: 0.4,
        dly: 0.35,
      },
    ],
  },
};

// ---------------------------------------------------------------------------
// Parsing helpers shared by the audio engine, the step grid and the map.
// ---------------------------------------------------------------------------

/** Split a pattern into bars. */
export function toBars(pattern: string): string[] {
  return pattern.split("|").map((b) => b.trim());
}

/** Drum steps for one bar (0-based; wraps if the pattern is shorter). */
export function drumBar(part: DrumPart, bar: number): string {
  const bars = toBars(part.steps);
  return bars[bar % bars.length];
}

/** Note tokens for one bar (0-based; wraps if the pattern is shorter). */
export function noteBar(part: NotePart, bar: number): string[] {
  const bars = toBars(part.notes);
  return bars[bar % bars.length].split(/\s+/);
}
