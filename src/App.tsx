import { lazy, Suspense, useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import AtlasLoading from "./ui/AtlasLoading";
import Brand from "./ui/Brand";
import SearchBox from "./ui/SearchBox";
import ViewToggle from "./ui/ViewToggle";
import NamesToggle from "./ui/NamesToggle";
import LineKey from "./ui/LineKey";
import FamilyLegend from "./ui/FamilyLegend";
import DetailPanel from "./ui/DetailPanel";
import ArtistPage from "./ui/ArtistPage";
import ControlsHint from "./ui/ControlsHint";
import Intro from "./ui/Intro";
import GenreList from "./ui/GenreList";
import { useReducedMotion } from "./hooks/useReducedMotion";
import { detectWebGL } from "./lib/webgl";
import { audibleStems, useAtlas } from "./state/store";
import { playGenre, setAudible, stopGenre, subscribe } from "./audio/player";
import "./styles/app.css";
import "./styles/ui.css";

// The 3D scene pulls in three/r3f/drei/postprocessing — lazy-load it so the
// intro + controls paint immediately and the list-only (no-WebGL) path stays lean.
const Atlas = lazy(() => import("./scene/Atlas"));

export default function App() {
  useReducedMotion();
  const view = useAtlas((s) => s.view);
  const webglOk = useAtlas((s) => s.webglOk);
  const selectedId = useAtlas((s) => s.selectedId);
  const introSeen = useAtlas((s) => s.introSeen);
  const dismissIntro = useAtlas((s) => s.dismissIntro);
  const setPlayer = useAtlas((s) => s.setPlayer);
  const muted = useAtlas((s) => s.muted);
  const solo = useAtlas((s) => s.solo);

  // WebGL support → fall back to the list view if absent.
  useEffect(() => {
    const ok = detectWebGL();
    useAtlas.getState().setWebglOk(ok);
    if (!ok) useAtlas.setState({ view: "list" }); // not setView: that would save it
  }, []);

  // Keep the store and the audio player in step.
  useEffect(() => subscribe(setPlayer), [setPlayer]);
  useEffect(() => setAudible(audibleStems(muted, solo)), [muted, solo]);

  // Opening a genre dismisses the intro.
  useEffect(() => {
    if (selectedId && !introSeen) dismissIntro();
  }, [selectedId, introSeen, dismissIntro]);

  // If a loop is playing and you open another genre, the music moves there too.
  // Closing the panel stops it.
  useEffect(() => {
    const { playing, loading } = useAtlas.getState();
    if (!playing && !loading) return;
    if (selectedId) void playGenre(selectedId);
    else stopGenre();
  }, [selectedId]);

  const showAtlas = webglOk && view !== "list";
  // The artist page is a full-screen route overlay; suppress the first-run intro
  // while it's up so a cold deep-link to /artist/:id isn't covered by it.
  const onArtistRoute = useLocation().pathname.startsWith("/artist/");

  return (
    <div className={`app app--${view}${selectedId ? " has-panel" : ""}`}>
      {showAtlas ? (
        <Suspense fallback={<AtlasLoading />}>
          <Atlas />
        </Suspense>
      ) : (
        <GenreList />
      )}

      <Brand />
      <SearchBox />
      <ViewToggle />
      {showAtlas && !selectedId && (
        <div className="dock">
          <NamesToggle />
          <FamilyLegend />
        </div>
      )}
      {showAtlas && <LineKey />}
      <DetailPanel />
      {showAtlas && !onArtistRoute && <ControlsHint />}
      {showAtlas && !onArtistRoute && <Intro />}

      {/* The atlas/list above stays mounted; the artist page is a route overlay
          so the WebGL context + camera persist while you browse artists. */}
      <Routes>
        <Route path="/artist/:id" element={<ArtistPage />} />
        <Route path="*" element={null} />
      </Routes>
    </div>
  );
}
