import { toggleGenre } from "../audio/player";
import { useAtlas } from "../state/store";

/** Plays or stops a genre's loop. `small` is the round version used on cards. */
export default function PlayButton({
  genreId,
  name,
  detail,
  small,
}: {
  genreId: string;
  name: string;
  detail?: string;
  small?: boolean;
}) {
  const playing = useAtlas((s) => s.playing === genreId);
  const loading = useAtlas((s) => s.loading === genreId);
  const verb = playing ? "Stop" : "Play";
  return (
    <button
      type="button"
      className={`play${small ? " play--small" : ""}${playing ? " is-playing" : ""}`}
      onClick={() => void toggleGenre(genreId)}
      aria-pressed={playing}
      aria-label={`${verb} the ${name} loop`}
      title={small ? `${verb} the ${name} loop` : undefined}
    >
      <span className="play__icon" aria-hidden>
        {loading ? (
          <span className="play__spin" />
        ) : playing ? (
          <svg viewBox="0 0 24 24" width="16" height="16">
            <rect x="7" y="7" width="10" height="10" rx="1.5" fill="currentColor" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" width="16" height="16">
            <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />
          </svg>
        )}
      </span>
      {!small && (
        <span className="play__text">
          <b>{loading ? "Building the loop…" : playing ? "Stop" : `Play the ${name} loop`}</b>
          {detail && <small className="mono">{detail}</small>}
        </span>
      )}
    </button>
  );
}
