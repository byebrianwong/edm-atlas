import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { FAMILIES } from "../data/families";
import { FAMILY_MEMBERS } from "../data/graph";
import { seeded } from "../lib/random";
import { useAtlas } from "../state/store";
import {
  CENTROIDS,
  FLOOR_Y,
  TALL_FLOOR_Z,
  YEAR_TICKS,
  galaxyScale,
  isTall,
  yearX,
} from "./layouts";
import {
  FLOOR_FRAG,
  NEBULA_FRAG,
  POINTS_FRAG,
  POINTS_VERT,
  SKY_FRAG,
  SKY_VERT,
  WALL_FRAG,
  WALL_VERT,
} from "./shaders";
import { stage } from "./stage";

const glow = {
  transparent: true,
  depthTest: false,
  depthWrite: false,
  blending: THREE.CustomBlending,
  blendSrc: THREE.OneFactor,
  blendDst: THREE.OneMinusSrcAlphaFactor,
  toneMapped: false,
} as const;

/**
 * Galaxy background. The gas clouds are expensive to compute, so they are drawn
 * once into a cube map and that picture is reused on every frame.
 */
function Sky() {
  const gl = useThree((s) => s.gl);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SKY_VERT,
        fragmentShader: SKY_FRAG,
        side: THREE.BackSide,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        toneMapped: false,
        uniforms: { uSky: { value: null }, uMix: { value: 0 }, uDim: { value: 1 } },
      }),
    [],
  );

  useEffect(() => {
    const px = window.innerWidth < 700 ? 512 : 1024;
    const target = new THREE.WebGLCubeRenderTarget(px, {
      type: THREE.HalfFloatType,
      generateMipmaps: false,
      minFilter: THREE.LinearFilter,
    });
    const scene = new THREE.Scene();
    const paint = new THREE.ShaderMaterial({
      vertexShader: SKY_VERT,
      fragmentShader: NEBULA_FRAG,
      side: THREE.BackSide,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
      uniforms: {
        uDirs: { value: FAMILIES.map((f) => new THREE.Vector3(...f.dir)) },
        uTints: { value: FAMILIES.map((f) => new THREE.Color(f.color).multiplyScalar(0.42)) },
      },
    });
    const ball = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 24), paint);
    ball.frustumCulled = false;
    scene.add(ball);
    new THREE.CubeCamera(0.1, 100, target).update(gl, scene);
    paint.dispose();
    ball.geometry.dispose();
    mat.uniforms.uSky.value = target.texture;
    return () => target.dispose();
  }, [gl, mat]);

  const mesh = useRef<THREE.Mesh>(null);
  useFrame(() => {
    mat.uniforms.uMix.value = stage.galaxy;
    mat.uniforms.uDim.value = 1 - stage.focus * 0.5;
    if (mesh.current) mesh.current.visible = stage.galaxy > 0.004;
  });
  return (
    <mesh ref={mesh} material={mat} frustumCulled={false} renderOrder={-10}>
      <sphereGeometry args={[10, 32, 24]} />
    </mesh>
  );
}

type Dots = { pos: number[]; color: number[]; size: number[]; phase: number[] };

function dotsGeometry(d: Dots) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(d.pos, 3));
  g.setAttribute("aColor", new THREE.Float32BufferAttribute(d.color, 3));
  g.setAttribute("aSize", new THREE.Float32BufferAttribute(d.size, 1));
  g.setAttribute("aPhase", new THREE.Float32BufferAttribute(d.phase, 1));
  return g;
}

const dotsMaterial = (twinkle: number) =>
  new THREE.ShaderMaterial({
    ...glow,
    vertexShader: POINTS_VERT,
    fragmentShader: POINTS_FRAG,
    uniforms: {
      uSize: { value: 1000 },
      uTime: { value: 0 },
      uTwinkle: { value: twinkle },
      uMix: { value: 0 },
    },
  });

