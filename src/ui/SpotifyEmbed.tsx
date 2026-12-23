import { useEffect, useRef, useState } from "react";
import type { Track } from "../data/genres";

/** Start loading a player when it is this close to the visible area. */
const NEAR = "150px";

/** The closest parent that scrolls, or null for the page itself. */
function scrollParent(el: HTMLElement): HTMLElement | null {
  for (let p = el.parentElement; p; p = p.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(p).overflowY)) return p;
  }
  return null;
}

/**
 * Spotify's player. It loads only when it is about to scroll into view. The
 * browser's own `loading="lazy"` starts too early: it loaded all ten players of a
 * genre at once, and Spotify refuses requests from someone who sends too many.
 */
function Player({ track, compact }: { track: Track; compact?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const watch = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        setNear(true);
        watch.disconnect();
      },
      { root: scrollParent(el), rootMargin: NEAR },
    );
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  return (
    <div ref={box} className="spotify-embed" style={{ height: compact ? 80 : 152 }}>
      {near && (
        <iframe
          title={`${track.artist} — ${track.title}`}
          src={`https://open.spotify.com/embed/track/${track.spotifyId}?theme=0`}
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        />
      )}
    </div>
  );
}

/** A Spotify track embed. Logged-out users get the ~30s preview; that's stated
 *  near the players in the panel. Falls back to a search link if unresolved. */
export default function SpotifyEmbed({
  track,
  compact,
}: {
  track: Track;
  compact?: boolean;
}) {
  if (!track.spotifyId) {
    const q = encodeURIComponent(`${track.artist} ${track.title}`);
    return (
      <a
        className="spotify-fallback"
        href={`https://open.spotify.com/search/${q}`}
        target="_blank"
        rel="noreferrer"
      >
        <span className="spotify-fallback__title">
          {track.artist} — {track.title}
        </span>
        <span className="spotify-fallback__cta">Open in Spotify ↗</span>
      </a>
    );
  }
  // The key builds a new player for each track. Changing the address of an existing
  // player would add a step to the browser's Back button.
  return <Player key={track.spotifyId} track={track} compact={compact} />;
}
