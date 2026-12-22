import { useAtlas } from "../state/store";

/** A one-line reminder of the controls, shown until a genre is open. */
export default function ControlsHint() {
  const introSeen = useAtlas((s) => s.introSeen);
  const selectedId = useAtlas((s) => s.selectedId);
  if (!introSeen || selectedId) return null;
  return (
    <div className="hint" aria-hidden>
      <span>Drag to turn</span>
      <i />
      <span>Scroll to zoom</span>
      <i />
      <span>Click a genre to open it</span>
    </div>
  );
}
