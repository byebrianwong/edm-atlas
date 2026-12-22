/**
 * Where every genre sits in each look when nothing is selected.
 *
 *  - galaxy:    one cluster of stars per family, spread through 3D space
 *  - sequencer: a flat wall of discs in a staggered grid, families side by side
 *  - timeline:  left to right by year, up by tempo, one depth lane per family
 *
 * All positions are fixed, so the map looks the same on every load.
 */

import { GENRE_BY_ID, type FamilyId } from "../data/genres";
import { FAMILIES, FAMILY_BY_ID, FAMILY_IDS } from "../data/families";
import { FAMILY_MEMBERS, starSize } from "../data/graph";
import { PROFILES } from "../data/profiles";
import { hashId, seeded } from "../lib/random";
import type { Look } from "../state/store";

export type Vec3 = [number, number, number];
export type Spot = { pos: Vec3; r: number };
export type Layout = Record<string, Spot>;

const norm = (v: Vec3): Vec3 => {
  const m = Math.hypot(...v) || 1;
  return [v[0] / m, v[1] / m, v[2] / m];
};

// ---- galaxy ----------------------------------------------------------------

const SPREAD = 64; // distance from the middle to each family's cluster

export const CENTROIDS: Record<FamilyId, Vec3> = Object.fromEntries(
  FAMILIES.map((f) => {
    const isHub = Math.hypot(...f.dir) === 0;
    return [f.id, isHub ? [0, 0, 0] : norm(f.dir).map((c) => c * SPREAD)];
  }),
) as Record<FamilyId, Vec3>;

/** Evenly spaced point i of n on a sphere. */
function onSphere(i: number, n: number): Vec3 {
  const phi = Math.acos(1 - (2 * (i + 0.5)) / n);
  const theta = Math.PI * (1 + Math.sqrt(5)) * (i + 0.5);
  return [Math.cos(theta) * Math.sin(phi), Math.sin(theta) * Math.sin(phi), Math.cos(phi)];
}

const GALAXY: Layout = {};
for (const fid of FAMILY_IDS) {
  const ids = FAMILY_MEMBERS[fid];
  const c = CENTROIDS[fid];
  const spread = 9 + ids.length * 1.45;
  ids.forEach((id, i) => {
    const g = GENRE_BY_ID[id];
    const rand = seeded(hashId(id));
    const d = onSphere(i, ids.length);
    const dir = norm([
      d[0] + (rand() - 0.5) * 0.35,
      d[1] + (rand() - 0.5) * 0.35,
      d[2] + (rand() - 0.5) * 0.35,
    ]);
    // The core genre sits near the middle of its cluster; the rest fill the space.
    const far = FAMILY_BY_ID[fid].core === id ? spread * 0.16 : spread * (0.55 + 0.45 * rand());
    GALAXY[id] = {
      pos: [c[0] + dir[0] * far, c[1] + dir[1] * far, c[2] + dir[2] * far],
      r: starSize(g) * 0.62,
    };
  });
}

// ---- sequencer -------------------------------------------------------------

// Rows are arranged by hand so each family forms one connected patch.
const WIDE = [
  "happyhardcore gabber hardstyle psytrance trance techno",
  "jungle bigroom prog melodic tech acidhouse synthwave",
  "dnb bigbeat electrohouse house frenchhouse deep",
  "ukg basshouse futurehouse tropical amapiano moombahton phonk",
  "dubstep meldubstep futurebass trap glitchhop",
];
const TALL = [
  "gabber hardstyle happyhardcore",
  "psytrance trance techno synthwave",
  "prog melodic tech",
  "bigroom electrohouse house acidhouse",
  "futurehouse frenchhouse deep",
  "bigbeat basshouse tropical amapiano",
  "jungle ukg moombahton",
  "dnb dubstep trap phonk",
  "meldubstep futurebass glitchhop",
];

function wall(rows: string[], gapX: number, gapY: number, r: number): Layout {
  const out: Layout = {};
  rows.forEach((row, y) => {
    const ids = row.split(" ");
    ids.forEach((id, x) => {
      out[id] = {
        pos: [(x - (ids.length - 1) / 2) * gapX, ((rows.length - 1) / 2 - y) * gapY, 0],
        r,
      };
    });
  });
  return out;
}
const WALL_WIDE = wall(WIDE, 33, 27.5, 9.4);
const WALL_TALL = wall(TALL, 37, 29, 10);

// ---- timeline --------------------------------------------------------------

/**
 * Year → left/right position. New genres came in bursts, so an even scale would
 * leave gaps in some decades and pile-ups in others. This one gives the busy years
 * more room. The year marks on the floor use the same scale.
 */
const YEAR_MARKS: [year: number, x: number][] = [
  [1983, -112],
  [1988, -80],
  [1991, -66],
  [1997, -4],
  [2000, 8],
  [2008, 32],
  [2011, 46],
  [2015, 112],
];
export function yearX(year: number): number {
  const m = YEAR_MARKS;
  if (year <= m[0][0]) return m[0][1];
  for (let i = 1; i < m.length; i++) {
    if (year > m[i][0]) continue;
    const t = (year - m[i - 1][0]) / (m[i][0] - m[i - 1][0]);
    return m[i - 1][1] + t * (m[i][1] - m[i - 1][1]);
  }
  return m[m.length - 1][1];
}
export const YEAR_TICKS = [1985, 1990, 1995, 2000, 2005, 2010, 2015];
export const FLOOR_Y = -26;
export const bpmY = (bpm: number): number => FLOOR_Y + 8 + (bpm - 100) * 0.62;

