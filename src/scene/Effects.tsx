import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { EffectComposer, Noise, Vignette } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect } from "postprocessing";
import { stage } from "./stage";

/**
 * Glow, darkened corners and a little film grain. The glow is strong in the galaxy
 * and nearly off in the sequencer, which should look crisp.
 *
 * The bloom effect is created here rather than with the library's <Bloom>. That
 * component turns its props into JSON, which throws in React 19 if you pass a ref.
 */
export default function Effects() {
  const bloom = useMemo(
    () =>
      new BloomEffect({
        luminanceThreshold: 0.22,
        luminanceSmoothing: 0.6,
        mipmapBlur: true,
        radius: 0.7,
      }),
    [],
  );
  useEffect(() => () => bloom.dispose(), [bloom]);
  useFrame(() => {
    bloom.intensity = stage.galaxy * 0.95 + stage.sequencer * 0.28 + stage.timeline * 0.85;
  });
  return (
    <EffectComposer multisampling={4}>
      <primitive object={bloom} dispose={null} />
      <Vignette offset={0.28} darkness={0.58} />
      <Noise premultiply blendFunction={BlendFunction.ADD} opacity={0.22} />
    </EffectComposer>
  );
}
