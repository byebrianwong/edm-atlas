/**
 * Where genres go on screen when one is open.
 *
 * The open genre sits in the middle. Around it, reading clockwise from the left:
 * genres it came from, genres with a similar sound, genres it led to, and then the
 * rest of its family. So history always reads left to right.
 *
 * Everything is worked out in screen pixels inside the area the panel leaves free.
 * That is what guarantees that every connected genre and every family member is
 * visible with a readable name, whatever the screen size.
 */

import { GENRE_BY_ID } from "../data/genres";
import { CONNECTIONS, FAMILY_MEMBERS } from "../data/graph";

export type Area = { x: number; y: number; w: number; h: number };
export type FocusRole = "self" | "from" | "similar" | "to" | "family";
export type Placed = { id: string; role: FocusRole; x: number; y: number; r: number };

export type FocusSizes = {
  /** Circle radius in px for the open genre, its links, and the rest of its family. */
  self: number;
  linked: number;
  family: number;
  /** Width in px that a genre's label needs. */
  labelW: (id: string) => number;
  /** Height in px of the label under each kind of circle. */
  labelH: { self: number; linked: number; family: number };
};

type Box = Placed & {
  // Half width, and how far the box reaches above and below the circle's centre.
  hw: number;
  up: number;
  down: number;
  homeX: number;
  homeY: number;
};

/** Space in px between a circle and the label under it. */
export const LABEL_GAP = 5;

/** Try the roomy version first, then tighter ones until no two names overlap. */
const TRIES = [
  { gap: 5, shrink: 1, inner: 0.62, stagger: 0 },
  { gap: 3, shrink: 0.85, inner: 0.7, stagger: 1 },
  { gap: 2, shrink: 0.75, inner: 0.55, stagger: 0 },
  { gap: 1, shrink: 0.7, inner: 0.8, stagger: 1 },
  { gap: 1, shrink: 0.6, inner: 0.45, stagger: 0 },
];
type Try = (typeof TRIES)[number];

export function focusLayout(id: string, area: Area, sizes: FocusSizes): Placed[] {
  let best: { placed: Placed[]; overlap: number } | null = null;
  for (const t of TRIES) {
    const result = attempt(id, area, sizes, t);
    if (!best || result.overlap < best.overlap) best = result;
    if (best.overlap < 1) break;
  }
  return best!.placed;
}

