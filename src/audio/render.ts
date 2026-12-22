/**
 * Renders a Loop (src/data/loops.ts) to four stereo stems: drums, bass, harmony
 * and hook. Keeping them separate is what lets people switch each layer on and
 * off while the loop plays.
 *
 * To make the loop seamless, rendering starts up to two bars early and that lead
 * -in is thrown away. By then the echoes and reverb from the end of the loop are
 * already ringing, just as they will be on every repeat.
 */

import { STEMS, drumBar, noteBar, type Loop, type StemId } from "../data/loops";
import { chorus, dbToGain, noteToHz, pingPong, reverb } from "./dsp";
import { makeDrum } from "./drums";
import { PATCHES, type Patch } from "./sounds";
import { renderNote, type NoteEvent } from "./voices";

export type Stereo = [Float32Array, Float32Array];
export type RenderedLoop = {
  sampleRate: number;
  length: number;
  stems: Partial<Record<StemId, Stereo>>;
};

type Bus = { l: Float32Array; r: Float32Array; rev: Float32Array; dly: Float32Array; duck: number };

const newBus = (n: number): Bus => ({
  l: new Float32Array(n),
  r: new Float32Array(n),
  rev: new Float32Array(n),
  dly: new Float32Array(n),
  duck: 0,
});

/** Add a part into its stem, splitting some of it off to the reverb and delay. */
function mixIn(
  bus: Bus,
  l: Float32Array,
  r: Float32Array,
  opts: { pan?: number; rev?: number; dly?: number },
  duck: Float32Array | null,
  depth: number,
): void {
  const pan = opts.pan ?? 0;
  const gl = Math.min(1, 1 - pan);
  const gr = Math.min(1, 1 + pan);
  const rev = opts.rev ?? 0;
  const dly = opts.dly ?? 0;
  for (let i = 0; i < l.length; i++) {
    const g = duck && depth ? 1 - depth * duck[i] : 1;
    const a = l[i] * gl;
    const b = r[i] * gr;
    bus.l[i] += a * g;
    bus.r[i] += b * g;
    const mid = (a + b) * 0.5;
    if (rev) bus.rev[i] += mid * rev;
    if (dly) bus.dly[i] += mid * dly;
  }
  if (rev || dly) bus.duck = Math.max(bus.duck, depth);
}

