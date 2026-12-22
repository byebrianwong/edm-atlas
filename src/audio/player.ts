/**
 * Plays the genre loops. One loop plays at a time.
 *
 * Each loop has up to four stems (drums, bass, harmony, hook). All four play in
 * sync, and each has its own volume, so a layer can be switched on or off without
 * restarting the music.
 */

import { LOOPS, STEMS, type StemId } from "../data/loops";
import type { RenderedLoop } from "./render";
import type { RenderReply } from "./render.worker";

export type PlayerStatus = { playing: string | null; loading: string | null };

const FADE = 0.12; // seconds
const KEEP = 6; // rendered loops to keep in memory (about 10 MB each)

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let analyser: AnalyserNode | null = null;
let scope: Float32Array<ArrayBuffer> | null = null;

type Deck = {
  id: string;
  startedAt: number;
  duration: number;
  out: GainNode;
  sources: AudioBufferSourceNode[];
  gains: Partial<Record<StemId, GainNode>>;
};
let deck: Deck | null = null;

let status: PlayerStatus = { playing: null, loading: null };
let audible: Record<StemId, boolean> = { drums: true, bass: true, harmony: true, hook: true };
const listeners = new Set<(s: PlayerStatus) => void>();

function setStatus(next: PlayerStatus): void {
  if (next.playing === status.playing && next.loading === status.loading) return;
  status = next;
  listeners.forEach((cb) => cb(status));
}

export function subscribe(cb: (s: PlayerStatus) => void): () => void {
  listeners.add(cb);
  cb(status);
  return () => listeners.delete(cb);
}

// ---- rendering -------------------------------------------------------------

let worker: Worker | null = null;
const cache = new Map<string, Promise<RenderedLoop>>();
const waiting = new Map<string, { done: (l: RenderedLoop) => void; fail: (e: Error) => void }>();

function getWorker(): Worker {
  if (worker) return worker;
  worker = new Worker(new URL("./render.worker.ts", import.meta.url), { type: "module" });
  worker.onmessage = (e: MessageEvent<RenderReply>) => {
    waiting.get(e.data.id)?.done(e.data.loop);
    waiting.delete(e.data.id);
  };
  worker.onerror = () => {
    for (const [id, w] of waiting) {
      cache.delete(id);
      w.fail(new Error("Audio rendering failed"));
    }
    waiting.clear();
    worker?.terminate();
    worker = null;
  };
  return worker;
}

/** Render a loop ahead of time so it starts at once when someone presses play. */
export function prepare(id: string): Promise<RenderedLoop> {
  const hit = cache.get(id);
  if (hit) {
    // Move it to the end, so the least recently used loop is dropped first.
    cache.delete(id);
    cache.set(id, hit);
    return hit;
  }
  const job = new Promise<RenderedLoop>((done, fail) => {
    waiting.set(id, { done, fail });
    getWorker().postMessage(id);
  });
  job.catch(() => {}); // callers that only warm the cache don't handle errors
  cache.set(id, job);
  for (const old of cache.keys()) {
    if (cache.size <= KEEP) break;
    if (old !== status.playing && !waiting.has(old)) cache.delete(old);
  }
  return job;
}

// ---- playback --------------------------------------------------------------

function getContext(): AudioContext {
  if (ctx) return ctx;
  // Without this, iPhones stay silent whenever the ring switch is off.
  const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
  if (session) session.type = "playback";

  ctx = new AudioContext({ sampleRate: 44100, latencyHint: "interactive" });
  master = ctx.createGain();
  master.gain.value = 0.85;
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -4;
  limiter.knee.value = 4;
  limiter.ratio.value = 14;
  limiter.attack.value = 0.002;
  limiter.release.value = 0.12;
  analyser = ctx.createAnalyser();
  analyser.fftSize = 1024;
  scope = new Float32Array(analyser.fftSize);
  master.connect(limiter).connect(analyser).connect(ctx.destination);
  return ctx;
}

function dropDeck(): void {
  if (!deck || !ctx) return;
  const { out, sources } = deck;
  const now = ctx.currentTime;
  out.gain.cancelScheduledValues(now);
  out.gain.setTargetAtTime(0, now, FADE / 3);
  sources.forEach((s) => s.stop(now + FADE * 2));
  deck = null;
}

/** Start a genre's loop. Calling it for the loop that is already playing stops it. */
export async function toggleGenre(id: string): Promise<void> {
  if (status.playing === id || status.loading === id) stopGenre();
  else await playGenre(id);
}

export async function playGenre(id: string): Promise<void> {
  if (!LOOPS[id] || status.playing === id) return;
  const ac = getContext();
  // Must run inside the click that called us, or the browser blocks the sound.
  const unlocked = ac.resume();
  setStatus({ ...status, loading: id });

  let loop: RenderedLoop;
  try {
    [loop] = await Promise.all([prepare(id), unlocked]);
  } catch {
    if (status.loading === id) setStatus({ ...status, loading: null });
    return;
  }
  // Someone pressed stop, or picked another genre, while this was rendering.
  if (status.loading !== id) return;

  dropDeck();
  const out = ac.createGain();
  out.connect(master!);
  const startedAt = ac.currentTime + 0.04;
  const next: Deck = {
    id,
    startedAt,
    duration: loop.length / loop.sampleRate,
    out,
    sources: [],
    gains: {},
  };
  for (const stem of STEMS) {
    const sides = loop.stems[stem];
    if (!sides) continue;
    const buffer = ac.createBuffer(2, loop.length, loop.sampleRate);
    buffer.copyToChannel(sides[0] as Float32Array<ArrayBuffer>, 0);
    buffer.copyToChannel(sides[1] as Float32Array<ArrayBuffer>, 1);
    const gain = ac.createGain();
    gain.gain.value = audible[stem] ? 1 : 0;
    const source = ac.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.connect(gain).connect(out);
    source.start(startedAt);
    next.sources.push(source);
    next.gains[stem] = gain;
  }
  deck = next;
  setStatus({ playing: id, loading: null });
}

export function stopGenre(): void {
  dropDeck();
  setStatus({ playing: null, loading: null });
}

/** Choose which layers can be heard. */
export function setAudible(next: Record<StemId, boolean>): void {
  audible = next;
  if (!deck || !ctx) return;
  for (const stem of STEMS) {
    deck.gains[stem]?.gain.setTargetAtTime(next[stem] ? 1 : 0, ctx.currentTime, 0.015);
  }
}

// ---- readings for the visuals ----------------------------------------------

/** Position in the playing loop, 0..1, or null when nothing plays. */
export function getPhase(): number | null {
  if (!deck || !ctx) return null;
  // Sound leaves the speaker slightly after it is scheduled, so subtract that.
  const t = ctx.currentTime - deck.startedAt - (ctx.outputLatency || 0);
  return t < 0 ? 0 : (t % deck.duration) / deck.duration;
}

/** How loud the music is right now, roughly 0..1. */
export function getLevel(): number {
  if (!deck || !analyser || !scope) return 0;
  analyser.getFloatTimeDomainData(scope);
  let sum = 0;
  for (const v of scope) sum += v * v;
  return Math.min(1, Math.sqrt(sum / scope.length) * 2.6);
}
