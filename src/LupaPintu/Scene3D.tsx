// Scene 3D "kenapa lupa mau ngapain pas masuk kamar?" — si biru (ponytail hitam, jaket mustard) BERJALAN dari
// ruang tamu (belakang, terlihat lewat kusen pintu) menembus pintu ke kamar (depan). Hook: jalan → lewat pintu →
// berhenti, menoleh bingung, garuk kepala + dorong kamera. p1: menunjuk panel. p2: ketuk-ketuk kepala. p3: balik
// badan, jalan ke belakang lewat pintu, berbalik → 💡. Tips: bicara, jalan lagi lewat pintu, jempol. Komen:
// menunjuk & melambai. Posisi/arah jalan dihitung deterministik dari detik (posAt).

import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import React, { useLayoutEffect } from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import type { FaceState } from "../brand/cartoonBody";
import { ReachSpec } from "../brand/reachIK";
import { BoneOverride, Character3D } from "../brand/Character3D";
import { HandleDecal } from "../brand/HandleDecal";
import type { Wardrobe } from "../brand/wardrobe";
import { EASE } from "../lib/motion";
import { BEATS, PUNCHES, ZoomTarget, ZOOMS } from "./beats";
import { END, sceneById, SceneId, SCENES } from "./script";

const CHAR_SCALE = 1.75;
/** variasi gaya per video (lihat out/Nov-Week-4-2026/karakter.txt) */
const WARDROBE: Wardrobe = { hair: "ponytail", outfit: "jacket", accessories: [] };
const COLORS = { shirt: "#e0a526", hair: "#1e1a18", pants: "#2b3a55" };

type V3 = [number, number, number];
/** dinding pemisah (kusen pintu) di z ini */
export const DOOR_Z = -0.8;
const FRONT_Z = 0.5;
const BACK_Z = -1.9;
const START_Z = -2.3;
/** tinggi wajah saat berdiri */
const FACE_Y = 3.0;

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
type Ease = (x: number) => number;
const pr = (t: number, start: number, dur: number, ease: Ease = EASE.out) =>
  interpolate(t, [start, start + Math.max(0.001, dur)], [0, 1], { ...CLAMP, easing: ease });
const hold = (t: number, a: number, b: number, inDur = 0.2, outDur = 0.25) =>
  Math.min(pr(t, a, inDur), 1 - pr(t, b, outDur, EASE.in));
const S = (id: SceneId) => sceneById(id).start;
/** satu denyut (0 → 1 → 0) */
const punch = (t: number, at: number, dur = 0.25) => {
  const u = pr(t, at, dur, (v) => v);
  return u <= 0 || u >= 1 ? 0 : Math.sin(u * Math.PI);
};


/** satu ketukan potong: tangan naik lalu turun ke talenan */

/** posisi & arah si biru per detik (jalan → diam → balik badan → jalan → …) */
export const posAt = (t: number) => {
  let z = START_Z + (FRONT_Z - START_Z) * pr(t, BEATS.walk1, BEATS.stop1 - BEATS.walk1, (v) => v);
  if (t >= BEATS.walk2) z = FRONT_Z + (BACK_Z - FRONT_Z) * pr(t, BEATS.walk2, BEATS.stop2 - BEATS.walk2, (v) => v);
  if (t >= BEATS.walk3) z = BACK_Z + (FRONT_Z - BACK_Z) * pr(t, BEATS.walk3, BEATS.stop3 - BEATS.walk3, (v) => v);
  // balik badan (membelakangi kamera) saat jalan ke belakang, lalu berbalik lagi
  const rot = Math.PI * (pr(t, BEATS.turn, 0.22, EASE.inOut) - pr(t, BEATS.stop2, 0.3, EASE.inOut));
  return { x: 0, z, rot };
};
const walking = (t: number) =>
  (t >= BEATS.walk1 && t < BEATS.stop1) || (t >= BEATS.walk2 && t < BEATS.stop2) || (t >= BEATS.walk3 && t < BEATS.stop3);

