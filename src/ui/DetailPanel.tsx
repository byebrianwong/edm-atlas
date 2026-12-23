import { useEffect, useRef, useState } from "react";
import { ATLAS_BY_ID } from "../data/atlas";
import { FAMILY_BY_ID } from "../data/families";
import type { Genre } from "../data/genres";
import { CONNECTIONS } from "../data/graph";
import { BEAT_HINT, BEAT_LABEL, PROFILES } from "../data/profiles";
import { PHONE_MAX, setInsets } from "../state/insets";
import { useAtlas, type PanelTab } from "../state/store";
import ConnectionsTab from "./ConnectionsTab";
import SoundTab from "./SoundTab";
import TracksTab from "./TracksTab";

const PHONE = `(max-width: ${PHONE_MAX}px)`;
/** Share of the screen the panel covers on a phone. Matches .panel in ui.css. */
const SHEET = 0.5;

/** Tell the map which part of the window stays visible beside the panel. */
function useInsets(open: boolean, panel: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const update = () => {
      if (!open) setInsets({ right: 0, bottom: 0 });
      else if (window.matchMedia(PHONE).matches)
        setInsets({ right: 0, bottom: window.innerHeight * SHEET });
      else setInsets({ right: (panel.current?.offsetWidth ?? 420) + 18, bottom: 0 });
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [open, panel]);
}

const SLOW = 70;
const FAST = 200;
const along = (bpm: number) => `${((bpm - SLOW) / (FAST - SLOW)) * 100}%`;

function Facts({ g }: { g: Genre }) {
  const p = PROFILES[g.id];
  return (
    <dl className="facts">
      <div>
        <dt>Tempo</dt>
        <dd>
          {g.bpm[0]}–{g.bpm[1]} <small>BPM</small>
          <span className="facts__tempo" aria-hidden>
            <i style={{ left: along(g.bpm[0]), right: `calc(100% - ${along(g.bpm[1])})` }} />
          </span>
        </dd>
      </div>
      <div>
        <dt>Beat</dt>
        <dd>{BEAT_LABEL[p.beat]}</dd>
        <dd className="facts__sub">{BEAT_HINT[p.beat]}</dd>
      </div>
      <div>
        <dt>Began</dt>
        <dd>{p.era}</dd>
        <dd className="facts__sub">{p.place}</dd>
      </div>
    </dl>
  );
}

export default function DetailPanel() {
  const selectedId = useAtlas((s) => s.selectedId);
  const select = useAtlas((s) => s.select);
  const tab = useAtlas((s) => s.panelTab);
  const setTab = useAtlas((s) => s.setPanelTab);
  const [full, setFull] = useState(false); // phone only: panel stretched to full height
  const panel = useRef<HTMLElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  useInsets(selectedId !== null, panel);

  // Esc closes the panel.
  useEffect(() => {
    if (!selectedId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !useAtlas.getState().searchOpen) select(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedId, select]);

  // Start at the top for each genre and each tab.
  useEffect(() => {
    scroller.current?.scrollTo(0, 0);
  }, [selectedId, tab]);

  const g = selectedId ? ATLAS_BY_ID[selectedId] : null;
  if (!g) return null;
  const fam = FAMILY_BY_ID[g.family];
  const tabs: { id: PanelTab; label: string; count?: number }[] = [
    { id: "tracks", label: "Tracks", count: g.examples.length },
    { id: "sound", label: "Elements" },
    { id: "connections", label: "History & connections", count: CONNECTIONS[g.id].length },
  ];

  return (
    <aside
      ref={panel}
      className={`panel${full ? " is-full" : ""}`}
      style={{ ["--fam" as string]: fam.color, ["--fam-glow" as string]: fam.glow }}
      aria-label={`${g.name} details`}
    >
      <button
        type="button"
        className="panel__grab"
        onClick={() => setFull(!full)}
        aria-expanded={full}
        aria-label={full ? "Shrink the panel to show the map" : "Expand the panel"}
      >
        <span />
      </button>
      <button type="button" className="panel__close" onClick={() => select(null)} aria-label="Close">
        <svg viewBox="0 0 24 24" width="18" height="18">
          <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </button>

      <div className="panel__scroll" ref={scroller}>
        <header className="panel__head">
          <span className="fam-chip" style={{ color: fam.color }}>
            <span className="fam-chip__dot" style={{ background: fam.color }} />
            {fam.id}
          </span>
          <h2 className="panel__name">{g.name}</h2>
          <p className="panel__unique">{g.unique}</p>
          <Facts g={g} />
        </header>

        <div className="tabs" role="tablist" aria-label="Genre details">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={tab === t.id}
              aria-controls="panel-body"
              className={tab === t.id ? "is-on" : ""}
              onClick={() => setTab(t.id)}
            >
              {t.label}
              {t.count !== undefined && <em className="mono">{t.count}</em>}
            </button>
          ))}
        </div>

        <div id="panel-body" role="tabpanel" aria-labelledby={`tab-${tab}`}>
          {tab === "tracks" && <TracksTab g={g} />}
          {tab === "sound" && <SoundTab key={g.id} g={g} />}
          {tab === "connections" && <ConnectionsTab g={g} />}
        </div>
      </div>
    </aside>
  );
}
