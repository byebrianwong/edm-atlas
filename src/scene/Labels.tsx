import { useEffect } from "react";
import { useAtlas } from "../state/store";
import { ATLAS_BY_ID, ATLAS_GENRES } from "../data/atlas";
import { CONNECTIONS, CORE_IDS, relationLabel } from "../data/graph";
import { FAMILY_BY_ID } from "../data/families";
import { PROFILES } from "../data/profiles";
import { YEAR_TICKS } from "./layouts";
import { card, labelEls, labelSize, yearEls } from "./labelRefs";

/** How `other` relates to the open genre, or undefined if they aren't linked. */
function relationOf(open: string, other: string): string | undefined {
  const c = CONNECTIONS[open].find((x) => x.id === other);
  return c && relationLabel(c);
}

/** Let the wheel zoom the map even when the pointer is over a name. */
function passWheel(e: React.WheelEvent) {
  document
    .querySelector(".atlas-canvas canvas")
    ?.dispatchEvent(new WheelEvent("wheel", e.nativeEvent));
}

/** What you see when you point at a genre: what it is, or how it relates. */
function HoverCard() {
  const hoveredId = useAtlas((s) => s.hoveredId);
  const selectedId = useAtlas((s) => s.selectedId);
  const g = hoveredId ? ATLAS_BY_ID[hoveredId] : null;
  const fam = g ? FAMILY_BY_ID[g.family] : null;
  const link =
    selectedId && hoveredId ? CONNECTIONS[selectedId].find((c) => c.id === hoveredId) : undefined;
  return (
    <div
      className="map-card"
      ref={(el) => {
        card.el = el;
        return () => {
          card.el = null;
        };
      }}
      style={fam ? { ["--c" as string]: fam.color } : undefined}
      aria-hidden
    >
      {g && fam && (
        <>
          <span className="map-card__name">{g.name}</span>
          <span className="map-card__meta mono">
            {link && selectedId
              ? relationOf(selectedId, g.id)
              : `${fam.short} · ${g.typicalBpm} BPM · ${PROFILES[g.id].era}`}
          </span>
          <span className="map-card__text">
            {link ? link.link.why : selectedId ? `Also in the ${fam.id} family. ${g.unique}` : g.unique}
          </span>
        </>
      )}
    </div>
  );
}

/** The genre names drawn over the map. Each one is a button that opens its genre. */
export default function Labels() {
  const view = useAtlas((s) => s.view);
  const selectedId = useAtlas((s) => s.selectedId);

  useEffect(() => {
    const seen = new ResizeObserver((entries) => {
      for (const e of entries) {
        const el = e.target as HTMLElement;
        labelSize.set(el.dataset.id!, [el.offsetWidth, el.offsetHeight]);
      }
    });
    labelEls.forEach((el, id) => {
      labelSize.set(id, [el.offsetWidth, el.offsetHeight]);
      seen.observe(el);
    });
    return () => seen.disconnect();
  }, []);

  return (
    <div className={`map-labels map-labels--${view}${selectedId ? " has-open" : ""}`}>
      {YEAR_TICKS.map((y) => (
        <span
          key={y}
          className="map-year mono"
          ref={(el) => {
            if (el) yearEls.set(y, el);
            return () => {
              yearEls.delete(y);
            };
          }}
          aria-hidden
        >
          {y}
        </span>
      ))}
      {ATLAS_GENRES.map((g) => {
        const relation = selectedId ? relationOf(selectedId, g.id) : undefined;
        const role = !selectedId
          ? CORE_IDS.has(g.id)
            ? "is-core"
            : ""
          : g.id === selectedId
            ? "is-open"
            : relation
              ? "is-linked"
              : "is-family";
        const note = relation ?? (view === "timeline" && !selectedId ? PROFILES[g.id].born : null);
        return (
          <button
            key={g.id}
            type="button"
            data-id={g.id}
            className={`map-label ${role}`}
            style={{ ["--c" as string]: FAMILY_BY_ID[g.family].glow }}
            ref={(el) => {
              if (el) labelEls.set(g.id, el);
              return () => {
                labelEls.delete(g.id);
              };
            }}
            onClick={() => useAtlas.getState().select(g.id)}
            onPointerEnter={(e) => {
              if (e.pointerType !== "touch") useAtlas.getState().hover(g.id);
            }}
            onPointerLeave={() => useAtlas.getState().hover(null)}
            onWheel={passWheel}
          >
            {g.name}
            {note && <small>{note}</small>}
          </button>
        );
      })}
      <HoverCard />
    </div>
  );
}