/** garuk kepala (hook) & ketuk kepala (p2): tangan kanan ke kepala */
const headHandAt = (t: number) => Math.max(hold(t, BEATS.scratch - 0.1, END("hook") - 0.1, 0.2, 0.2), hold(t, BEATS.tap - 0.15, END("p2") - 0.1, 0.2, 0.2));
const scratchSwing = (t: number) => {
  const u = (t - BEATS.scratch) / 0.9;
  if (u > 0 && u < 1) return Math.sin(u * Math.PI * 6) * 0.12;
  return [0, 0.25].reduce((m, d) => m + punch(t, BEATS.tap + d, 0.15), 0) * 0.18;
};
/** menoleh bingung kiri-kanan sekali */
const confusedAt = (t: number) => -0.35 * pr(t, BEATS.huh, 0.2) + 0.7 * pr(t, BEATS.huh + 0.3, 0.25, EASE.inOut) - 0.35 * pr(t, BEATS.scratch + 0.2, 0.2);
const pointAt = (t: number) => Math.max(hold(t, BEATS.cut - 0.15, BEATS.ep2 + 0.3, 0.2, 0.25), hold(t, BEATS.teamA - 0.25, BEATS.teamB - 0.1, 0.2, 0.2));
const bulbAt = (t: number) => hold(t, BEATS.bulb, END("p3") - 0.1, 0.15, 0.2);
const sayAt = (t: number) => [0, 0.18, 0.36, 0.54].reduce((m, d) => m + punch(t, BEATS.say + d, 0.14), 0);
const thumbAt = (t: number) => hold(t, BEATS.stop3, END("tips") - 0.1, 0.25, 0.2);

/* ------------------------------- kamera ------------------------------- */

type Pose = { x: number; y: number; z: number; lx: number; ly: number; lz: number; fov: number };
const FOV = 66.6;
const P = (x: number, y: number, z: number, ly: number, lx = 0, lz = 0.3): Pose => ({ x, y, z, lx, ly, lz, fov: FOV });
const POSES: Record<SceneId, Pose> = {
  hook: P(0, 3.25, 6.9, 2.45, 0),
  // si biru di kanan layar, panel di kiri; kusen pintu tetap terlihat di belakang
  p1: P(-0.95, 3.15, 6.6, 2.55, -0.95),
  p2: P(-0.95, 3.15, 6.6, 2.55, -0.95),
  p3: P(-0.7, 3.2, 7.2, 2.45, -0.7),
  tips: P(-0.7, 3.2, 7.2, 2.45, -0.7),
  komen: P(0, 3.2, 7.0, 2.5, 0),
};

/** dorong ke wajah si biru yang bingung (sudah berhenti di depan) */
const macroPose = (_target: ZoomTarget, t: number): Pose => {
  const d = 3.3 + 0.8 * (1 - pr(t, ZOOMS[0][0], 0.22, EASE.out));
  const fz = FRONT_Z + 0.38;
  return { x: 0, y: FACE_Y - 0.05, z: fz + d, lx: 0, ly: FACE_Y - 0.55, lz: fz, fov: FOV };
};

export const macroAt = (t: number) =>
  ZOOMS.reduce((m, [a, b]) => Math.max(m, Math.min(pr(t, a, 0.3, EASE.inOut), 1 - pr(t, b, 0.45, EASE.inOut))), 0);
const zoomTarget = (t: number) =>
  ZOOMS.reduce((best, cur) => (Math.abs(t - (cur[0] + cur[1]) / 2) < Math.abs(t - (best[0] + best[1]) / 2) ? cur : best))[2];

const SHAKES = [{ at: BEATS.door1 + 0.08, amp: 0.015 }, { at: BEATS.bulb, amp: 0.012 }];
const PATTERN = [1, -0.8, 0.6, -0.4, 0.2];
const shakeAt = (t: number) =>
  SHAKES.reduce((acc, s) => {
    const dt = t - s.at;
    if (dt < 0 || dt >= 0.3) return acc;
    return acc + s.amp * (1 - dt / 0.3) * PATTERN[Math.floor(dt / 0.06)];
  }, 0);

const lerpPose = (a: Pose, b: Pose, k: number): Pose => ({
  x: a.x + (b.x - a.x) * k,
  y: a.y + (b.y - a.y) * k,
  z: a.z + (b.z - a.z) * k,
  lx: a.lx + (b.lx - a.lx) * k,
  ly: a.ly + (b.ly - a.ly) * k,
  lz: a.lz + (b.lz - a.lz) * k,
  fov: a.fov + (b.fov - a.fov) * k,
});

/** pose close-up wajah untuk frame pembuka hook */
const hookClose = (f: V3): Pose => ({ x: f[0], y: f[1] - 0.05, z: f[2] + 2.7, lx: f[0], ly: f[1] - 0.5, lz: f[2], fov: FOV });

