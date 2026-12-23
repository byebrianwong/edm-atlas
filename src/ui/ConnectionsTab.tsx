import { ATLAS_BY_ID } from "../data/atlas";
import { FAMILY_BY_ID } from "../data/families";
import type { Genre } from "../data/genres";
import {
  CONNECTIONS,
  FAMILY_MEMBERS,
  compare,
  relationLabel,
  type Connection,
  type Direction,
} from "../data/graph";
import { PROFILES } from "../data/profiles";
import { useAtlas } from "../state/store";
import { LinkMark } from "./LinkMark";
import PlayButton from "./PlayButton";

const GROUPS: { dir: Direction; title: string }[] = [
  { dir: "from", title: "Where it came from" },
  { dir: "to", title: "What it led to" },
  { dir: "similar", title: "What sounds similar" },
];

/** Direct descent is listed before influence. Within each, older genres come first. */
const STRENGTH = { branch: 0, fed: 1, kin: 2 } as const;

function LinkCard({ g, c }: { g: Genre; c: Connection }) {
  const select = useAtlas((s) => s.select);
  const hover = useAtlas((s) => s.hover);
  const other = ATLAS_BY_ID[c.id];
  const fam = FAMILY_BY_ID[other.family];
  return (
    <article
      className="linkcard"
      style={{ ["--c" as string]: fam.color, ["--fam" as string]: fam.color }}
      onPointerEnter={(e) => e.pointerType !== "touch" && hover(c.id)}
      onPointerLeave={() => hover(null)}
    >
      <div className="linkcard__head">
        <button type="button" className="linkcard__name" onClick={() => select(c.id)}>
          {other.name}
          <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden>
            <path d="M9 5l7 7-7 7" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <PlayButton genreId={c.id} name={other.name} small />
      </div>
      <span className="linkcard__rel mono">
        <LinkMark kind={c.link.kind} />
        {relationLabel(c)} · {PROFILES[c.id].era}
      </span>
      <p>{c.link.why}</p>
      <ul className="linkcard__facts">
        {compare(g, other).map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>
    </article>
  );
}

/** How the genre started, every genre it is linked to, and the reason for each link. */
export default function ConnectionsTab({ g }: { g: Genre }) {
  const select = useAtlas((s) => s.select);
  const all = CONNECTIONS[g.id];
  const linked = new Set(all.map((c) => c.id));
  const rest = FAMILY_MEMBERS[g.family].filter((id) => id !== g.id && !linked.has(id));
  const p = PROFILES[g.id];

  return (
    <>
      <section className="panel__block">
        <h3 className="panel__label">
          How it started · {p.place}, {p.era[0].toLowerCase() + p.era.slice(1)}
        </h3>
        <p className="panel__text">{g.history}</p>
        <a className="panel__learn" href={g.learnMore.url} target="_blank" rel="noopener noreferrer">
          Read more on {g.learnMore.label}
          <svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true">
            <path
              d="M7 17L17 7M9 7h8v8"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </svg>
        </a>
      </section>

      {GROUPS.map(({ dir, title }) => {
        const items = all
          .filter((c) => c.dir === dir)
          .sort((a, b) => STRENGTH[a.link.kind] - STRENGTH[b.link.kind]);
        if (items.length === 0) return null;
        return (
          <section key={dir} className="panel__block">
            <h3 className="panel__label">{title}</h3>
            {items.map((c) => (
              <LinkCard key={c.id} g={g} c={c} />
            ))}
          </section>
        );
      })}

      {rest.length > 0 && (
        <section className="panel__block">
          <h3 className="panel__label">Also in {g.family}</h3>
          <p className="panel__note panel__note--top">
            Same family, but not directly linked to {g.name}.
          </p>
          <div className="chips">
            {rest.map((id) => (
              <button
                key={id}
                type="button"
                className="chip"
                style={{ ["--c" as string]: FAMILY_BY_ID[g.family].color }}
                onClick={() => select(id)}
              >
                <span className="chip__dot" />
                {ATLAS_BY_ID[id].name}
              </button>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
