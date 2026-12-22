import { useAtlas, type LabelMode } from "../state/store";

const MODES: { id: LabelMode; label: string; hint: string }[] = [
  { id: "core", label: "Core genres", hint: "Name the main genre of each family" },
  { id: "all", label: "All genres", hint: "Name all 31 genres" },
];

/** Chooses which genre names the map shows. */
export default function NamesToggle() {
  const mode = useAtlas((s) => s.labelMode);
  const setMode = useAtlas((s) => s.setLabelMode);
  return (
    <div className="names" role="group" aria-label="Names on the map">
      <span className="dock__title">Names</span>
      <div className="seg">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            className={mode === m.id ? "is-on" : ""}
            aria-pressed={mode === m.id}
            title={m.hint}
            onClick={() => setMode(m.id)}
          >
            {m.label}
          </button>
        ))}
      </div>
    </div>
  );
}
