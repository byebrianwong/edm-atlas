import type { ReactNode } from "react";
import { useAtlas, type View } from "../state/store";

const icon = (children: ReactNode) => (
  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);

const VIEWS: { id: View; label: string; hint: string; icon: ReactNode }[] = [
  {
    id: "galaxy",
    label: "Galaxy",
    hint: "Each genre is a star, each family a galaxy",
    icon: icon(<path d="M12 3l1.8 7.2L21 12l-7.2 1.8L12 21l-1.8-7.2L3 12l7.2-1.8z" />),
  },
  {
    id: "sequencer",
    label: "Sequencer",
    hint: "Each genre is a disc showing its drum and bass pattern",
    icon: icon(
      <>
        <circle cx="12" cy="12" r="8.5" strokeDasharray="4.2 2.5" />
        <circle cx="12" cy="12" r="4" strokeDasharray="2.4 1.8" />
      </>,
    ),
  },
  {
    id: "timeline",
    label: "Timeline",
    hint: "Genres placed by the year they appeared and their tempo",
    icon: icon(<path d="M3 20h18M6 20v-6M11 20V9M16 20v-8M20 20V4" />),
  },
  {
    id: "list",
    label: "List",
    hint: "Every genre as a card, without 3D",
    icon: icon(<path d="M4 6h16M4 12h16M4 18h16" />),
  },
];

/** Switches between the three looks of the map and the plain list. */
export default function ViewToggle() {
  const view = useAtlas((s) => s.view);
  const setView = useAtlas((s) => s.setView);
  const webglOk = useAtlas((s) => s.webglOk);
  return (
    <div className="viewtoggle seg" role="group" aria-label="Map look">
      {VIEWS.map((v) => {
        const off = v.id !== "list" && !webglOk;
        return (
          <button
            key={v.id}
            type="button"
            className={view === v.id ? "is-on" : ""}
            aria-pressed={view === v.id}
            aria-label={v.label}
            onClick={() => setView(v.id)}
            disabled={off}
            title={off ? "3D isn't available on this device" : v.hint}
          >
            {v.icon}
            <span>{v.label}</span>
          </button>
        );
      })}
    </div>
  );
}
