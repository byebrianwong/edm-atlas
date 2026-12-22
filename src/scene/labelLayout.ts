/**
 * Keeps names from covering each other in the overview. Each name starts under its
 * genre. If that spot is taken it tries the others in turn, ending with spots
 * further away.
 */

export type LabelBox = {
  id: string;
  /** The genre's position and radius on screen, px. */
  x: number;
  y: number;
  r: number;
  /** Label size, px. */
  w: number;
  h: number;
  /** Spot used last frame. */
  prev: number;
};

type SpotRule = [dx: number, dy: number, far: number];
// dx, dy: which side of the genre. far: extra distance, in label heights.
const SPOTS: SpotRule[] = [
  [0, 1, 0],
  [0, -1, 0],
  [1, 0, 0],
  [-1, 0, 0],
  [0.6, 1, 0],
  [-0.6, 1, 0],
  [0.6, -1, 0],
  [-0.6, -1, 0],
  [0, 1, 1.1],
  [0, -1, 1.1],
  [0.8, 1, 1],
  [-0.8, 1, 1],
  [0.8, -1, 1],
  [-0.8, -1, 1],
  [0, 1, 2.2],
  [0, -1, 2.2],
  [1, 0.8, 1.6],
  [-1, 0.8, 1.6],
  [1, -0.8, 1.6],
  [-1, -0.8, 1.6],
  [1, 0, 0.9],
  [-1, 0, 0.9],
  [0, 1, 3.4],
  [0, -1, 3.4],
  [1, 0.9, 2.8],
  [-1, 0.9, 2.8],
  [1, -0.9, 2.8],
  [-1, -0.9, 2.8],
  [0.7, 1, 4.5],
  [-0.7, 1, 4.5],
  [0.7, -1, 4.5],
  [-0.7, -1, 4.5],
];

/** The first eight spots touch the genre. The rest are further away. */
const NEAR = 8;

/** Centre of the label relative to the genre, for one of the spots. */
export function spotOffset(spot: number, b: Pick<LabelBox, "r" | "w" | "h">): [number, number] {
  const [dx, dy, far] = SPOTS[spot];
  const gap = 4;
  const x = dy === 0 ? dx * (b.r + gap + 2 + b.w / 2 + far * b.h) : dx * (b.w / 2 + b.r * 0.4);
  return [x, dy * (b.r + gap + b.h / 2 + far * b.h)];
}

export type Rect = { l: number; t: number; r: number; b: number };
const hits = (a: Rect, b: Rect) => a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;

/**
 * `boxes` must be sorted with the most important first; those keep the best spots.
 * Names stay inside `area` and off anything in `taken`. Returns the spot for each
 * id, or null if every spot was taken.
 */
export function placeLabels(
  boxes: LabelBox[],
  area: Rect,
  taken: Rect[],
): Map<string, number | null> {
  const names: Rect[] = [...taken];
  const dots = boxes.map((b) => ({
    id: b.id,
    rect: { l: b.x - b.r * 0.7, r: b.x + b.r * 0.7, t: b.y - b.r * 0.7, b: b.y + b.r * 0.7 },
  }));
  const out = new Map<string, number | null>();
  for (const b of boxes) {
    const at = (spot: number, pad: number): Rect => {
      const [dx, dy] = spotOffset(spot, b);
      return {
        l: b.x + dx - b.w / 2 - pad,
        r: b.x + dx + b.w / 2 + pad,
        t: b.y + dy - b.h / 2 - pad,
        b: b.y + dy + b.h / 2 + pad,
      };
    };
    const find = (from: number, to: number, avoidDots: boolean): number | null => {
      for (let k = from; k < to; k++) {
        // Moving to a better spot needs some room to spare. Without that, a name on
        // the edge between two spots would flicker back and forth.
        const rect = at(k, k === b.prev ? 2 : 7);
        if (rect.l < area.l || rect.r > area.r || rect.t < area.t || rect.b > area.b) continue;
        if (names.some((n) => hits(n, rect))) continue;
        if (avoidDots && dots.some((d) => d.id !== b.id && hits(d.rect, rect))) continue;
        return k;
      }
      return null;
    };
    // Never cover another name. Covering another genre's dot is better than sitting
    // far from your own, because then it is unclear whose name it is.
    const end = SPOTS.length;
    const spot = find(0, NEAR, true) ?? find(0, NEAR, false) ?? find(NEAR, end, true) ?? find(NEAR, end, false);
    if (spot !== null) names.push(at(spot, 2));
    out.set(b.id, spot);
  }
  return out;
}
