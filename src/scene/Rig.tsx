import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { FAMILY_MEMBERS } from "../data/graph";
import type { FamilyId } from "../data/genres";
import { useAtlas, type Look } from "../state/store";
import { homeView, isTall, layoutFor } from "./layouts";
import { stage } from "./stage";

/** Distance from the camera to the plane an open genre is laid out on. */
const FOCUS_DIST = 100;

type Pose = { cam: THREE.Vector3; target: THREE.Vector3 };
type Flight = { t: number; dur: number; from: Pose; to: Pose };

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const v = new THREE.Vector3();
const w = new THREE.Vector3();
const q = new THREE.Quaternion();
const euler = new THREE.Euler();

/** Moves along an arc around the target instead of cutting straight through the map. */
function between(f: Flight, k: number, camera: THREE.Camera, target: THREE.Vector3) {
  target.lerpVectors(f.from.target, f.to.target, k);
  v.copy(f.from.cam).sub(f.from.target);
  w.copy(f.to.cam).sub(f.to.target);
  const dist = THREE.MathUtils.lerp(v.length(), w.length(), k);
  v.normalize().lerp(w.normalize(), k).normalize();
  camera.position.copy(target).addScaledVector(v, dist);
  camera.lookAt(target);
}

/**
 * The camera. Nothing open: you can turn and zoom the map. Genre open: the camera
 * holds still, because the genres come to it (see Director.tsx), and only sways a
 * little with the pointer to show depth.
 */
