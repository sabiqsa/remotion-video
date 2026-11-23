// Scene 3D "kenapa jari keriput di air?" — si biru (rambut mangkuk, kaos pink) berendam di bak mandi
// berbusa: ubin biru muda, pancuran, bebek karet, sabun. Hook: tangan kanan diangkat dari air, melihat
// jari → kaget + dorong kamera. p1–p3: karakter di kanan, panel ujung jari di kiri; p3 memegang sabun.
// Tips: lega. Komen: melambai. Gerak diskret per ketukan.

import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import React, { useLayoutEffect } from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import type { FaceState } from "../brand/cartoonBody";
import { BoneOverride, Character3D } from "../brand/Character3D";
import { HandleDecal } from "../brand/HandleDecal";
import type { Wardrobe } from "../brand/wardrobe";
import { EASE } from "../lib/motion";
import { BEATS, ZoomTarget, ZOOMS } from "./beats";
import { END, sceneById, SceneId, SCENES } from "./script";

const CHAR_SCALE = 1.75;
/** variasi gaya per video: rambut mangkuk + kaos pink */
const WARDROBE: Wardrobe = { hair: "bowl", outfit: "tee", accessories: [] };
const COLORS = { shirt: "#ff7eb6" };

type V3 = [number, number, number];
const FACE: V3 = [0.12, 2.32, 0.42];
/** tangan kanan (layar kiri) saat diangkat di depan dada */
export const HAND: V3 = [-0.32, 2.05, 0.75];
const RIM_Y = 1.3;
const WATER_Y = 1.2;
const TUB_FRONT = 0.95;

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

/** tangan kanan terangkat (hook → p1), lalu memegang sabun di p3 */
export const raiseAt = (t: number) =>
  Math.max(hold(t, BEATS.raise, S("p1") + 0.6, 0.3, 0.35), hold(t, BEATS.slip - 0.2, END("p3") - 0.1, 0.3, 0.3));
export const shockAt = (t: number) => hold(t, BEATS.shock - 0.05, S("p1") + 0.3, 0.08, 0.35);
const reliefAt = (t: number) => pr(t, BEATS.normal, 0.4);

/* ------------------------------- kamera ------------------------------- */

type Pose = { x: number; y: number; z: number; lx: number; ly: number; lz: number; fov: number };
const FOV = 66.6;
const P = (x: number, y: number, z: number, ly: number, lx = 0, lz = 0.3): Pose => ({ x, y, z, lx, ly, lz, fov: FOV });
const POSES: Record<SceneId, Pose> = {
  hook: P(0.4, 2.45, 5.0, 2.0),
  // karakter di kanan layar, panel ujung jari di kiri
  p1: P(-0.9, 2.5, 5.4, 2.0, -0.9),
  p2: P(-0.9, 2.5, 5.4, 2.0, -0.9),
  p3: P(-0.9, 2.5, 5.4, 2.0, -0.9),
  tips: P(0.35, 2.5, 4.9, 2.05, 0.05),
  komen: P(0, 2.55, 5.6, 2.0),
};

/** dorong pelan ke wajah + tangan yang diangkat saat kaget melihat jari */
const macroPose = (_target: ZoomTarget, t: number): Pose => {
  // dorongan kecil saja: bak & busa tetap terlihat supaya konteks "di air" jelas
  const d = 3.0 + 0.6 * (1 - pr(t, BEATS.shock - 0.1, 0.35, EASE.out));
  const cx = (HAND[0] + FACE[0]) / 2;
  const cy = (HAND[1] + FACE[1]) / 2;
  return { x: cx + 0.05, y: cy + 0.1, z: FACE[2] + d, lx: cx, ly: cy - 0.45, lz: FACE[2], fov: FOV };
};

export const macroAt = (t: number) =>
  ZOOMS.reduce((m, [a, b]) => Math.max(m, Math.min(pr(t, a, 0.3, EASE.inOut), 1 - pr(t, b, 0.45, EASE.inOut))), 0);
const zoomTarget = (t: number) =>
  ZOOMS.reduce((best, cur) => (Math.abs(t - (cur[0] + cur[1]) / 2) < Math.abs(t - (best[0] + best[1]) / 2) ? cur : best))[2];

const SHAKES = [{ at: BEATS.shock, amp: 0.03 }];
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