export function renderLoop(loop: Loop, sr = 44100): RenderedLoop {
  const step = 60 / loop.bpm / 4; // seconds per 16th
  const lead = Math.min(2, loop.bars);
  const leadSamples = Math.round(lead * 16 * step * sr);
  const length = Math.round(loop.bars * 16 * step * sr);
  const total = leadSamples + length;
  const swing = (loop.swing ?? 0) * step;

  /** Sample position of a step, counting from the start of the lead-in. */
  const at = (bar: number, s: number) =>
    Math.round(((bar * 16 + s) * step + (s % 2 === 1 ? swing : 0)) * sr);
  /** Which bar of the loop a rendered bar corresponds to. */
  const loopBar = (bar: number) => (((bar - lead) % loop.bars) + loop.bars) % loop.bars;
  const bars = lead + loop.bars;
  const loopPhase = (sample: number) => ((sample - leadSamples) / length + 1) % 1;

  const buses = Object.fromEntries(STEMS.map((s) => [s, newBus(total)])) as Record<StemId, Bus>;

  // ---- drums ----
  const kicks: number[] = [];
  loop.drums.forEach((part, pi) => {
    const l = new Float32Array(total);
    const isKick = part.sound.startsWith("kick");
    const hits = new Map<string, Float32Array>();
    const gain = dbToGain(part.gain ?? 0);
    const closed = part.sound === "closedHat";
    for (let bar = 0; bar < bars; bar++) {
      const steps = drumBar(part, loopBar(bar));
      const tune = part.tune?.[loopBar(bar) % part.tune.length];
      const key = tune ?? "";
      if (!hits.has(key)) hits.set(key, makeDrum(part.sound, sr, tune));
      const hit = hits.get(key)!;
      for (let s = 0; s < 16; s++) {
        const c = steps[s];
        if (c === "." || c === undefined) continue;
        const start = at(bar, s);
        if (isKick) kicks.push(start);
        // Rolls split one step into two or three quick hits that get louder.
        const count = c === "r" ? 2 : c === "t" ? 3 : 1;
        for (let k = 0; k < count; k++) {
          const from = start + Math.round((k * step * sr) / count);
          // Small level changes stop repeated hits sounding like a typewriter.
          const human = isKick ? 1 : 0.93 + 0.07 * Math.sin(bar * 7.3 + s * 2.1 + pi);
          const vel =
            (c === "X" ? 1.25 : c === "o" ? 0.42 : count > 1 ? 0.6 + (0.3 * k) / count : 1) * human;
          const end = Math.min(hit.length, total - from, closed && count > 1 ? step * sr : Infinity);
          for (let i = 0; i < end; i++) l[from + i] += hit[i] * vel * gain;
        }
      }
    }
    mixIn(buses.drums, l, l, part, null, 0);
  });

  // ---- sidechain: how far "down" the mix should be at each moment, 1 → 0 ----
  const duck = new Float32Array(total);
  const recover = Math.min(0.3, step * 4 * 0.82) * sr;
  for (const k of kicks) {
    for (let i = 0; i < recover && k + i < total; i++) {
      const t = i / recover;
      const v = i < 90 ? i / 90 : 1 - t * t * (3 - 2 * t);
      if (v > duck[k + i]) duck[k + i] = v;
    }
  }

  // ---- pitched parts ----
  const chords = loop.chords ?? {};
  for (const stem of ["bass", "harmony", "hook"] as const) {
    (loop[stem] ?? []).forEach((part, pi) => {
      const patch: Patch = PATCHES[part.sound];
      const l = new Float32Array(total);
      const r = new Float32Array(total);

      // Flatten the bars into one list of steps, then join holds onto their note.
      const tokens: string[] = [];
      for (let bar = 0; bar < bars; bar++) tokens.push(...noteBar(part, loopBar(bar)));
      // Loops repeat a lot of notes. Render each distinct one once and reuse it.
      const cache = new Map<string, Stereo>();
      const sweeps = Boolean(patch.filter?.sweep);
      let prevHz: number | null = null;
      for (let i = 0; i < tokens.length; i++) {
        const tok = tokens[i];
        if (tok === "." || tok === "-") continue;
        let held = 1;
        while (tokens[i + held] === "-") held++;
        const slidesOn = tokens[i + held]?.startsWith("~");
        const m = /^(~?)([^!@]+)(!?)(?:@(\d+(?:\.\d+)?))?$/.exec(tok)!;
        const start = at(Math.floor(i / 16), i % 16);
        // Leave a small gap between separate notes; run straight into a slide.
        const seconds = held * step * (slidesOn ? 1.02 : held > 1 ? 0.97 : 0.86);
        const names = chords[m[2]] ? chords[m[2]].split(" ") : [m[2]];
        const level = dbToGain(part.gain ?? 0) / Math.pow(names.length, 0.62);
        names.forEach((name, ni) => {
          const hz = noteToHz(name);
          const ev: NoteEvent = {
            // Roll chords very slightly, the way fingers land on a keyboard.
            start: start + Math.round(ni * 0.0016 * sr),
            length: Math.round(seconds * sr),
            hz,
            from: m[1] && prevHz ? prevHz : null,
            accent: m[3] === "!",
            lfoHz: m[4] ? Number(m[4]) / (step * 4) : 0,
          };
          // A sweeping filter makes the same note sound different later in the loop.
          const where = sweeps ? Math.round(loopPhase(ev.start) * 1000) % 1000 : 0;
          const key = [name, ev.length, ev.from, ev.accent, ev.lfoHz, ni, where].join();
          let note = cache.get(key);
          if (!note) {
            note = renderNote(patch, ev, level, { sr, loopPhase, seed: 1000 + pi * 97 + ni * 13 });
            cache.set(key, note);
          }
          const end = Math.min(note[0].length, total - ev.start);
          for (let k = 0; k < end; k++) {
            l[ev.start + k] += note[0][k];
            r[ev.start + k] += note[1][k];
          }
          if (names.length === 1) prevHz = hz;
        });
      }
      if (patch.chorus) chorus(l, r, sr, patch.chorus);
      mixIn(buses[stem], l, r, part, duck, part.duck ?? 0);
    });
  }

  // ---- shared effects, then cut off the lead-in ----
  const out: RenderedLoop = { sampleRate: sr, length, stems: {} };
  for (const stem of STEMS) {
    const parts = loop[stem];
    if (!parts || parts.length === 0) continue;
    const b = buses[stem];
    const wetL = new Float32Array(total);
    const wetR = new Float32Array(total);
    if (parts.some((p) => p.dly)) {
      pingPong(b.dly, wetL, wetR, (loop.delay ?? 3) * step * sr, 0.42, sr);
      for (let i = 0; i < total; i++) b.rev[i] += (wetL[i] + wetR[i]) * 0.12;
    }
    if (parts.some((p) => p.rev || p.dly)) reverb(b.rev, wetL, wetR, loop.room ?? 1.6, sr);
    const l = new Float32Array(length);
    const r = new Float32Array(length);
    for (let i = 0; i < length; i++) {
      const j = i + leadSamples;
      const g = 1 - b.duck * 0.8 * duck[j];
      l[i] = b.l[j] + wetL[j] * g;
      r[i] = b.r[j] + wetR[j] * g;
    }
    out.stems[stem] = [l, r];
  }
  balance(out, loop.mix);
  return out;
}

