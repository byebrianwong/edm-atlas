import { useEffect, useRef } from "react";
import { getPhase, prepare } from "../audio/player";
import type { Genre } from "../data/genres";
import { LOOPS, type StemId } from "../data/loops";
import { PROFILES, type Profile } from "../data/profiles";
import { audibleStems, useAtlas } from "../state/store";
import { DrumLane, NoteLane } from "./Lanes";
import PlayButton from "./PlayButton";

const LAYERS: { stem: StemId; title: string; text: (p: Profile) => string }[] = [
  { stem: "drums", title: "Drums", text: (p) => p.drums },
  { stem: "bass", title: "Bass", text: (p) => p.bass },
  { stem: "harmony", title: "Harmony", text: (p) => p.harmony },
  { stem: "hook", title: "Hook", text: (p) => p.hook },
];

/** Moves the playheads by updating one CSS variable, without re-rendering React. */
function usePlayhead(active: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !active) return;
    let raf = 0;
    const tick = () => {
      el.style.setProperty("--head", String(getPhase() ?? 0));
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [active]);
  return ref;
}

/** What the genre sounds like, layer by layer, with a loop you can take apart. */
export default function SoundTab({ g }: { g: Genre }) {
  const p = PROFILES[g.id];
  const loop = LOOPS[g.id];
  const playing = useAtlas((s) => s.playing === g.id);
  const muted = useAtlas((s) => s.muted);
  const solo = useAtlas((s) => s.solo);
  const toggleMute = useAtlas((s) => s.toggleMute);
  const toggleSolo = useAtlas((s) => s.toggleSolo);
  const audible = audibleStems(muted, solo);
  const ref = usePlayhead(playing);

  // Build the loop shortly after the genre opens, so pressing play is instant.
  useEffect(() => {
    const wait = setTimeout(() => void prepare(g.id), 500);
    return () => clearTimeout(wait);
  }, [g.id]);

  return (
    <div ref={ref} className={playing ? "sound is-playing" : "sound"}>
      <section className="panel__block">
        <h3 className="panel__label">How to recognize it</h3>
        <ol className="spot">
          {p.spot.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ol>
      </section>

      <section className="panel__block">
        <h3 className="panel__label">What it's made of</h3>
        <PlayButton
          genreId={g.id}
          name={g.name}
          detail={`${loop.bpm} BPM · ${loop.key} · ${loop.bars} bars`}
        />
        <p className="panel__note">
          An original loop made for this site to show how the parts fit together. Solo a layer to
          hear it alone, or switch layers off.
        </p>

        {LAYERS.map(({ stem, title, text }) => {
          const parts = stem === "drums" ? null : loop[stem];
          const inLoop = stem === "drums" || Boolean(parts?.length);
          return (
            <div key={stem} className={`layer${inLoop && !audible[stem] ? " is-off" : ""}`}>
              <div className="layer__head">
                <h4>{title}</h4>
                {inLoop && (
                  <div className="layer__ctl">
                    <button
                      type="button"
                      className={solo === stem ? "is-on" : ""}
                      aria-pressed={solo === stem}
                      onClick={() => toggleSolo(stem)}
                      title={`Hear only the ${title.toLowerCase()}`}
                    >
                      Solo
                    </button>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={audible[stem]}
                      aria-label={`${title} on`}
                      className="switch"
                      onClick={() => toggleMute(stem)}
                    />
                  </div>
                )}
              </div>
              {stem === "drums" ? (
                <DrumLane loop={loop} />
              ) : (
                parts?.length && (
                  <NoteLane loop={loop} parts={parts} label={`${title} notes over ${loop.bars} bars`} />
                )
              )}
              <p>{text(p)}</p>
            </div>
          );
        })}
      </section>

      <section className="panel__block">
        <h3 className="panel__label">Vocals</h3>
        <p className="panel__text">{p.vocals}</p>
      </section>
      <section className="panel__block">
        <h3 className="panel__label">How a track is laid out</h3>
        <p className="panel__text">{p.structure}</p>
      </section>
      <section className="panel__block">
        <h3 className="panel__label">Typical gear and techniques</h3>
        <ul className="tools">
          {p.tools.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