export default function Rig() {
  const controls = useRef<any>(null);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const flight = useRef<Flight | null>(null);
  const saved = useRef<(Pose & { look: Look }) | null>(null);
  const seen = useRef({
    look: "" as Look | "",
    selected: null as string | null,
    filter: null as FamilyId | null,
    tall: false,
    fit: 0,
  });
  const sway = useRef({ x: 0, y: 0 });

  const home = (look: Look): Pose => {
    const view = homeView(look, isTall(size.width / size.height));
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const dist = Math.max(view.half[1] / tan, view.half[0] / (tan * (size.width / size.height)));
    const target = new THREE.Vector3(...view.target);
    return { target, cam: new THREE.Vector3(...view.dir).setLength(dist).add(target) };
  };

  /** Close-up of one family, seen from the current side. */
  const familyPose = (look: Look, fam: FamilyId, from: Pose): Pose => {
    const layout = layoutFor(look, isTall(size.width / size.height));
    const spots = FAMILY_MEMBERS[fam].map((id) => new THREE.Vector3(...layout[id].pos));
    const target = spots.reduce((a, b) => a.add(b), new THREE.Vector3()).divideScalar(spots.length);
    const reach = Math.max(16, ...spots.map((p) => p.distanceTo(target)));
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const dist = (reach * 1.45) / Math.min(tan, tan * (size.width / size.height));
    const wide = home(look);
    const dir = from.cam.clone().sub(from.target).normalize();
    const far = wide.cam.distanceTo(wide.target);
    return { target, cam: dir.setLength(Math.min(dist, far)).add(target) };
  };

  const setLimits = (look: Look) => {
    const c = controls.current;
    const tall = isTall(size.width / size.height);
    const view = homeView(look, tall);
    const at = new THREE.Spherical().setFromVector3(new THREE.Vector3(...view.dir));
    const far = home(look).cam.distanceTo(new THREE.Vector3(...view.target));
    c.minAzimuthAngle = view.turn ? at.theta - view.turn.side : -Infinity;
    c.maxAzimuthAngle = view.turn ? at.theta + view.turn.side : Infinity;
    c.minPolarAngle = view.turn ? Math.max(0.1, at.phi - view.turn.up) : 0.35;
    c.maxPolarAngle = view.turn ? Math.min(3, at.phi + view.turn.up) : Math.PI - 0.35;
    c.minDistance = far * 0.22;
    c.maxDistance = far * 1.5;
    c.enablePan = look !== "galaxy";
  };

  const flyTo = (to: Pose, dur: number, now: Pose) => {
    flight.current = { t: 0, dur, from: now, to };
  };

  useEffect(() => {
    // Open with a slow push in.
    const start = home(useAtlas.getState().view === "list" ? "galaxy" : (useAtlas.getState().view as Look));
    camera.position.copy(start.cam).sub(start.target).multiplyScalar(1.55).add(start.target);
    camera.lookAt(start.target);
    controls.current?.target.copy(start.target);
    // Only when the scene first appears.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useFrame((state, dtRaw) => {
    const c = controls.current;
    if (!c) return;
    const dt = Math.min(dtRaw, 0.05);
    const s = useAtlas.getState();
    if (s.view === "list") return;
    const look = s.view;
    const was = seen.current;
    const tall = isTall(size.width / size.height);
    const fit = size.width * 10000 + size.height;
    const now = (): Pose => ({ cam: camera.position.clone(), target: c.target.clone() });

    // ---- react to what changed ----
    const first = was.look === "";
    if (s.selectedId && !was.selected) {
      saved.current = { ...(flight.current?.to ?? now()), look };
      flight.current = null;
      const fwd = camera.getWorldDirection(new THREE.Vector3());
      stage.focusPose = {
        center: camera.position.clone().addScaledVector(fwd, FOCUS_DIST),
        quat: camera.quaternion.clone(),
        dist: FOCUS_DIST,
      };
    } else if (!s.selectedId && was.selected) {
      // Go back to where you were, unless the look or the screen changed meanwhile.
      if (stage.focusPose) c.target.copy(stage.focusPose.center);
      const back = saved.current;
      flyTo(back && back.look === look && was.fit === fit ? back : home(look), 1.1, now());
      stage.focusPose = null;
    } else if (!s.selectedId) {
      if (first || was.look !== look) {
        flyTo(s.familyFilter ? familyPose(look, s.familyFilter, home(look)) : home(look), first ? 2.4 : 1.5, now());
      } else if (was.filter !== s.familyFilter) {
        flyTo(s.familyFilter ? familyPose(look, s.familyFilter, now()) : home(look), 1.2, now());
      } else if (was.fit !== fit) {
        flyTo(home(look), 0.5, now());
      }
    }
    if (s.selectedId && saved.current && was.fit !== fit) saved.current.look = "" as Look;
    if (was.look !== look || was.tall !== tall || was.fit !== fit) setLimits(look);
    seen.current = { look, selected: s.selectedId, filter: s.familyFilter, tall, fit };

    // ---- genre open: hold still, with a slight sway ----
    if (stage.focusPose) {
      c.enabled = false;
      const { center, quat, dist } = stage.focusPose;
      const still = s.reducedMotion;
      const t = state.clock.elapsedTime;
      const px = still ? 0 : state.pointer.x + Math.sin(t * 0.23) * 0.35;
      const py = still ? 0 : state.pointer.y + Math.cos(t * 0.19) * 0.35;
      const k = 1 - Math.exp(-dt * 2.5);
      sway.current.x += (px - sway.current.x) * k;
      sway.current.y += (py - sway.current.y) * k;
      q.copy(quat).multiply(
        new THREE.Quaternion().setFromEuler(
          euler.set(-sway.current.y * 0.028, sway.current.x * 0.04, 0),
        ),
      );
      camera.quaternion.copy(q);
      camera.position.copy(center).addScaledVector(v.set(0, 0, 1).applyQuaternion(q), dist);
      return;
    }

    // ---- flying ----
    if (flight.current) {
      const f = flight.current;
      c.enabled = false;
      f.t = s.reducedMotion ? 1 : Math.min(1, f.t + dt / f.dur);
      between(f, ease(f.t), camera, c.target);
      if (f.t >= 1) flight.current = null;
      return;
    }

    // ---- free ----
    c.enabled = true;
    c.autoRotate = look === "galaxy" && !s.reducedMotion && !s.hoveredId && !s.familyFilter;
  }, -20);

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      autoRotate={false}
      autoRotateSpeed={0.24}
      rotateSpeed={0.7}
      zoomSpeed={0.9}
      panSpeed={0.9}
    />
  );
}
