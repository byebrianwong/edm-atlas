/**
 * The live state of the map, shared by everything that draws it.
 *
 * Director.tsx updates this once per frame. The shaders read it from two small
 * textures, and the name labels read the projected screen positions. Because every
 * look reads the same positions, switching looks moves each genre from its old
 * place to its new one instead of cutting.
 */

import * as THREE from "three";
import { GENRE_IDS, INDEX } from "../data/graph";
import { LINKS } from "../data/links";
import { LOOPS, drumBar, type Loop } from "../data/loops";

export const N = GENRE_IDS.length;
export const L = LINKS.length;

const dataTexture = (w: number, h: number) => {
  const data = new Float32Array(w * h * 4);
  const tex = new THREE.DataTexture(data, w, h, THREE.RGBAFormat, THREE.FloatType);
  tex.needsUpdate = true;
  return { data, tex };
};

/**
 * Row 0: x, y, z, radius.  Row 1: opacity, beat flash, step in the loop, emphasis
 * (1 for the open genre). One column per genre.
 */
export const nodes = dataTexture(N, 2);
/**
 * Row 0: curve control point x, y, z, opacity.  Row 1: width in px, flow strength,
 * line style (0 solid, 1 dashed, 2 dotted), unused. One column per link.
 */
export const links = dataTexture(L, 2);

/** Where each genre is on screen: x, y, radius (px), and 1 if in front of the camera. */
export const screen = new Float32Array(N * 4);

export const stage = {
  /** How much of each look is showing, 0..1. They add up to about 1. */
  galaxy: 0,
  sequencer: 0,
  timeline: 0,
  /** 0 with nothing open, 1 with a genre open. */
  focus: 0,
  time: 0,
  ready: false,
  /** Camera pose that the focus layout was worked out for. */
  focusPose: null as null | { center: THREE.Vector3; quat: THREE.Quaternion; dist: number },
};

export const LINK_ENDS = LINKS.map((l) => [INDEX[l.from], INDEX[l.to]] as const);

// ---- beat timing, worked out once from the loops ---------------------------

export type Beat = {
  bpm: number;
  bars: number;
  /** For every 16th step: how many steps ago the last kick was. */
  sinceKick: Float32Array;
};

function kickTable(loop: Loop): Float32Array {
  const steps = loop.bars * 16;
  const kicks = new Set<number>();
  for (const part of loop.drums) {
    if (!part.sound.startsWith("kick")) continue;
    for (let bar = 0; bar < loop.bars; bar++) {
      [...drumBar(part, bar)].forEach((c, s) => {
        if (c !== "." && c !== "o") kicks.add(bar * 16 + s);
      });
    }
  }
  const out = new Float32Array(steps);
  for (let s = 0; s < steps; s++) {
    let ago = 0;
    while (ago < 16 && !kicks.has((s - ago + steps) % steps)) ago++;
    out[s] = ago;
  }
  return out;
}

export const BEATS: Beat[] = GENRE_IDS.map((id) => {
  const loop = LOOPS[id];
  return { bpm: loop.bpm, bars: loop.bars, sinceKick: kickTable(loop) };
});
