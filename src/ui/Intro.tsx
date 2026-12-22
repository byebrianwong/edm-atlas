import { useAtlas } from "../state/store";

/** Welcome message on first load. */
export default function Intro() {
  const introSeen = useAtlas((s) => s.introSeen);
  const dismiss = useAtlas((s) => s.dismissIntro);
  if (introSeen) return null;

  return (
    <div className="intro" role="dialog" aria-label="Welcome to EDM Atlas">
      <div className="intro__card">
        <span className="intro__kicker mono">EDM ATLAS</span>
        <h2 className="intro__title">Electronic music, mapped.</h2>
        <p className="intro__lead">
          31 genres in 8 families. Open one to hear what it's made of, see its whole family and
          every genre it connects to, and find out why they're related.
        </p>
        <ul className="intro__controls">
          <li>
            <b>Drag</b> to turn
          </li>
          <li className="for-mouse">
            <b>Scroll</b> to zoom
          </li>
          <li className="for-mouse">
            <b>Click</b> a genre to open it
          </li>
          <li className="for-touch">
            <b>Pinch</b> to zoom
          </li>
          <li className="for-touch">
            <b>Tap</b> a genre to open it
          </li>
        </ul>
        <button className="intro__cta" onClick={dismiss}>
          Enter the atlas
        </button>
      </div>
    </div>
  );
}
