import { useAtlas } from "../state/store";
import { LINK_KIND_LABEL, LinkMark } from "./LinkMark";

/** Explains the three kinds of line. Shown while a genre is open. */
export default function LineKey() {
  const selectedId = useAtlas((s) => s.selectedId);
  if (!selectedId) return null;
  return (
    <div className="linekey" aria-label="What the lines mean">
      {(["branch", "fed", "kin"] as const).map((k) => (
        <span key={k}>
          <LinkMark kind={k} />
          {LINK_KIND_LABEL[k]}
        </span>
      ))}
      <span className="linekey__note">Light moves from the older genre to the newer one</span>
    </div>
  );
}