export const cameraAt = (t: number): Pose => {
  let pose = POSES[SCENES[0].id];
  for (const s of SCENES.slice(1)) pose = lerpPose(pose, POSES[s.id], pr(t, s.start, 0.35, EASE.inOut));
  pose = lerpPose(pose, macroPose(zoomTarget(t), t), macroAt(t));
  // hook: mulai close-up wajah (penghenti scroll di frame 0), lalu tarik keluar 0.5–0.9 dtk
  pose = lerpPose(pose, hookClose((() => { const p = posAt(t); return [p.x, FACE_Y, p.z + 0.38] as V3; })()), 1 - pr(t, 0.5, 0.4, EASE.inOut));
  const sh = shakeAt(t) * (0.25 + 0.75 * (1 - macroAt(t)));
  // whip: tiap scene baru kamera menyentak dari samping lalu mendarat
  const whip = SCENES.slice(1).reduce((m, s, i) => m + (t >= s.start ? (i % 2 ? -1 : 1) * 0.35 * (1 - pr(t, s.start, 0.35, EASE.out)) : 0), 0);
  // dorongan kecil di kata kunci
  const push = PUNCHES.reduce((m, a) => m + punch(t, a, 0.4), 0) * 0.35;
  return { ...pose, x: pose.x + sh + whip, lx: pose.lx + whip * 0.6, y: pose.y - sh * 0.6, z: pose.z - push };
};

const FULL_H = 2520;
const applyLens = (cam: THREE.PerspectiveCamera, fov: number) => {
  cam.fov = fov;
  cam.near = 0.05;
  cam.far = 60;
  cam.setViewOffset(1080, FULL_H, 0, 0, 1080, 1920);
  cam.updateProjectionMatrix();
};

const Camera: React.FC<{ pose: Pose }> = ({ pose }) => {
  const camera = useThree((st) => st.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    applyLens(camera, pose.fov);
    camera.position.set(pose.x, pose.y, pose.z);
    camera.lookAt(pose.lx, pose.ly, pose.lz);
  }, [camera, pose.x, pose.y, pose.z, pose.lx, pose.ly, pose.lz, pose.fov]);
  return null;
};



/* --------------------------- si biru --------------------------- */

const BLINKS = [0.3, 5.0, 9.4, 13.0, 17.0, 21.6];

/** frame pembuka: ekspresi sudah ekstrem sejak frame 0 (penghenti scroll), lalu kembali ke ekspresi naskah 0.4–0.65 dtk */
const HOOK_FACE: FaceState = { surprise: 0.7, open: 0.5, sad: 0.4 };
const hookFace = (f: FaceState, t: number): FaceState => {
  const k = 1 - pr(t, 0.4, 0.25);
  if (k <= 0) return f;
  const out: FaceState = { ...f };
  for (const [key, v] of Object.entries(HOOK_FACE) as [keyof FaceState, number][]) {
    out[key] = key === "eyeOpen" ? (f.eyeOpen ?? 1) + (v - (f.eyeOpen ?? 1)) * k : Math.max(f[key] ?? 0, v * k);
  }
  return out;
};

const faceAt = (t: number): FaceState => {
  const blink = BLINKS.some((b) => Math.abs(t - b) < 0.05) ? 0.1 : 1;
  const huh = hold(t, BEATS.huh, END("hook") - 0.1, 0.15, 0.2);
  const tap = hold(t, BEATS.tap - 0.15, END("p2") - 0.1, 0.2, 0.2);
  const bulb = bulbAt(t);
  const curious = hold(t, S("p1"), S("tips"), 0.3, 0.2);
  const say = Math.min(1, sayAt(t));
  const happy = hold(t, BEATS.door3, END("tips"), 0.2, 0.2);
  const focus = hold(t, 0, BEATS.door1, 0.01, 0.1);
  return {
    eyeOpen: bulb > 0.3 ? 1 : blink,
    surprise: Math.max(huh * 0.6, bulb, curious * 0.2),
    frown: Math.max(huh * 0.5, tap * 0.5, focus * 0.3),
    open: Math.max(say * 0.7, bulb * 0.4),
    sweat: huh * 0.4,
    smile: Math.max(happy * 0.9, bulb * 0.8, focus * 0.4, curious * 0.3 * (1 - tap)),
    blush: 0.3,
  };
};

