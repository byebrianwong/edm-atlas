/**
 * Global UI state (Zustand). One selected genre drives the map and the panel; one
 * hovered genre drives the highlight. The audio fields mirror the player.
 */

import { create } from "zustand";
import type { FamilyId } from "../data/genres";
import type { StemId } from "../data/loops";
import type { PlayerStatus } from "../audio/player";

/** The three looks of the map. */
export type Look = "galaxy" | "sequencer" | "timeline";
export type View = Look | "list";
export const VIEWS: View[] = ["galaxy", "sequencer", "timeline", "list"];

/** Which names the map shows: one core genre per family, or every genre. */
export type LabelMode = "core" | "all";

/** The tabs of the genre panel, in the order they are shown. */
export type PanelTab = "tracks" | "sound" | "connections";

interface AtlasState {
  selectedId: string | null;
  hoveredId: string | null;
  familyFilter: FamilyId | null;
  introSeen: boolean;
  reducedMotion: boolean;
  webglOk: boolean;
  view: View;
  labelMode: LabelMode;
  panelTab: PanelTab;
  searchOpen: boolean;
  playing: string | null; // genre whose loop is playing
  loading: string | null; // genre whose loop is being prepared
  muted: StemId[]; // layers switched off
  solo: StemId | null; // the only layer playing, if one is soloed

  select: (id: string | null) => void;
  hover: (id: string | null) => void;
  setFamilyFilter: (f: FamilyId | null) => void;
  toggleFamilyFilter: (f: FamilyId) => void;
  dismissIntro: () => void;
  setReducedMotion: (v: boolean) => void;
  setWebglOk: (v: boolean) => void;
  setView: (v: View) => void;
  setLabelMode: (m: LabelMode) => void;
  setPanelTab: (t: PanelTab) => void;
  setSearchOpen: (v: boolean) => void;
  setPlayer: (s: PlayerStatus) => void;
  toggleMute: (s: StemId) => void;
  toggleSolo: (s: StemId) => void;
}

const VIEW_KEY = "edm-atlas:view";

/** Start on the look named in the address (?look=timeline), else the last one used. */
function initialView(): View {
  try {
    const asked = new URLSearchParams(window.location.search).get("look");
    const saved = window.localStorage.getItem(VIEW_KEY);
    return VIEWS.find((v) => v === asked) ?? VIEWS.find((v) => v === saved) ?? "galaxy";
  } catch {
    return "galaxy"; // storage is blocked in some private windows
  }
}

export const useAtlas = create<AtlasState>((set) => ({
  selectedId: null,
  hoveredId: null,
  familyFilter: null,
  introSeen: false,
  reducedMotion: false,
  webglOk: true,
  view: initialView(),
  labelMode: "core",
  panelTab: "tracks",
  searchOpen: false,
  playing: null,
  loading: null,
  muted: [],
  solo: null,

  select: (id) => set({ selectedId: id, hoveredId: null }),
  hover: (id) => set({ hoveredId: id }),
  setFamilyFilter: (f) => set({ familyFilter: f }),
  toggleFamilyFilter: (f) => set((s) => ({ familyFilter: s.familyFilter === f ? null : f })),
  dismissIntro: () => set({ introSeen: true }),
  setReducedMotion: (v) => set({ reducedMotion: v }),
  setWebglOk: (v) => set({ webglOk: v }),
  setView: (v) => {
    try {
      window.localStorage.setItem(VIEW_KEY, v);
    } catch {
      // Not being able to save the choice is fine.
    }
    set({ view: v });
  },
  setLabelMode: (m) => set({ labelMode: m }),
  setPanelTab: (t) => set({ panelTab: t }),
  setSearchOpen: (v) => set({ searchOpen: v }),
  setPlayer: ({ playing, loading }) => set({ playing, loading }),
  toggleMute: (stem) =>
    set((s) => ({
      solo: null,
      muted: s.muted.includes(stem) ? s.muted.filter((m) => m !== stem) : [...s.muted, stem],
    })),
  toggleSolo: (stem) => set((s) => ({ solo: s.solo === stem ? null : stem })),
}));

/** Which layers can be heard, given the mute and solo choices. */
export function audibleStems(muted: StemId[], solo: StemId | null): Record<StemId, boolean> {
  const on = (s: StemId) => (solo ? s === solo : !muted.includes(s));
  return { drums: on("drums"), bass: on("bass"), harmony: on("harmony"), hook: on("hook") };
}