export const cameraAt = (t: number): Pose => {
  let pose = POSES[SCENES[0].id];
  for (const s of SCENES.slice(1)) pose = lerpPose(pose, POSES[s.id], pr(t, s.start, 0.35, EASE.inOut));
  pose = lerpPose(pose, macroPose(zoomTarget(t), t), macroAt(t));
  const sh = shakeAt(t) * (0.25 + 0.75 * (1 - macroAt(t)));
  return { ...pose, x: pose.x + sh, y: pose.y - sh * 0.6 };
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

/* --------------------------- si biru (ekspresi) --------------------------- */

const BLINKS = [0.4, 4.9, 9.2, 13.6, 18.4, 23.0];

const faceAt = (t: number): FaceState => {
  const blink = BLINKS.some((b) => Math.abs(t - b) < 0.05) ? 0.1 : 1;
  const shock = shockAt(t);
  const relief = reliefAt(t);
  const curious = hold(t, S("p1"), S("tips"), 0.3, 0.2);
  const serious = hold(t, BEATS.dry - 0.1, END("tips") - 0.05, 0.2, 0.25);
  return {
    eyeOpen: shock > 0.2 ? 1 : blink,
    shock,
    surprise: Math.max(shock, curious * 0.25),
    sad: serious * 0.3,
    sweat: shock * 0.5,
    smile: Math.max(relief * 0.85 * (1 - serious), 0.45 * (1 - shock) * (1 - curious), curious * 0.3),
    blush: Math.max(0.25, relief * 0.35),
  };
};

const SiBiru: React.FC<{ t: number }> = ({ t }) => {
  const raise = raiseAt(t);
  const shock = shockAt(t);
  const recoil = punch(t, BEATS.shock, 0.35);
  const wave = hold(t, BEATS.teamB, END("komen") - 0.1, 0.3, 0.3);
  const relief = reliefAt(t);

  const bones: BoneOverride = {
    spine_01: [-recoil * 0.12 - shock * 0.03, 0, 0],
    Head: [-recoil * 0.08 + raise * 0.12 - relief * 0.03, raise * -0.15, 0],
    // tangan kanan diangkat di depan dada, telapak menghadap wajah
    upperarm_r: [raise * 1.25, 0, -raise * 0.15],
    lowerarm_r: [raise * 0.9, 0, 0],
    upperarm_l: [0, 0, wave * 1.75],
    lowerarm_l: [-wave * 1.05, 0, 0],
  };

  return (
    <Character3D
      look="cartoon"
      face={faceAt(t)}
      wardrobe={WARDROBE}
      colors={COLORS}
      t={t}
      clips={[
        { clip: "Sitting_Idle_Loop", at: 0 },
        { clip: "Sitting_Talking_Loop", at: S("komen"), fade: 0.3 },
      ]}
      bones={bones}
      position={[0, 0, 0]}
      scale={CHAR_SCALE}
    />
  );
};

/* ------------------------------- kamar mandi ------------------------------- */

const TILE = "#bfe3ef";
const GROUT = "#a4d0de";
const TUB = "#ffffff";

const Bathroom: React.FC = () => (
  <group>
    {/* dinding ubin + nat */}
    <mesh position={[0, 3, -1.0]}>
      <planeGeometry args={[14, 8]} />
      <meshStandardMaterial color={TILE} roughness={0.5} />
    </mesh>
    {Array.from({ length: 13 }).map((_, i) => (
      <mesh key={`v${i}`} position={[-3 + i * 0.5, 3, -0.99]}>
        <planeGeometry args={[0.025, 8]} />
        <meshStandardMaterial color={GROUT} />
      </mesh>
    ))}
    {Array.from({ length: 12 }).map((_, i) => (
      <mesh key={`h${i}`} position={[0, 0.5 + i * 0.5, -0.99]}>
        <planeGeometry args={[14, 0.025]} />
        <meshStandardMaterial color={GROUT} />
      </mesh>
    ))}
    {/* lantai */}
    <mesh position={[0, 0, 1.5]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[14, 6]} />
      <meshStandardMaterial color="#e8eef2" roughness={0.6} />
    </mesh>
    {/* pancuran */}
    <group position={[-1.35, 0, -0.9]}>
      <mesh position={[0, 3.0, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 1.6, 10]} />
        <meshStandardMaterial color="#c9ced6" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[0.18, 3.78, 0.12]} rotation={[0.6, 0, 0]}>
        <cylinderGeometry args={[0.16, 0.08, 0.1, 20]} />
        <meshStandardMaterial color="#c9ced6" metalness={0.6} roughness={0.3} />
      </mesh>
    </group>
    {/* rak handuk + handuk kuning */}
    <group position={[1.55, 2.7, -0.95]}>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.025, 0.025, 0.8, 10]} />
        <meshStandardMaterial color="#c9ced6" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[0, -0.32, 0.03]}>
        <boxGeometry args={[0.6, 0.65, 0.04]} />
        <meshStandardMaterial color="#ffd400" roughness={0.95} />
      </mesh>
    </group>
    {/* bak mandi: dinding tebal + bibir bundar */}
    {[
      { p: [0, RIM_Y / 2, -0.75] as V3, s: [2.6, RIM_Y, 0.14] as V3 },
      { p: [0, RIM_Y / 2, TUB_FRONT] as V3, s: [2.6, RIM_Y, 0.14] as V3 },
      { p: [-1.23, RIM_Y / 2, 0.1] as V3, s: [0.14, RIM_Y, 1.84] as V3 },
      { p: [1.23, RIM_Y / 2, 0.1] as V3, s: [0.14, RIM_Y, 1.84] as V3 },
    ].map((w, i) => (
      <mesh key={i} position={w.p}>
        <boxGeometry args={w.s} />
        <meshStandardMaterial color={TUB} roughness={0.35} />
      </mesh>
    ))}
    <mesh position={[0, RIM_Y, TUB_FRONT]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.08, 0.08, 2.6, 16]} />
      <meshStandardMaterial color={TUB} roughness={0.35} />
    </mesh>
    {/* air + busa */}
    <mesh position={[0, WATER_Y, 0.1]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[2.35, 1.7]} />
      <meshStandardMaterial color="#9fdcf5" roughness={0.15} />
    </mesh>
    {[
      [-0.8, 0.55, 0.22],
      [-0.55, 0.75, 0.18],
      [-0.95, 0.2, 0.2],
      [0.75, 0.6, 0.2],
      [0.95, 0.25, 0.24],
      [0.5, 0.8, 0.16],
      [-0.25, 0.85, 0.15],
      [0.2, 0.88, 0.14],
      [-1.0, -0.3, 0.2],
      [1.0, -0.3, 0.22],
    ].map(([x, z, r], i) => (
      <mesh key={i} position={[x, WATER_Y + r * 0.35, z]}>
        <sphereGeometry args={[r, 16, 12]} />
        <meshStandardMaterial color="#ffffff" roughness={0.6} />
      </mesh>
    ))}
    {/* bebek karet */}
    <group position={[0.62, WATER_Y + 0.08, 0.55]} rotation={[0, -0.6, 0]}>
      <mesh>
        <sphereGeometry args={[0.13, 18, 14]} />
        <meshStandardMaterial color="#ffd400" />
      </mesh>
      <mesh position={[0.08, 0.14, 0]}>
        <sphereGeometry args={[0.08, 16, 12]} />
        <meshStandardMaterial color="#ffd400" />
      </mesh>
      <mesh position={[0.16, 0.13, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[0.035, 0.07, 12]} />
        <meshStandardMaterial color="#ff8a3d" />
      </mesh>
    </group>
    {/* sabun di bibir bak */}
    <mesh position={[1.05, RIM_Y + 0.06, TUB_FRONT]}>
      <boxGeometry args={[0.22, 0.08, 0.13]} />
      <meshStandardMaterial color="#ff9ec4" roughness={0.4} />
    </mesh>
    {/* stiker handle di panel depan bak */}
    <HandleDecal position={[0, 0.62, TUB_FRONT + 0.075]} width={1.0} />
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
export const faceScreen = (t: number) => toScreen(t, FACE);
export const handScreen = (t: number) => toScreen(t, HAND);

/* -------------------------------- scene ------------------------------- */

export const Scene3D: React.FC<{ width: number; height: number }> = ({ width, height }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cam = cameraAt(t);
  return (
    <ThreeCanvas width={width} height={height} camera={{ fov: FOV, position: [0, 2.6, 7.8] }}>
      <Camera pose={cam} />
      <ambientLight intensity={0.75} color="#f4fbff" />
      <directionalLight position={[-3, 5, 4]} intensity={1.4} color="#ffffff" />
      <directionalLight position={[3, 3, 5]} intensity={0.6} color="#fff1e0" />
      <pointLight position={[0, 3, 2.2]} intensity={1.0} distance={6} color="#e6f6ff" />
      <Bathroom />
      <SiBiru t={t} />
    </ThreeCanvas>
  );
};
