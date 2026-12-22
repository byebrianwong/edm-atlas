import { useMemo } from "react";
import { noteToHz } from "../audio/dsp";
import { drumBar, noteBar, type Loop, type NotePart } from "../data/loops";

const LEVEL: Record<string, number> = { X: 1, x: 0.85, o: 0.35, r: 1, t: 1 };

/** Faint columns that mark the beats, brighter at the start of each bar. */
function Grid({ steps, h }: { steps: number; h: number }) {
  const beats = Array.from({ length: steps / 4 }, (_, i) => i);
  return (
    <>
      {beats.map((b) => (
        <rect
          key={b}
          x={b * 4}
          y={0}
          width={4}
          height={h}
          className={b % 2 ? "lane__beat" : "lane__beat lane__beat--odd"}
        />
      ))}
      {beats
        .filter((b) => b % 4 === 0 && b > 0)
        .map((b) => (
          <line key={b} x1={b * 4} x2={b * 4} y1={0} y2={h} className="lane__bar" />
        ))}
    </>
  );
}

/** Every drum in the loop, one row each. */
export function DrumLane({ loop }: { loop: Loop }) {
  const steps = loop.bars * 16;
  const rows = useMemo(
    () =>
      loop.drums.map((part) => ({
        name: part.name,
        hits: Array.from({ length: loop.bars }, (_, b) => [...drumBar(part, b)])
          .flat()
          .flatMap((c, i) => (c === "." ? [] : [{ i, v: LEVEL[c] ?? 0.8, roll: c === "r" || c === "t" }])),
      })),
    [loop],
  );
  return (
    <div className="lane">
      <div className="lane__names" aria-hidden>
        {rows.map((r, i) => (
          <span key={i}>{r.name}</span>
        ))}
      </div>
      <div className="lane__area">
        <svg
          viewBox={`0 0 ${steps} ${rows.length}`}
          preserveAspectRatio="none"
          style={{ height: rows.length * 13 }}
          role="img"
          aria-label={`Drum pattern: ${rows.map((r) => r.name).join(", ")}`}
        >
          <Grid steps={steps} h={rows.length} />
          {rows.map((r, y) =>
            r.hits.map((h) => (
              <rect
                key={`${y}-${h.i}`}
                x={h.i + 0.08}
                y={y + 0.16}
                width={h.roll ? 0.94 : 0.74}
                height={0.68}
                className="lane__hit"
                opacity={h.v}
              />
            )),
          )}
        </svg>
        <i className="lane__head" />
      </div>
    </div>
  );
}

const NOTES = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];
const noteName = (midi: number) => {
  const m = Math.round(midi);
  return NOTES[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1);
};

type Note = { at: number; len: number; midi: number; soft: boolean };

function notesOf(loop: Loop, part: NotePart): Note[] {
  const tokens = Array.from({ length: loop.bars }, (_, b) => noteBar(part, b)).flat();
  const out: Note[] = [];
  tokens.forEach((tok, at) => {
    if (tok === "." || tok === "-") return;
    let len = 1;
    while (tokens[at + len] === "-") len++;
    const name = tok.replace(/^~/, "").replace(/@.*$/, "").replace(/!$/, "");
    for (const n of (loop.chords?.[name] ?? name).split(" ")) {
      out.push({ at, len, midi: 69 + 12 * Math.log2(noteToHz(n) / 440), soft: tok[0] === "~" });
    }
  });
  return out;
}

/** Notes drawn as bars: left to right is time, up is higher in pitch. */
export function NoteLane({ loop, parts, label }: { loop: Loop; parts: NotePart[]; label: string }) {
  const steps = loop.bars * 16;
  const { notes, lo, span, low, high } = useMemo(() => {
    const all = parts.flatMap((p, pi) => notesOf(loop, p).map((n) => ({ ...n, pi })));
    const low = Math.min(...all.map((n) => n.midi));
    const high = Math.max(...all.map((n) => n.midi));
    // Leave room around a line that barely moves, so it doesn't look dramatic.
    const range = Math.max(high - low, 7);
    return { notes: all, lo: (low + high - range) / 2, span: range, low, high };
  }, [loop, parts]);
  const rows = span + 3;
  return (
    <div className="lane">
      <div className="lane__range mono" aria-hidden>
        <span>{noteName(high)}</span>
        {low !== high && <span>{noteName(low)}</span>}
      </div>
      <div className="lane__area">
        <svg
          viewBox={`0 0 ${steps} ${rows}`}
          preserveAspectRatio="none"
          style={{ height: Math.min(74, 34 + span * 1.3) }}
          role="img"
          aria-label={label}
        >
          <Grid steps={steps} h={rows} />
          {notes.map((n, i) => (
            <rect
              key={i}
              x={n.at + 0.08}
              y={rows - 2 - (n.midi - lo)}
              width={Math.max(0.7, n.len - 0.24)}
              height={Math.max(1, rows / 26)}
              className={`lane__note${n.pi ? " lane__note--alt" : ""}`}
            />
          ))}
        </svg>
        <i className="lane__head" />
      </div>
    </div>
  );
}
