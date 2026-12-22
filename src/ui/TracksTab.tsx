import type { Genre } from "../data/genres";
import { PROFILES } from "../data/profiles";
import SpotifyEmbed from "./SpotifyEmbed";

/** Real tracks to listen to, starting with the one that shows the genre best. */
export default function TracksTab({ g }: { g: Genre }) {
  const { start } = PROFILES[g.id];
  const first = g.examples.find((e) => e.title === start.title);
  const classics = g.examples.filter((e) => !e.recent && e !== first);
  const recent = g.examples.filter((e) => e.recent && e !== first);
  return (
    <>
      {first && (
        <section className="panel__block">
          <h3 className="panel__label">Start here</h3>
          <p className="panel__text start">
            <b>
              {first.artist}, “{first.title}” ({start.year})
            </b>
            {start.note}
          </p>
          <SpotifyEmbed track={first} />
          <p className="panel__note">
            Spotify plays a 30-second preview unless you're signed in to Spotify.
          </p>
        </section>
      )}
      {classics.length > 0 && (
        <section className="panel__block">
          <h3 className="panel__label">More tracks</h3>
          <div className="panel__tracks">
            {classics.map((t) => (
              <SpotifyEmbed key={t.title} track={t} compact />
            ))}
          </div>
        </section>
      )}
      {recent.length > 0 && (
        <section className="panel__block">
          <h3 className="panel__label">From the last few years</h3>
          <div className="panel__tracks">
            {recent.map((t) => (
              <SpotifyEmbed key={t.title} track={t} compact />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
