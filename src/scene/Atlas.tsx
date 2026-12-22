import { Canvas } from "@react-three/fiber";
import Director from "./Director";
import Effects from "./Effects";
import { Beams, Links, Nodes } from "./Genres";
import Labels from "./Labels";
import Rig from "./Rig";
import Surroundings from "./Surroundings";

/** The full-window map, with the genre names drawn on top as normal page text. */
export default function Atlas() {
  return (
    <>
      <Canvas
        className="atlas-canvas"
        camera={{ position: [0, 40, 260], fov: 55, near: 1, far: 3000 }}
        dpr={[1, 2]}
        gl={{ antialias: false, powerPreference: "high-performance", alpha: false }}
      >
        <Rig />
        <Director />
        <Surroundings />
        <Beams />
        <Links />
        <Nodes />
        <Effects />
      </Canvas>
      <Labels />
    </>
  );
}