/**
 * How loud each stem should sit, in dB. Every stem is measured and set to these
 * levels, so a quiet synth patch can't disappear behind the drums. A loop's `mix`
 * shifts them, for example to push the bass forward in dubstep.
 */
const STEM_LEVEL: Record<StemId, number> = { drums: -15, bass: -17, harmony: -21, hook: -18.5 };
const STEM_PEAK = 0.85; // keeps a few short, sharp notes from towering over the rest
const PEAK = 1.3; // the live limiter rounds off anything above 1

/** Loudness of a stem in dB, counting only the moments when it is playing. */
function loudness([l, r]: Stereo, sr: number): number {
  const block = Math.floor(sr * 0.1);
  const blocks: number[] = [];
  // Ears are less sensitive to deep bass, so filter some of it out before measuring.
  const k = Math.exp((-2 * Math.PI * 70) / sr);
  let hp = 0;
  let last = 0;
  let sum = 0;
  for (let i = 0; i < l.length; i++) {
    const m = (l[i] + r[i]) * 0.5;
    const side = (l[i] - r[i]) * 0.5;
    hp = k * (hp + m - last);
    last = m;
    sum += hp * hp + side * side;
    if ((i + 1) % block === 0) {
      blocks.push(sum / block);
      sum = 0;
    }
  }
  const loudest = Math.max(...blocks, 1e-12);
  const active = blocks.filter((b) => b > loudest * 0.02);
  return 10 * Math.log10(active.reduce((a, b) => a + b, 0) / Math.max(1, active.length) + 1e-12);
}

/** Set the level of each stem, then make sure the full mix doesn't peak too high. */
function balance(out: RenderedLoop, mix: Loop["mix"]): void {
  const stems = Object.entries(out.stems) as [StemId, Stereo][];
  for (const [id, stem] of stems) {
    const target = STEM_LEVEL[id] + (mix?.[id] ?? 0);
    let top = 0;
    for (const side of stem) for (let i = 0; i < side.length; i++) top = Math.max(top, Math.abs(side[i]));
    const g = Math.min(dbToGain(target - loudness(stem, out.sampleRate)), STEM_PEAK / (top || 1));
    for (const side of stem) for (let i = 0; i < side.length; i++) side[i] *= g;
  }
  let peak = 0;
  for (let i = 0; i < out.length; i++) {
    let a = 0;
    let b = 0;
    for (const [, [l, r]] of stems) {
      a += l[i];
      b += r[i];
    }
    peak = Math.max(peak, Math.abs(a), Math.abs(b));
  }
  if (peak <= PEAK) return;
  for (const [, stem] of stems) {
    for (const side of stem) for (let i = 0; i < side.length; i++) side[i] *= PEAK / peak;
  }
}
