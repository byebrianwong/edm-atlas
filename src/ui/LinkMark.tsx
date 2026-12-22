import type { LinkKind } from "../data/links";

// eslint-disable-next-line react-refresh/only-export-components
export const LINK_KIND_LABEL: Record<LinkKind, string> = {
  branch: "Grew out of",
  fed: "Influenced",
  kin: "Similar sound",
};

const DASH: Record<LinkKind, string | undefined> = { branch: undefined, fed: "6 4", kin: "0.1 4.5" };

/** A short line drawn in the same style as the map's lines. */
export function LinkMark({ kind }: { kind: LinkKind }) {
  return (
    <svg className="linkmark" width="26" height="6" viewBox="0 0 26 6" aria-hidden>
      <line
        x1="2"
        y1="3"
        x2="24"
        y2="3"
        stroke="currentColor"
        strokeWidth={kind === "branch" ? 2.4 : 2}
        strokeLinecap="round"
        strokeDasharray={DASH[kind]}
      />
    </svg>
  );
}
