import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { FAMILY_BY_ID } from "../data/families";
import { GENRE_BY_ID } from "../data/genres";
import { GENRE_IDS } from "../data/graph";
import { LINKS } from "../data/links";
import { FLOOR_Y, TALL_FLOOR_Z, isTall } from "./layouts";
import { patternTexture } from "./patterns";
import {
  BEAM_FRAG,
  BEAM_VERT,
  LINK_FRAG,
  LINK_VERT,
  NODE_FRAG,
  NODE_VERT,
} from "./shaders";
import { LINK_ENDS, N, links, nodes, stage } from "./stage";

const colorOf = (id: string, key: "color" | "glow") =>
  new THREE.Color(FAMILY_BY_ID[GENRE_BY_ID[id].family][key]);

/** Nothing here writes depth: genres and lines are layered by draw order instead. */
const flat = {
  transparent: true,
  depthTest: false,
  depthWrite: false,
  blending: THREE.CustomBlending,
  blendSrc: THREE.OneFactor,
  blendDst: THREE.OneMinusSrcAlphaFactor,
  toneMapped: false,
} as const;

/** A strip of squares, one per item, with `cuts` pieces along its length. */
function strips(count: number, cuts: number, fill: (item: number) => Record<string, number[]>) {
  const geo = new THREE.BufferGeometry();
  const pos: number[] = [];
  const index: number[] = [];
  const extra: Record<string, number[]> = {};
  const sizes: Record<string, number> = {};
  for (let n = 0; n < count; n++) {
    const base = pos.length / 3;
    const attrs = fill(n);
    for (let c = 0; c <= cuts; c++) {
      for (const side of [-1, 1]) {
        pos.push(c / cuts, side, 0);
        for (const [name, v] of Object.entries(attrs)) {
          (extra[name] ??= []).push(...v);
          sizes[name] = v.length;
        }
      }
      if (c < cuts) {
        const o = base + c * 2;
        index.push(o, o + 1, o + 2, o + 1, o + 3, o + 2);
      }
    }
  }
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  for (const [name, v] of Object.entries(extra)) {
    geo.setAttribute(name, new THREE.Float32BufferAttribute(v, sizes[name]));
  }
  geo.setIndex(index);
  return geo;
}

/** The genres. One material draws all three looks and blends between them. */
export function Nodes() {
  const { geo, mat } = useMemo(() => {
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute(
      "position",
      new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3),
    );
    g.setIndex([0, 1, 2, 0, 2, 3]);
    g.instanceCount = N;
    const attr = (name: string, n: number, get: (id: string, i: number) => number[]) =>
      g.setAttribute(
        name,
        new THREE.InstancedBufferAttribute(new Float32Array(GENRE_IDS.flatMap(get)), n),
      );
    attr("aId", 1, (_, i) => [i]);
    attr("aColor", 3, (id) => colorOf(id, "color").toArray());
    attr("aGlow", 3, (id) => colorOf(id, "glow").toArray());
    const m = new THREE.ShaderMaterial({
      ...flat,
      vertexShader: NODE_VERT,
      fragmentShader: NODE_FRAG,
      uniforms: {
        uNodes: { value: nodes.tex },
        uPattern: { value: patternTexture() },
        uLooks: { value: new THREE.Vector3() },
        uTime: { value: 0 },
        uReach: { value: 6 },
        uPxPerUnit: { value: 1 },
      },
    });
    return { geo: g, mat: m };
  }, []);

  useFrame(({ camera, gl }) => {
    const u = mat.uniforms;
    u.uLooks.value.set(stage.galaxy, stage.sequencer, stage.timeline);
    u.uTime.value = stage.time;
    // Discs need far less room around them than glowing stars do.
    u.uReach.value = THREE.MathUtils.lerp(2.3, 6, Math.min(1, (stage.galaxy + stage.timeline) * 3));
    const cam = camera as THREE.PerspectiveCamera;
    u.uPxPerUnit.value =
      gl.domElement.height / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)));
  });
  return <mesh geometry={geo} material={mat} frustumCulled={false} renderOrder={3} />;
}

/** The lines between genres. */
export function Links() {
  const size = useThree((s) => s.size);
  const { geo, mat } = useMemo(() => {
    const g = strips(LINKS.length, 36, (i) => ({
      aLink: [i],
      aEnds: [...LINK_ENDS[i]],
      aFromColor: colorOf(LINKS[i].from, "color").toArray(),
      aToColor: colorOf(LINKS[i].to, "color").toArray(),
    }));
    const m = new THREE.ShaderMaterial({
      ...flat,
      vertexShader: LINK_VERT,
      fragmentShader: LINK_FRAG,
      side: THREE.DoubleSide,
      uniforms: {
        uNodes: { value: nodes.tex },
        uLinks: { value: links.tex },
        uRes: { value: new THREE.Vector2(1, 1) },
        uTime: { value: 0 },
      },
    });
    return { geo: g, mat: m };
  }, []);
  useFrame(() => {
    mat.uniforms.uRes.value.set(size.width, size.height);
    mat.uniforms.uTime.value = stage.time;
  });
  return <mesh geometry={geo} material={mat} frustumCulled={false} renderOrder={2} />;
}

/** Timeline only: a beam from each genre down to its year on the floor. */
export function Beams() {
  const size = useThree((s) => s.size);
  const mesh = useRef<THREE.Mesh>(null);
  const { geo, mat } = useMemo(() => {
    const g = strips(N, 12, (i) => ({ aId: [i], aColor: colorOf(GENRE_IDS[i], "color").toArray() }));
    const m = new THREE.ShaderMaterial({
      ...flat,
      vertexShader: BEAM_VERT,
      fragmentShader: BEAM_FRAG,
      side: THREE.DoubleSide,
      uniforms: {
        uNodes: { value: nodes.tex },
        uToFloor: { value: new THREE.Matrix4() },
        uRes: { value: new THREE.Vector2(1, 1) },
        uMix: { value: 0 },
      },
    });
    return { geo: g, mat: m };
  }, []);
  useFrame(() => {
    const u = mat.uniforms;
    u.uRes.value.set(size.width, size.height);
    u.uMix.value = stage.timeline * (1 - stage.focus);
    if (mesh.current) mesh.current.visible = u.uMix.value > 0.004;
    if (isTall(size.width / size.height)) {
      u.uToFloor.value.set(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, TALL_FLOOR_Z, 0, 0, 0, 1);
    } else {
      u.uToFloor.value.set(1, 0, 0, 0, 0, 0, 0, FLOOR_Y, 0, 0, 1, 0, 0, 0, 0, 1);
    }
  });
  return <mesh ref={mesh} geometry={geo} material={mat} frustumCulled={false} renderOrder={1} />;
}
