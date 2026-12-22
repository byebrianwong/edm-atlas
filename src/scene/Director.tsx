import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { getLevel, getPhase } from "../audio/player";
import { CORE_IDS, GENRE_IDS, INDEX, NEIGHBORS } from "../data/graph";
import { GENRE_BY_ID } from "../data/genres";
import { LINKS } from "../data/links";
import { hashId } from "../lib/random";
import { insets, PHONE_MAX } from "../state/insets";
import { useAtlas, type Look } from "../state/store";
import { LABEL_GAP, focusLayout, type FocusSizes, type Placed } from "./focusLayout";
import { YEAR_TICKS, isTall, layoutFor, yearMark } from "./layouts";
import { placeLabels, spotOffset, type LabelBox, type Rect } from "./labelLayout";
import { card, forgetWidths, labelEls, labelSize, textWidth, yearEls } from "./labelRefs";
import { BEATS, L, LINK_ENDS, N, links, nodes, screen, stage } from "./stage";

const FONT = '"Space Grotesk", system-ui, sans-serif';
const MONO = '"JetBrains Mono", ui-monospace, monospace';

/** Circle and label sizes (px) when `open` is open, by look and screen size. */
function focusSizes(open: string, look: Look, phone: boolean, short: boolean): FocusSizes {
  const disc = look === "sequencer";
  const name = phone ? `600 11.5px ${FONT}` : `600 13.5px ${FONT}`;
  const circles = phone
    ? disc
      ? { self: 28, linked: 13, family: 10 }
      : { self: 19, linked: 8, family: 5.5 }
    : disc
      ? { self: short ? 60 : 78, linked: short ? 28 : 35, family: short ? 20 : 25 }
      : { self: short ? 34 : 42, linked: short ? 15 : 18, family: short ? 8 : 10 };
  return {
    ...circles,
    labelW: (id) => {
      if (id === open) return textWidth(GENRE_BY_ID[id].name, `600 ${phone ? 15.5 : 22}px ${FONT}`) + 4;
      const text = textWidth(GENRE_BY_ID[id].name, name);
      return phone ? text + 2 : Math.max(text, textWidth("Influenced by", `500 10px ${MONO}`)) + 4;
    },
    labelH: phone ? { self: 20, linked: 14, family: 13 } : { self: 28, linked: 32, family: 17 },
  };
}

const LINK_STYLE = { branch: 0, fed: 1, kin: 2 } as const;
const WOBBLE = GENRE_IDS.map((id) => ((hashId(id) % 1000) / 1000) * Math.PI * 2);

const a3 = new THREE.Vector3();
const b3 = new THREE.Vector3();
const c3 = new THREE.Vector3();
const right = new THREE.Vector3();
const up = new THREE.Vector3();
const fwd = new THREE.Vector3();

/**
 * Runs the map. Each frame it decides where every genre and line should be and how
 * bright, eases them there, and moves the name labels to match.
 */