/** Distant stars. Most are faint and a few are bright, as in a real sky. */
function Stars() {
  const group = useRef<THREE.Points>(null);
  const { geo, mat } = useMemo(() => {
    const rand = seeded(7);
    const d: Dots = { pos: [], color: [], size: [], phase: [] };
    const tints = ["#ffffff", "#b9d0ff", "#d8c8ff", "#c5fff4", "#ffe3c2"].map(
      (c) => new THREE.Color(c),
    );
    for (let i = 0; i < 4200; i++) {
      const theta = rand() * Math.PI * 2;
      const cos = rand() * 2 - 1;
      const sin = Math.sqrt(1 - cos * cos);
      const r = 420 + rand() * 900;
      d.pos.push(r * sin * Math.cos(theta), r * cos, r * sin * Math.sin(theta));
      const bright = Math.pow(rand(), 7);
      const c = tints[Math.floor(rand() * tints.length)];
      const b = 0.22 + bright * 1.5;
      d.color.push(c.r * b, c.g * b, c.b * b);
      d.size.push((0.7 + bright * 2.2) * (r / 700));
      d.phase.push(rand());
    }
    return { geo: dotsGeometry(d), mat: dotsMaterial(0.35) };
  }, []);
  useFrame(({ gl }, dt) => {
    mat.uniforms.uMix.value = stage.galaxy * (1 - stage.focus * 0.35) + stage.timeline * 0.3;
    mat.uniforms.uTime.value = stage.time;
    mat.uniforms.uSize.value = gl.domElement.height * 0.96;
    if (group.current && stage.time) group.current.rotation.y += dt * 0.004;
  });
  return (
    <points ref={group} geometry={geo} material={mat} frustumCulled={false} renderOrder={-9} />
  );
}

/** A small spiral galaxy of dust for each family, in its colour. */
function Dust() {
  const size = useThree((s) => s.size);
  const clouds = useMemo(
    () =>
      FAMILIES.map((f, fi) => {
        const rand = seeded(900 + fi * 31);
        const members = FAMILY_MEMBERS[f.id].length;
        const reach = 13 + members * 1.9;
        const count = 900 + members * 260;
        const d: Dots = { pos: [], color: [], size: [], phase: [] };
        const core = new THREE.Color(f.glow);
        const edge = new THREE.Color(f.color);
        const c = new THREE.Color();
        const bell = () => rand() + rand() + rand() - 1.5;
        for (let i = 0; i < count; i++) {
          const far = Math.pow(rand(), 0.75);
          const arm = (i % 2) * Math.PI;
          const a = arm + far * 5.2 + bell() * (0.75 - far * 0.25);
          const r = far * reach;
          d.pos.push(Math.cos(a) * r, bell() * (3.4 - far * 2.4), Math.sin(a) * r);
          c.copy(core).lerp(edge, Math.min(1, far * 1.6));
          const b = (1 - far) * 0.34 + 0.07 + Math.pow(rand(), 9) * 0.7;
          d.color.push(c.r * b, c.g * b, c.b * b);
          d.size.push(0.16 + rand() * 0.34);
          d.phase.push(rand());
        }
        return {
          id: f.id,
          geo: dotsGeometry(d),
          mat: dotsMaterial(0.2),
          center: CENTROIDS[f.id],
          tilt: [0.35 + (rand() - 0.5) * 1.3, 0, (rand() - 0.5) * 1.2] as const,
          spin: 0.03 + rand() * 0.03,
        };
      }),
    [],
  );
  const shown = useRef(FAMILIES.map(() => 1)); // eased brightness of each cloud
  const spins = useRef<THREE.Object3D[]>([]);
  useFrame(({ gl }, dt) => {
    const { familyFilter, selectedId } = useAtlas.getState();
    clouds.forEach((c, i) => {
      const want = familyFilter && !selectedId && familyFilter !== c.id ? 0.12 : 1;
      shown.current[i] += (want - shown.current[i]) * Math.min(1, dt * 5);
      const u = c.mat.uniforms;
      u.uMix.value = stage.galaxy * (1 - stage.focus * 0.82) * shown.current[i];
      u.uTime.value = stage.time;
      u.uSize.value = gl.domElement.height * 0.96;
    });
    spins.current.forEach((p, i) => {
      p.visible = stage.galaxy > 0.004;
      if (stage.time) p.rotation.y -= dt * clouds[i].spin;
    });
  });
  const k = galaxyScale(isTall(size.width / size.height));
  return (
    <>
      {clouds.map((c, i) => (
        <group
          key={c.id}
          position={[c.center[0] * k[0], c.center[1] * k[1], c.center[2] * k[2]]}
          rotation={[...c.tilt]}
        >
          <points
            ref={(p) => {
              if (p) spins.current[i] = p;
            }}
            geometry={c.geo}
            material={c.mat}
            frustumCulled={false}
            renderOrder={-8}
          />
        </group>
      ))}
    </>
  );
}