const SiBiru: React.FC<{ t: number }> = ({ t }) => {
  const pos = posAt(t);
  const head = headHandAt(t);
  const point = pointAt(t);
  const thumb = thumbAt(t);
  const bulb = bulbAt(t);
  const wave = hold(t, BEATS.teamB, END("komen") - 0.1, 0.3, 0.3);
  const land = SCENES.slice(1).reduce((m, sc) => m + punch(t, sc.start + 0.05, 0.3), 0) + punch(t, BEATS.stop1, 0.3);
  const walkClips = [
    { clip: "Walk_Loop", at: BEATS.walk1 },
    { clip: "Idle_Loop", at: BEATS.stop1, fade: 0.25 },
    { clip: "Idle_Talking_Loop", at: S("p1"), fade: 0.3 },
    { clip: "Walk_Loop", at: BEATS.walk2 - 0.05, fade: 0.2 },
    { clip: "Idle_Loop", at: BEATS.stop2, fade: 0.25 },
    { clip: "Walk_Loop", at: BEATS.walk3 - 0.05, fade: 0.2 },
    { clip: "Idle_Loop", at: BEATS.stop3, fade: 0.25 },
    { clip: "Idle_Talking_Loop", at: S("komen"), fade: 0.3 },
  ];

  const bones: BoneOverride = {
    spine_01: [land * 0.05 - bulb * 0.05, 0, 0],
    Head: [head * 0.1 - bulb * 0.1, confusedAt(t) - point * 0.2, 0],
    // tunjuk (FK); garuk / ketuk kepala lewat IK `reach` di bawah
    upperarm_r: [point * 0.95, 0, -point * 0.55],
    lowerarm_r: [point * 0.15, 0, 0],
    upperarm_l: [thumb * 1.1, 0, wave * 1.75 + thumb * 0.2],
    lowerarm_l: [thumb * 0.5 - wave * 1.05, 0, 0],
  };

  // hook: garuk sisi kepala di atas telinga (naik-turun); p2: ketuk pelipis dua kali
  const sw = scratchSwing(t);
  const headReach: ReachSpec = {
    r:
      t < S("p1")
        ? { to: "earR", w: head, nudge: [0.04, 0.1 + sw * 0.4, 0.12], out: 0.06 }
        : { to: "forehead", w: head, nudge: [-0.2, -0.06, -sw * 0.4], out: 0.12 },
  };

  return (
    <Character3D
      look="cartoon"
      face={hookFace(faceAt(t), t)}
      wardrobe={WARDROBE}
      colors={COLORS}
      t={t}
      clips={walkClips}
      bones={walking(t) ? { spine_01: bones.spine_01 } : bones}
      reach={walking(t) ? undefined : headReach}
      position={[pos.x, 0, pos.z]}
      rotationY={pos.rot}
      scale={CHAR_SCALE}
    />
  );
};

/* ------------------------------- lorong: ruang tamu | pintu | kamar ------------------------------- */

const WALL_H = 8;
const DOOR_W = 1.5;
const DOOR_H = 3.7;