export default function Director() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const gl = useThree((s) => s.gl);
  const size = useThree((s) => s.size);

  const live = useMemo(
    () => ({
      pos: new Float32Array(N * 3),
      r: new Float32Array(N),
      op: new Float32Array(N),
      strong: new Float32Array(N),
      linkOp: new Float32Array(L),
      linkHot: new Float32Array(L),
      labelX: new Float32Array(N),
      labelY: new Float32Array(N),
      labelOp: new Float32Array(N),
      spot: new Int8Array(N),
      placed: new Map<string, Placed>(),
      placedKey: "",
      age: 0,
    }),
    [],
  );
  const cardOp = useRef(0);

  useEffect(() => {
    let alive = true;
    void document.fonts?.ready.then(() => {
      if (!alive) return;
      forgetWidths();
      live.placedKey = "";
    });
    return () => {
      alive = false;
      stage.ready = false;
      stage.focusPose = null;
    };
  }, [live]);

  // ---- pointing and clicking ----
  // Instead of testing 3D shapes, find the genre drawn closest to the pointer. It
  // works the same in every look, and lets a thumb be less precise than a mouse.
  useEffect(() => {
    const el = gl.domElement;
    const nearest = (e: PointerEvent | MouseEvent, reach: number): string | null => {
      const box = el.getBoundingClientRect();
      const x = e.clientX - box.left;
      const y = e.clientY - box.top;
      let best: string | null = null;
      let bestD = Infinity;
      for (let i = 0; i < N; i++) {
        if (!screen[i * 4 + 3] || live.op[i] < 0.3) continue;
        const d = Math.hypot(screen[i * 4] - x, screen[i * 4 + 1] - y);
        if (d < Math.max(screen[i * 4 + 2] * 1.1, reach) && d < bestD) {
          bestD = d;
          best = GENRE_IDS[i];
        }
      }
      return best;
    };
    let down: { x: number; y: number } | null = null;
    const onDown = (e: PointerEvent) => {
      down = { x: e.clientX, y: e.clientY };
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch" || e.buttons) return;
      const id = nearest(e, 15);
      const s = useAtlas.getState();
      if (id !== s.hoveredId) s.hover(id);
      el.style.cursor = id ? "pointer" : stage.focusPose ? "default" : "grab";
    };
    const onLeave = () => useAtlas.getState().hover(null);
    const onUp = (e: PointerEvent) => {
      const start = down;
      down = null;
      if (!start || Math.hypot(e.clientX - start.x, e.clientY - start.y) > 7) return;
      const s = useAtlas.getState();
      const id = nearest(e, e.pointerType === "touch" ? 30 : 15);
      if (id) s.select(id);
      else if (s.selectedId) s.select(null);
      else if (s.familyFilter) s.setFamilyFilter(null);
    };
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("pointerup", onUp);
    return () => {
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("pointerup", onUp);
    };
  }, [gl, live]);

  useFrame((state, dtRaw) => {
    const s = useAtlas.getState();
    if (s.view === "list") return;
    const look = s.view;
    const dt = Math.min(dtRaw, 0.05);
    const still = s.reducedMotion;
    const t = state.clock.elapsedTime;
    const { width: W, height: H } = size;
    const tall = isTall(W / H);
    const phone = W <= PHONE_MAX;
    const layout = layoutFor(look, tall);
    const sel = s.selectedId;
    const pose = stage.focusPose;
    const k = (speed: number) => (still ? 1 : 1 - Math.exp(-dt * speed));
    live.age += dt;
    stage.time = still ? 0 : t;

    // ---- how much of each look is showing ----
    const mixK = k(3.4);
    stage.galaxy += ((look === "galaxy" ? 1 : 0) - stage.galaxy) * mixK;
    stage.sequencer += ((look === "sequencer" ? 1 : 0) - stage.sequencer) * mixK;
    stage.timeline += ((look === "timeline" ? 1 : 0) - stage.timeline) * mixK;
    stage.focus += ((sel ? 1 : 0) - stage.focus) * k(4);

    // ---- open genre: work out the layout on screen ----
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    let unitsPerPx = 1;
    if (sel && pose) {
      unitsPerPx = (2 * tan * pose.dist) / H;
      const key = [sel, look, W, H, insets.right, insets.bottom].join();
      if (key !== live.placedKey) {
        const area = phone
          ? { x: 8, y: 66, w: W - 16, h: H - insets.bottom - 66 - 8 }
          : { x: 30, y: 84, w: W - insets.right - 30 - 26, h: H - insets.bottom - 84 - 66 };
        const placed = focusLayout(sel, area, focusSizes(sel, look, phone, H < 780 || W < 1240));
        live.placed = new Map(placed.map((p) => [p.id, p]));
        live.placedKey = key;
      }
      right.set(1, 0, 0).applyQuaternion(pose.quat);
      up.set(0, 1, 0).applyQuaternion(pose.quat);
      fwd.set(0, 0, -1).applyQuaternion(pose.quat);
    } else {
      live.placedKey = "";
      camera.getWorldDirection(fwd);
      right.set(1, 0, 0).applyQuaternion(camera.quaternion);
      up.set(0, 1, 0).applyQuaternion(camera.quaternion);
    }

    const hov = s.hoveredId;
    const hovNear = hov ? NEIGHBORS[hov] : null;
    const phase = getPhase();
    const level = getLevel();

    // ---- genres ----
    const snap = !stage.ready;
    for (let i = 0; i < N; i++) {
      const id = GENRE_IDS[i];
      const g = GENRE_BY_ID[id];
      const spot = layout[id];
      const wob = WOBBLE[i];
      let x = spot.pos[0];
      let y = spot.pos[1];
      let z = spot.pos[2];
      let r = spot.r;
      let op = 1;
      const place = sel && pose ? live.placed.get(id) : undefined;

      if (!still && look !== "sequencer") y += Math.sin(t * 0.5 + wob) * 0.55;

      if (sel && pose) {
        if (place) {
          const px = (place.x - W / 2) * unitsPerPx;
          const py = (H / 2 - place.y) * unitsPerPx;
          x = pose.center.x + right.x * px + up.x * py;
          y = pose.center.y + right.y * px + up.y * py;
          z = pose.center.z + right.z * px + up.z * py;
          r = place.r * unitsPerPx;
          op = place.role === "family" ? 0.92 : 1;
          if (hov && hov !== id && id !== sel) op *= 0.5;
        } else {
          // Everything else falls back into the distance.
          x += fwd.x * 90;
          y += fwd.y * 90;
          z += fwd.z * 90;
          op = look === "sequencer" ? 0.012 : 0.022;
        }
      } else if (hov) {
        op = id === hov || hovNear!.has(id) ? 1 : 0.22;
        if (id === hov) r *= 1.12;
      } else if (s.familyFilter) {
        op = g.family === s.familyFilter ? 1 : 0.035;
      }
      if (live.age < 2) op *= Math.min(1, Math.max(0, live.age * 1.6 - (wob / 6.3) * 1.4));

      const at = i * 3;
      if (snap) {
        live.pos.set([x * 1.15, y * 1.15, z * 1.15], at);
        live.r[i] = r;
      }
      const e = k(4.1 + (wob / 6.3) * 2.2); // slightly different speeds look less mechanical
      live.pos[at] += (x - live.pos[at]) * e;
      live.pos[at + 1] += (y - live.pos[at + 1]) * e;
      live.pos[at + 2] += (z - live.pos[at + 2]) * e;
      live.r[i] += (r - live.r[i]) * e;
      live.op[i] += (op - live.op[i]) * k(7);
      live.strong[i] += ((id === sel ? 1 : id === hov ? 0.45 : 0) - live.strong[i]) * k(6);

      // ---- beat ----
      const beat = BEATS[i];
      const steps = beat.bars * 16;
      const playing = s.playing === id && phase !== null;
      let step = playing ? phase * steps : ((t * beat.bpm) / 15 + wob * 9) % steps;
      let flash = Math.exp(-(beat.sinceKick[Math.floor(step) % steps] + (step % 1)) * 0.62);
      if (playing) flash = Math.min(1, flash * (0.55 + level) + level * 0.25);
      else flash *= sel ? 0.5 : 0.75;
      if (still && !playing) {
        step = 0;
        flash = 0;
      }

      // ---- where it lands on screen ----
      a3.set(live.pos[at], live.pos[at + 1], live.pos[at + 2]);
      const depth = b3.copy(a3).sub(camera.position).dot(camera.getWorldDirection(c3));
      const pxPerUnit = H / (2 * tan * Math.max(depth, 0.1));
      // Never let a genre shrink to a speck on small screens.
      const rNow = Math.max(live.r[i], (look === "sequencer" ? 5 : phone ? 3.2 : 3) / pxPerUnit);
      a3.project(camera);
      screen[i * 4] = ((a3.x + 1) / 2) * W;
      screen[i * 4 + 1] = ((1 - a3.y) / 2) * H;
      screen[i * 4 + 2] = rNow * pxPerUnit;
      screen[i * 4 + 3] = depth > 1 ? 1 : 0;

      const a = i * 4;
      const b = (N + i) * 4;
      nodes.data[a] = live.pos[at];
      nodes.data[a + 1] = live.pos[at + 1];
      nodes.data[a + 2] = live.pos[at + 2];
      nodes.data[a + 3] = rNow;
      nodes.data[b] = live.op[i];
      nodes.data[b + 1] = flash;
      nodes.data[b + 2] = step;
      nodes.data[b + 3] = live.strong[i];
    }
    nodes.tex.needsUpdate = true;

    // ---- lines ----
    for (let li = 0; li < L; li++) {
      const link = LINKS[li];
      const [i, j] = LINK_ENDS[li];
      const touches = (id: string | null) => id !== null && (link.from === id || link.to === id);
      const sameFamily = GENRE_BY_ID[link.from].family === GENRE_BY_ID[link.to].family;
      let op: number;
      let hot = 0;
      if (sel) {
        hot = touches(sel) ? 1 : 0;
        op = hot ? (hov && hov !== sel && !touches(hov) ? 0.3 : 1) : 0;
      } else if (hov) {
        hot = touches(hov) ? 1 : 0;
        op = hot ? 0.95 : 0.03;
      } else if (s.familyFilter) {
        const inFam = (id: string) => GENRE_BY_ID[id].family === s.familyFilter;
        const both = inFam(link.from) && inFam(link.to);
        op = both ? 0.6 : inFam(link.from) || inFam(link.to) ? 0.16 : 0.02;
      } else op = sameFamily ? 0.3 : look === "galaxy" ? 0.14 : 0.13;
      if (live.age < 3) op *= Math.min(1, Math.max(0, live.age - 1.2));
      live.linkOp[li] += (op - live.linkOp[li]) * k(6);
      live.linkHot[li] += (hot - live.linkHot[li]) * k(6);

      a3.fromArray(live.pos, i * 3);
      b3.fromArray(live.pos, j * 3);
      const len = a3.distanceTo(b3);
      const bend = (hashId(link.from + link.to) % 2 ? 1 : -1) * 0.1;
      c3.copy(b3).sub(a3).cross(fwd).normalize().multiplyScalar(len * bend);
      const f = stage.focus;
      const free = 1 - f;
      c3.multiplyScalar(f + free * (stage.sequencer * 1.1 + stage.galaxy * 0.5));
      a3.add(b3).multiplyScalar(0.5);
      // Galaxy: bow away from the middle. Timeline: arc upwards, like a jump in time.
      const out = Math.max(a3.length(), 1);
      c3.addScaledVector(a3, (free * stage.galaxy * len * 0.13) / out);
      if (tall) c3.z += free * stage.timeline * len * 0.2;
      else c3.y += free * stage.timeline * len * 0.24;
      a3.add(c3);

      const o = li * 4;
      const h = live.linkHot[li];
      links.data[o] = a3.x;
      links.data[o + 1] = a3.y;
      links.data[o + 2] = a3.z;
      links.data[o + 3] = live.linkOp[li];
      const p = (L + li) * 4;
      links.data[p] = 1.1 + h * (link.kind === "branch" ? 1.5 : 0.8);
      links.data[p + 1] = link.kind === "kin" ? 0 : 0.35 + h * 0.65;
      links.data[p + 2] = h > 0.4 ? LINK_STYLE[link.kind] : 0;
    }
    links.tex.needsUpdate = true;

    moveLabels(s.labelMode === "all", dt);
    stage.ready = true;

    // ---- names ----
    function moveLabels(all: boolean, step: number) {
      const ek = still ? 1 : 1 - Math.exp(-step * 9);
      const boxes: (LabelBox & { rank: number; i: number })[] = [];
      const shown = new Float32Array(N);
      for (let i = 0; i < N; i++) {
        const id = GENRE_IDS[i];
        const g = GENRE_BY_ID[id];
        const wh = labelSize.get(id);
        if (!wh || !screen[i * 4 + 3]) continue;
        const core = CORE_IDS.has(id);
        let want: number;
        if (sel) {
          want = live.placed.has(id) ? (hov && hov !== id && id !== sel ? 0.55 : 1) : 0;
        } else if (hov) {
          // Name the genre you point at and everything it links to. Its own name must
          // stay: if it vanished under the pointer, the hover would end and flicker.
          want = id === hov || hovNear!.has(id) ? 1 : all || core ? 0.2 : 0;
        } else if (s.familyFilter) {
          want = g.family === s.familyFilter ? 1 : all || core ? 0.22 : 0;
        } else want = all || core ? 1 : 0;
        if (!want) continue;
        shown[i] = want;
        if (sel) continue;
        boxes.push({
          id,
          i,
          x: screen[i * 4],
          y: screen[i * 4 + 1],
          r: screen[i * 4 + 2] * (look === "sequencer" ? 1 : 1.18), // the glow or the tip
          w: wh[0],
          h: wh[1],
          prev: live.spot[i],
          rank: (id === hov ? -9999 : want < 0.5 ? 1000 : 0) + (core ? 0 : 100) - screen[i * 4 + 2],
        });
      }
      boxes.sort((p, n) => p.rank - n.rank);

      // ---- year marks on the timeline floor ----
      const years: Rect[] = [];
      const yearOp = stage.timeline * (1 - stage.focus);
      for (const year of YEAR_TICKS) {
        const el = yearEls.get(year);
        if (!el) continue;
        // Slide the mark along its line until it is inside the window.
        const near = yearMark(year, tall);
        let lo = tall ? 0 : -70;
        let hi = tall ? 0 : near[2];
        for (let n = 0; n < 9; n++) {
          const z = n === 0 ? hi : (lo + hi) / 2;
          a3.set(near[0], near[1], tall ? near[2] : z).project(camera);
          const inside = Math.abs(a3.x) < 1 - 64 / W && a3.y > -1 + 170 / H;
          if (tall || (n === 0 && inside)) break;
          if (inside) lo = z;
          else hi = z;
        }
        const px = ((a3.x + 1) / 2) * W;
        const py = ((1 - a3.y) / 2) * H;
        if (look === "timeline") years.push({ l: px - 18, r: px + 18, t: py - 8, b: py + 8 });
        // Dim a mark while a genre is passing over it.
        let clear = 1;
        for (let i = 0; i < N; i++) {
          if (Math.hypot(screen[i * 4] - px, screen[i * 4 + 1] - py) < 30) clear = 0.12;
        }
        el.style.opacity = (yearOp * 0.85 * clear).toFixed(3);
        el.style.visibility = yearOp < 0.02 ? "hidden" : "visible";
        el.style.transform = `translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0) translate(-50%,-50%)`;
      }

      // The sequencer's grid leaves room under every disc, so names always go there.
      const spots =
        look === "sequencer"
          ? new Map(boxes.map((b) => [b.id, 0]))
          : placeLabels(boxes, { l: 2, r: W - 2, t: 60, b: H - (phone ? 104 : 62) }, years);
      const offsets = new Map<number, [number, number]>();
      for (const b of boxes) {
        const spot = spots.get(b.id);
        if (spot === null || spot === undefined) shown[b.i] *= 0.25;
        else live.spot[b.i] = spot;
        offsets.set(b.i, spotOffset(live.spot[b.i], b));
      }

      for (let i = 0; i < N; i++) {
        const id = GENRE_IDS[i];
        const el = labelEls.get(id);
        const wh = labelSize.get(id);
        if (!el || !wh) continue;
        const isPlaced = sel && live.placed.has(id);
        const off = offsets.get(i) ??
          (isPlaced
            ? [0, screen[i * 4 + 2] * (look === "timeline" ? 1.14 : 1) + LABEL_GAP + wh[1] / 2]
            : null);
        if (off) {
          const fresh = live.labelOp[i] < 0.02;
          live.labelX[i] += (off[0] - live.labelX[i]) * (fresh ? 1 : ek);
          live.labelY[i] += (off[1] - live.labelY[i]) * (fresh ? 1 : ek);
        }
        const seen = shown[i] * Math.min(1, live.op[i] * 1.2);
        live.labelOp[i] += (seen - live.labelOp[i]) * ek;
        const o = live.labelOp[i];
        el.style.visibility = o < 0.02 ? "hidden" : "visible";
        if (o < 0.02) continue;
        el.style.opacity = o.toFixed(3);
        const x = screen[i * 4] + live.labelX[i] - wh[0] / 2;
        const y = screen[i * 4 + 1] + live.labelY[i] - wh[1] / 2;
        el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
        el.style.pointerEvents = shown[i] > 0.4 ? "auto" : "none";
      }

      // ---- the card for the genre under the pointer ----
      const showCard = hov && hov !== sel ? 1 : 0;
      cardOp.current += (showCard - cardOp.current) * ek;
      if (card.el) {
        card.el.style.opacity = cardOp.current.toFixed(3);
        if (hov) {
          const i = INDEX[hov];
          const w = card.el.offsetWidth;
          const h = card.el.offsetHeight;
          const x = screen[i * 4];
          const y = screen[i * 4 + 1];
          const r = screen[i * 4 + 2];
          // Sit on the side of the genre that its name is not on.
          const nameH = labelSize.get(hov)?.[1] ?? 0;
          const nameAbove = live.labelY[i] < -4;
          const roomAbove = y - r - 14 - h > 64;
          const above = roomAbove && !nameAbove;
          const below = r + 14 + (nameAbove ? 0 : nameH + 4);
          const left = Math.min(W - w - 12, Math.max(12, x - w / 2));
          const top = above ? y - r - 14 - h : y + below;
          card.el.style.transform = `translate3d(${left.toFixed(1)}px,${top.toFixed(1)}px,0)`;
        }
      }
    }
  }, -10);

  return null;
}
