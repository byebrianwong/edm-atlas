/**
 * Turns the link list into lookups the map and panel can use: which genres a
 * genre connects to, in which direction, and what the two have in common.
 */

import { GENRES, GENRE_BY_ID, type FamilyId, type Genre } from "./genres";
import { FAMILIES } from "./families";
import { LINKS, type GenreLink } from "./links";
import { BEAT_LABEL, PROFILES } from "./profiles";

/** Fixed order of genres. The map stores its per-genre data in this order. */
export const GENRE_IDS = GENRES.map((g) => g.id);
export const INDEX: Record<string, number> = Object.fromEntries(
  GENRE_IDS.map((id, i) => [id, i]),
);

/**
 * How a connected genre relates to the one you are looking at:
 *  - "from":    the other genre came first and shaped this one
 *  - "to":      this genre shaped the other one
 *  - "similar": they sound alike, but neither came from the other
 */
export type Direction = "from" | "to" | "similar";

export type Connection = {
  id: string; // the other genre
  dir: Direction;
  link: GenreLink;
};

const byYear = (a: Connection, b: Connection) => PROFILES[a.id].born - PROFILES[b.id].born;

export const CONNECTIONS: Record<string, Connection[]> = Object.fromEntries(
  GENRE_IDS.map((id) => {
    const all = LINKS.flatMap((link): Connection[] => {
      if (link.from !== id && link.to !== id) return [];
      const other = link.from === id ? link.to : link.from;
      const dir = link.kind === "kin" ? "similar" : link.from === id ? "to" : "from";
      return [{ id: other, dir, link }];
    });
    return [id, all.sort(byYear)];
  }),
);

export const NEIGHBORS: Record<string, Set<string>> = Object.fromEntries(
  GENRE_IDS.map((id) => [id, new Set(CONNECTIONS[id].map((c) => c.id))]),
);

export const FAMILY_MEMBERS = Object.fromEntries(
  FAMILIES.map((f) => [f.id, GENRES.filter((g) => g.family === f.id).map((g) => g.id)]),
) as Record<FamilyId, string[]>;

export const CORE_IDS = new Set(FAMILIES.map((f) => f.core));

/** Everything that must be on screen when a genre is open: its family and its links. */
export function neighborhood(id: string): string[] {
  const g = GENRE_BY_ID[id];
  return [...new Set([id, ...CONNECTIONS[id].map((c) => c.id), ...FAMILY_MEMBERS[g.family]])];
}

/** Short label for a connection, as seen from the open genre. */
export function relationLabel(c: Connection): string {
  if (c.dir === "similar") return "Similar sound";
  if (c.link.kind === "branch") return c.dir === "from" ? "Grew out of" : "Led to";
  return c.dir === "from" ? "Influenced by" : "Influenced";
}

/** Facts two genres share or differ on, worked out from the data. */
export function compare(a: Genre, b: Genre): string[] {
  const out: string[] = [];
  const pa = PROFILES[a.id];
  const pb = PROFILES[b.id];
  out.push(
    pa.beat === pb.beat
      ? `Same beat: ${BEAT_LABEL[pa.beat].toLowerCase()}`
      : `${BEAT_LABEL[pa.beat]} here, ${BEAT_LABEL[pb.beat].toLowerCase()} there`,
  );
  const lo = Math.max(a.bpm[0], b.bpm[0]);
  const hi = Math.min(a.bpm[1], b.bpm[1]);
  if (hi > lo) out.push(`Both work at ${lo}–${hi} BPM`);
  else if (hi === lo) out.push(`Tempos meet at ${lo} BPM`);
  else {
    const d = b.typicalBpm - a.typicalBpm;
    out.push(`${b.name} is about ${Math.abs(d)} BPM ${d > 0 ? "faster" : "slower"}`);
  }
  return out;
}

/** Star size: the well-connected and foundational genres are bigger. */
export function starSize(g: Genre): number {
  const degree = CONNECTIONS[g.id].length;
  return (0.95 + degree * 0.1) * (1 + (g.weight ?? 0) * 0.7);
}