const House: React.FC = () => (
  <group>
    {/* lantai: kayu (ruang tamu) & karpet biru (kamar) */}
    <mesh position={[0, 0, -3]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[14, 4.4]} />
      <meshStandardMaterial color="#b98a5e" roughness={0.85} />
    </mesh>
    <mesh position={[0, 0, 2.5]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[14, 6.6]} />
      <meshStandardMaterial color="#8fa8c8" roughness={1} />
    </mesh>
    {/* ruang tamu (belakang): dinding kuning, sofa, meja + charger */}
    <mesh position={[0, 4, -5]}>
      <planeGeometry args={[14, 8]} />
      <meshStandardMaterial color="#f3d48a" roughness={0.95} />
    </mesh>
    <mesh position={[0, 0.5, -4.4]}>
      <boxGeometry args={[2.4, 0.9, 0.9]} />
      <meshStandardMaterial color="#c0563a" roughness={0.9} />
    </mesh>
    <mesh position={[0.9, 0.55, -3.2]}>
      <boxGeometry args={[0.8, 0.06, 0.5]} />
      <meshStandardMaterial color="#8a6545" />
    </mesh>
    <mesh position={[0.9, 0.6, -3.2]}>
      <boxGeometry args={[0.12, 0.05, 0.08]} />
      <meshStandardMaterial color="#ffffff" />
    </mesh>
    {/* dinding pemisah dengan lubang pintu (sisi kamar biru muda) */}
    {[-1, 1].map((side) => (
      <mesh key={side} position={[side * (DOOR_W / 2 + 3.5), WALL_H / 2, DOOR_Z]}>
        <boxGeometry args={[7, WALL_H, 0.2]} />
        <meshStandardMaterial color="#cfe3f5" roughness={0.95} />
      </mesh>
    ))}
    <mesh position={[0, (WALL_H + DOOR_H) / 2, DOOR_Z]}>
      <boxGeometry args={[DOOR_W, WALL_H - DOOR_H, 0.2]} />
      <meshStandardMaterial color="#cfe3f5" roughness={0.95} />
    </mesh>
    {/* kusen pintu putih + daun pintu terbuka */}
    {[-1, 1].map((side) => (
      <mesh key={`k${side}`} position={[side * (DOOR_W / 2 + 0.06), DOOR_H / 2, DOOR_Z + 0.02]}>
        <boxGeometry args={[0.12, DOOR_H, 0.28]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
    ))}
    <mesh position={[0, DOOR_H + 0.06, DOOR_Z + 0.02]}>
      <boxGeometry args={[DOOR_W + 0.24, 0.12, 0.28]} />
      <meshStandardMaterial color="#ffffff" />
    </mesh>
    <mesh position={[-DOOR_W / 2 - 0.05, DOOR_H / 2, DOOR_Z - 0.7]} rotation={[0, Math.PI / 2 - 0.15, 0]}>
      <boxGeometry args={[1.4, DOOR_H - 0.1, 0.08]} />
      <meshStandardMaterial color="#a0704a" />
    </mesh>
    {/* poster + stiker handle di dinding kamar */}
    <group position={[1.9, 3.3, DOOR_Z + 0.12]}>
      <mesh>
        <planeGeometry args={[0.9, 1.1]} />
        <meshStandardMaterial color="#ff7eb6" />
      </mesh>
      <HandleDecal position={[0, -0.8, 0]} width={0.7} />
    </group>
    {/* kamar (depan): kasur kanan, lemari kiri */}
    <group position={[2.3, 0, 0.4]}>
      <mesh position={[0, 0.35, 0]}>
        <boxGeometry args={[1.6, 0.5, 2.2]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0, 0.62, 0.1]}>
        <boxGeometry args={[1.62, 0.12, 1.9]} />
        <meshStandardMaterial color="#6ec6ff" />
      </mesh>
      <mesh position={[0, 0.72, -0.85]}>
        <boxGeometry args={[1.1, 0.2, 0.4]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
    </group>
    <mesh position={[-2.4, 1.6, -0.3]}>
      <boxGeometry args={[1.2, 3.2, 0.7]} />
      <meshStandardMaterial color="#c49a6c" />
    </mesh>
  </group>
);

/* -------------------------------- proyeksi -------------------------------- */

const projCam = new THREE.PerspectiveCamera(FOV, 1080 / FULL_H, 0.05, 60);
export const toScreen = (t: number, p: V3) => {
  const cam = cameraAt(t);
  applyLens(projCam, cam.fov);
  projCam.position.set(cam.x, cam.y, cam.z);
  projCam.lookAt(cam.lx, cam.ly, cam.lz);
  projCam.updateMatrixWorld(true);
  const v = new THREE.Vector3(...p).project(projCam);
  return { x: ((v.x + 1) / 2) * 1080, y: ((1 - v.y) / 2) * 1920 };
};

/** titik di atas kepala (untuk gelembung pikiran / lampu), mengikuti posisi jalan */
export const headScreen = (t: number) => {
  const p = posAt(t);
  return toScreen(t, [p.x, FACE_Y + 0.55, p.z + 0.2]);
};
export const faceScreen = (t: number) => {
  const p = posAt(t);
  return toScreen(t, [p.x, FACE_Y, p.z + 0.38]);
};
export const doorScreen = (t: number) => toScreen(t, [0, 2.6, DOOR_Z]);


/* -------------------------------- scene ------------------------------- */

export const Scene3D: React.FC<{ width: number; height: number }> = ({ width, height }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cam = cameraAt(t);
  return (
    <ThreeCanvas width={width} height={height} camera={{ fov: FOV, position: [0, 2.6, 7.8] }}>
      <Camera pose={cam} />
      <ambientLight intensity={0.75} color="#fff6ec" />
      <directionalLight position={[-3, 6, 5]} intensity={1.3} color="#ffffff" />
      <pointLight position={[0, 3.5, -3]} intensity={1.6} distance={6} color="#ffd98a" />
      <pointLight position={[0, 3.5, 2.5]} intensity={0.8} distance={7} color="#eef6ff" />
      <House />
      <SiBiru t={t} />
    </ThreeCanvas>
  );
};