/** Sequencer background. */
function Wall() {
  const mesh = useRef<THREE.Mesh>(null);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        ...glow,
        vertexShader: WALL_VERT,
        fragmentShader: WALL_FRAG,
        uniforms: { uMix: { value: 0 }, uTime: { value: 0 } },
      }),
    [],
  );
  useFrame(() => {
    mat.uniforms.uMix.value = stage.sequencer * (1 - stage.focus * 0.45);
    mat.uniforms.uTime.value = stage.time;
    if (mesh.current) mesh.current.visible = stage.sequencer > 0.004;
  });
  return (
    <mesh ref={mesh} material={mat} position={[0, 0, -14]} frustumCulled={false} renderOrder={-7}>
      <planeGeometry args={[900, 700]} />
    </mesh>
  );
}

/** Timeline floor. */
function Floor() {
  const size = useThree((s) => s.size);
  const tall = isTall(size.width / size.height);
  const mesh = useRef<THREE.Mesh>(null);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        ...glow,
        side: THREE.DoubleSide,
        vertexShader: WALL_VERT,
        fragmentShader: FLOOR_FRAG,
        uniforms: {
          uMix: { value: 0 },
          uTime: { value: 0 },
          uYears: { value: YEAR_TICKS.map(yearX) },
        },
      }),
    [],
  );
  useFrame(() => {
    mat.uniforms.uMix.value = stage.timeline * (1 - stage.focus * 0.7);
    mat.uniforms.uTime.value = stage.time;
    if (mesh.current) mesh.current.visible = stage.timeline > 0.004;
  });
  return (
    <mesh
      ref={mesh}
      material={mat}
      position={tall ? [0, 0, TALL_FLOOR_Z] : [0, FLOOR_Y, 0]}
      rotation={tall ? [0, 0, -Math.PI / 2] : [-Math.PI / 2, 0, 0]}
      frustumCulled={false}
      renderOrder={-6}
    >
      <planeGeometry args={[340, 240]} />
    </mesh>
  );
}

const BACKGROUND = {
  galaxy: new THREE.Color("#04050c"),
  sequencer: new THREE.Color("#08090c"),
  timeline: new THREE.Color("#06061a"),
};

/** Blends the plain background colour between looks. */
function Backdrop() {
  const scene = useThree((s) => s.scene);
  const color = useMemo(() => new THREE.Color("#04050c"), []);
  useEffect(() => {
    scene.background = color;
  }, [scene, color]);
  useFrame(() => {
    const sum = stage.galaxy + stage.sequencer + stage.timeline || 1;
    color.setRGB(0, 0, 0);
    for (const look of ["galaxy", "sequencer", "timeline"] as const) {
      const c = BACKGROUND[look];
      const w = stage[look] / sum;
      color.r += c.r * w;
      color.g += c.g * w;
      color.b += c.b * w;
    }
  });
  return null;
}

/** Everything behind the genres. Each look fades its own part in and out. */
export default function Surroundings() {
  return (
    <>
      <Backdrop />
      <Sky />
      <Stars />
      <Dust />
      <Wall />
      <Floor />
    </>
  );
}