type Lanes = Record<FamilyId, [at: number, spread: number]>;

// Wide screens: front to back. House has the most genres, so it gets the most room.
const LANES: Lanes = {
  "Global & trap-adjacent": [54, 10],
  "Retro / other": [48, 0],
  "Bass music": [34, 22],
  House: [2, 46],
  Techno: [-26, 0],
  Trance: [-32, 6],
  "Breakbeat & jungle": [-40, 22],
  "Hard dance": [-54, 6],
};
// Tall screens: left to right.
const LANES_TALL: Lanes = {
  "Hard dance": [-50, 8],
  "Breakbeat & jungle": [-36, 16],
  Trance: [-17, 5],
  Techno: [-14, 0],
  House: [8, 38],
  "Bass music": [36, 14],
  "Retro / other": [44, 0],
  "Global & trap-adjacent": [50, 8],
};

/** Position across a family's lane. Neighbours in time are kept apart in the lane. */
function acrossLane(lanes: Lanes): Record<string, number> {
  const out: Record<string, number> = {};
  for (const fid of FAMILY_IDS) {
    const [at, spread] = lanes[fid];
    const ids = [...FAMILY_MEMBERS[fid]].sort((a, b) => PROFILES[a].born - PROFILES[b].born);
    ids.forEach((id, i) => {
      const step = ids.length > 1 ? ((i * 5) % ids.length) / (ids.length - 1) - 0.5 : 0;
      out[id] = at + step * spread;
    });
  }
  return out;
}

const timelineRadius = (id: string) => 2 + starSize(GENRE_BY_ID[id]) * 0.5;

const TIMELINE: Layout = Object.fromEntries(
  Object.entries(acrossLane(LANES)).map(([id, z]) => [
    id,
    {
      pos: [yearX(PROFILES[id].born), bpmY(GENRE_BY_ID[id].typicalBpm), z],
      r: timelineRadius(id),
    },
  ]),
);

/** On tall screens the timeline runs top to bottom, seen from above the floor. */
export const TALL_FLOOR_Z = -22;
const TIMELINE_TALL: Layout = Object.fromEntries(
  Object.entries(acrossLane(LANES_TALL)).map(([id, x]) => [
    id,
    {
      pos: [
        x,
        -yearX(PROFILES[id].born) * 1.02,
        TALL_FLOOR_Z + (bpmY(GENRE_BY_ID[id].typicalBpm) - FLOOR_Y) * 0.5,
      ],
      r: timelineRadius(id),
    },
  ]),
);

// ---- lookup ----------------------------------------------------------------

/** Tall screens (phones) get their own arrangement of each look. */
export const isTall = (aspect: number): boolean => aspect < 0.95;

/** The galaxy is stretched upwards on tall screens to fill them. */
export const galaxyScale = (tall: boolean): Vec3 => (tall ? [0.72, 1.55, 0.72] : [1, 1, 1]);

const GALAXY_TALL: Layout = Object.fromEntries(
  Object.entries(GALAXY).map(([id, { pos, r }]) => {
    const k = galaxyScale(true);
    return [id, { pos: [pos[0] * k[0], pos[1] * k[1], pos[2] * k[2]], r }];
  }),
);

export function layoutFor(look: Look, tall: boolean): Layout {
  if (look === "sequencer") return tall ? WALL_TALL : WALL_WIDE;
  if (look === "timeline") return tall ? TIMELINE_TALL : TIMELINE;
  return tall ? GALAXY_TALL : GALAXY;
}

/** Where a year's mark sits on the timeline floor. */
export function yearMark(year: number, tall: boolean): Vec3 {
  return tall ? [-60, -yearX(year) * 1.02, TALL_FLOOR_Z] : [yearX(year), FLOOR_Y, 66];
}

// ---- camera ----------------------------------------------------------------

export type HomeView = {
  /** Direction from the target to the camera. */
  dir: Vec3;
  target: Vec3;
  /** Half the width and height of what has to fit on screen. */
  half: [w: number, h: number];
  /** How far the view may be turned, in radians, either side of `dir`. null = freely. */
  turn: { side: number; up: number } | null;
};

export function homeView(look: Look, tall: boolean): HomeView {
  if (look === "sequencer") {
    return tall
      ? { dir: [0, 0, 1], target: [0, -14, 0], half: [68, 162], turn: { side: 0.5, up: 0.4 } }
      : { dir: [0, 0, 1], target: [0, -3, 0], half: [118, 85], turn: { side: 0.5, up: 0.4 } };
  }
  if (look === "timeline") {
    return tall
      ? { dir: [0.12, 0, 1], target: [1, -10, 0], half: [66, 140], turn: { side: 0.5, up: 0.4 } }
      : { dir: [0.1, 0.6, 1], target: [7, -10, 8], half: [144, 74], turn: { side: 0.6, up: 0.32 } };
  }
  return tall
    ? { dir: [0, 0.16, 1], target: [0, -8, 0], half: [62, 128], turn: null }
    : { dir: [0, 0.24, 1], target: [0, -1, 0], half: [84, 88], turn: null };
}