function attempt(
  id: string,
  area: Area,
  sizes: FocusSizes,
  { gap, shrink, inner, stagger }: Try,
): { placed: Placed[]; overlap: number } {
  const links = CONNECTIONS[id];
  const linked = new Set(links.map((c) => c.id));
  const pick = (dir: string) => links.filter((c) => c.dir === dir).map((c) => c.id);
  const groups: [FocusRole, string[]][] = [
    ["from", pick("from")],
    ["similar", pick("similar")],
    ["to", pick("to")],
    ["family", FAMILY_MEMBERS[GENRE_BY_ID[id].family].filter((m) => m !== id && !linked.has(m))],
  ];

  const cx = area.x + area.w / 2;
  const cy = area.y + area.h / 2;
  const box = (gid: string, role: FocusRole, x: number, y: number): Box => {
    const size = role === "self" || role === "family" ? role : "linked";
    const r = sizes[size] * shrink;
    const labelH = sizes.labelH[size];
    return {
      id: gid,
      role,
      x,
      y,
      r,
      hw: Math.max(r, sizes.labelW(gid) / 2) + gap,
      up: r + gap,
      down: r + LABEL_GAP + labelH + gap,
      homeX: x,
      homeY: y,
    };
  };

  // ---- first guess: a ring, one slice per genre plus a gap between groups ----
  const used = groups.filter(([, ids]) => ids.length > 0);
  const GROUP_GAP = 0.7;
  const slices = used.reduce((n, [, ids]) => n + ids.length + GROUP_GAP, 0) || 1;
  const spots: { gid: string; role: FocusRole; turn: number; i: number }[] = [];
  const middle: Partial<Record<FocusRole, number>> = {};
  let at = 0;
  for (const [role, ids] of used) {
    middle[role] = (at + ids.length / 2) / slices;
    ids.forEach((gid, i) => spots.push({ gid, role, turn: (at + i + 0.5) / slices, i }));
    at += ids.length + GROUP_GAP;
  }
  // Turn the ring so "from" is on the left (0) and "to" on the right (0.5).
  const wrap = (t: number) => t - Math.round(t);
  const offsets: number[] = [];
  if (middle.from !== undefined) offsets.push(wrap(0 - middle.from));
  if (middle.to !== undefined) offsets.push(wrap(0.5 - middle.to));
  if (offsets.length === 0 && middle.similar !== undefined) offsets.push(wrap(0.25 - middle.similar));
  if (offsets.length === 0) offsets.push(0);
  const base = offsets[0];
  const turnBy = base + offsets.reduce((s, o) => s + wrap(o - base), 0) / offsets.length;

  const crowded = spots.length > 9;
  const rx = area.w / 2 - 54;
  const ry = area.h / 2 - 38;
  const boxes: Box[] = [box(id, "self", cx, cy)];
  spots.forEach(({ gid, role, turn }, i) => {
    const a = Math.PI + (turn + turnBy) * Math.PI * 2; // screen angle, clockwise from left
    // With many genres, alternate between an inner and an outer ring.
    const k = crowded ? ((i + stagger) % 2 ? inner : 0.98) : 0.84;
    boxes.push(box(gid, role, cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k));
  });

  // ---- then push overlapping boxes apart, keeping them inside the area ----
  const clamp = (b: Box) => {
    b.x = Math.min(area.x + area.w - b.hw, Math.max(area.x + b.hw, b.x));
    b.y = Math.min(area.y + area.h - b.down, Math.max(area.y + b.up, b.y));
  };
  boxes.forEach(clamp);
  const ROUNDS = 260;
  for (let round = 0; round < ROUNDS; round++) {
    const pull = round < ROUNDS * 0.5 ? 0.02 : 0;
    for (const b of boxes) {
      if (b.role === "self") continue;
      b.x += (b.homeX - b.x) * pull;
      b.y += (b.homeY - b.y) * pull;
    }
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i];
        const b = boxes[j];
        const ox = a.hw + b.hw - Math.abs(a.x - b.x);
        const top = Math.max(a.y - a.up, b.y - b.up);
        const bottom = Math.min(a.y + a.down, b.y + b.down);
        const oy = bottom - top;
        if (ox <= 0 || oy <= 0) continue;
        // Move along whichever direction needs the smaller push.
        const sx = b.x >= a.x ? 1 : -1;
        const sy = b.y >= a.y ? 1 : -1;
        const aShare = a.role === "self" ? 0 : 0.5;
        // Now and then use the other direction, or two boxes wedged between a wall
        // and the centre push each other back and forth forever.
        if (ox < oy !== (round % 9 === 8)) {
          a.x -= sx * ox * aShare;
          b.x += sx * ox * (1 - aShare);
        } else {
          a.y -= sy * oy * aShare;
          b.y += sy * oy * (1 - aShare);
        }
      }
    }
    boxes.forEach(clamp);
  }

  // Total overlap left over, in px, not counting the spare gap around each box.
  let overlap = 0;
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i];
      const b = boxes[j];
      const ox = a.hw + b.hw - Math.abs(a.x - b.x) - gap * 2;
      const oy = Math.min(a.y + a.down, b.y + b.down) - Math.max(a.y - a.up, b.y - b.up) - gap * 2;
      if (ox > 0 && oy > 0) overlap += Math.min(ox, oy);
    }
  }
  return {
    placed: boxes.map(({ id: gid, role, x, y, r }) => ({ id: gid, role, x, y, r })),
    overlap,
  };
}
