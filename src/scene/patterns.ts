/**
 * Packs each genre's loop into a texture, so the Sequencer look can draw the real
 * drum and bass steps around every disc. Four rows per genre: kick, snare or clap,
 * hats and percussion, then bass (or the hook, for genres without a bassline).
 */

import * as THREE from "three";
import { GENRE_IDS } from "../data/graph";
import { LOOPS, drumBar, noteBar } from "../data/loops";

export const MAX_BARS = 8;
const WIDTH = MAX_BARS * 16;
const ROWS = 4;

const DRUM_LEVEL: Record<string, number> = { x: 0.85, X: 1, o: 0.4, r: 1, t: 1 };

export function patternTexture(): THREE.DataTexture {
  const n = GENRE_IDS.length;
  const data = new Uint8Array(WIDTH * n * ROWS);
  GENRE_IDS.forEach((id, gi) => {
    const loop = LOOPS[id];
    const put = (row: number, step: number, v: number) => {
      const at = (gi * ROWS + row) * WIDTH + step;
      data[at] = Math.max(data[at], Math.round(v * 255));
    };
    for (let bar = 0; bar < Math.min(loop.bars, MAX_BARS); bar++) {
      for (const part of loop.drums) {
        const s = part.sound;
        const row = s.startsWith("kick") ? 0 : /snare|clap|rim|snap/i.test(s) ? 1 : 2;
        [...drumBar(part, bar)].forEach((c, i) => put(row, bar * 16 + i, DRUM_LEVEL[c] ?? 0));
      }
      for (const part of loop.bass ?? loop.hook ?? []) {
        noteBar(part, bar).forEach((tok, i) =>
          put(3, bar * 16 + i, tok === "." ? 0 : tok === "-" ? 0.45 : 0.95),
        );
      }
    }
  });
  const tex = new THREE.DataTexture(data, WIDTH, n * ROWS, THREE.RedFormat, THREE.UnsignedByteType);
  tex.needsUpdate = true;
  return tex;
}
