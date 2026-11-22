// Scene 3D "kenapa kesemutan?" — si biru (rambut kuncir, kaos oranye) duduk sila di karpet ruang tamu
// siang hari. Hook: berdiri → kaki kiri "mati", lutut tertekuk & oleng sekali (getar kamera). p1–p3: berdiri
// di kanan layar, diagram kaki di kiri; p3 kaki kiri dikibas dua kali + meringis. Tips: geser posisi lalu
// gerakkan kaki pelan dua kali. Komen: melambai. Gerak diskret per ketukan.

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
import { BEATS, PAIN, ZoomTarget, ZOOMS } from "./beats";
import { END, sceneById, SceneId, SCENES } from "./script";

const CHAR_SCALE = 1.75;
/** variasi gaya per video: rambut kuncir + kaos oranye */
const WARDROBE: Wardrobe = { hair: "ponytail", outfit: "tee", accessories: [] };
const COLORS = { shirt: "#ff8a3d", pants: "#2b3a55" };

type V3 = [number, number, number];
/** turun badan saat duduk sila (dudukan di karpet) */
const SIT_DROP = -0.7;
const STAND_FACE_Y = 2.95;
const SIT_FACE_Y = 1.75;
const FACE_X = 0.08;
const FACE_Z = 0.42;
/** titik betis kiri (layar kanan) untuk semut & kilat jarum */
export const LEG: V3 = [0.2, 1.0, 0.2];
const TABLE: V3 = [1.25, 0, 0.35];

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
const band = (list: [number, number, number][], t: number, i = 0.12, o = 0.35) =>
  list.reduce((m, [a, b, k]) => Math.max(m, hold(t, a, b, i, o) * k), 0);

export const painAt = (t: number) => band(PAIN, t, 0.08, 0.35);
/** 0 = duduk sila, 1 = berdiri */
export const standAt = (t: number) => pr(t, BEATS.stand, 0.4, EASE.inOut);
/** lutut kiri tertekuk "mati" setelah berdiri, pulih saat janji */
const buckleAt = (t: number) => hold(t, BEATS.wobble - 0.05, S("janji") + 0.6, 0.12, 0.5);
/** lega sejak "normal" */
const reliefAt = (t: number) => pr(t, BEATS.normal, 0.4);

/* ------------------------------- kamera ------------------------------- */

type Pose = { x: number; y: number; z: number; lx: number; ly: number; lz: number; fov: number };
const FOV = 66.6;
const P = (x: number, y: number, z: number, ly: number, lx = 0, lz = 0.3): Pose => ({ x, y, z, lx, ly, lz, fov: FOV });
const POSES: Record<SceneId, Pose> = {
  hook: P(0.35, 2.55, 6.0, 1.95),
  janji: P(-0.5, 2.7, 5.6, 2.05),
  // karakter di kanan layar, diagram kaki di kiri
  p1: P(-0.85, 2.7, 6.0, 2.0, -0.85),
  p2: P(-0.85, 2.7, 6.0, 2.0, -0.85),
  p3: P(-0.85, 2.7, 6.0, 2.0, -0.85),
  twist: P(0.4, 2.75, 5.5, 2.1, 0.1),
  // checklist di kiri, karakter di kanan
  tips: P(-0.8, 2.7, 6.0, 2.0, -0.8),
  dokter: P(-0.3, 2.75, 5.3, 2.15),
  komen: P(0, 2.75, 6.2, 2.05),
};

const faceAtPos = (t: number): V3 => [FACE_X, SIT_FACE_Y + (STAND_FACE_Y - SIT_FACE_Y) * standAt(t), FACE_Z];

const macroPose = (target: ZoomTarget, t: number): Pose => {
  const f = faceAtPos(t);
  if (target === "face") {
    const d = 2.5 + 0.8 * (1 - pr(t, BEATS.needles - 0.25, 0.3, EASE.out));
    return { x: f[0] - 0.1, y: f[1] - 0.05, z: f[2] + d, lx: f[0], ly: f[1] - 0.25, lz: f[2], fov: FOV };
  }
  return { x: LEG[0], y: LEG[1] + 0.6, z: 3, lx: LEG[0], ly: LEG[1], lz: LEG[2], fov: FOV };
};

export const macroAt = (t: number) =>
  ZOOMS.reduce((m, [a, b]) => Math.max(m, Math.min(pr(t, a, 0.3, EASE.inOut), 1 - pr(t, b, 0.45, EASE.inOut))), 0);
const zoomTarget = (t: number) =>
  ZOOMS.reduce((best, cur) => (Math.abs(t - (cur[0] + cur[1]) / 2) < Math.abs(t - (best[0] + best[1]) / 2) ? cur : best))[2];

const SHAKES = [
  { at: BEATS.wobble, amp: 0.035 },
  { at: BEATS.press, amp: 0.02 },
  { at: BEATS.needles, amp: 0.03 },
];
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

const BLINKS = [0.6, 5.2, 9.4, 14.6, 19.8, 24.4, 28.6, 33.2, 37.8];

const faceAt = (t: number): FaceState => {
  const blink = BLINKS.some((b) => Math.abs(t - b) < 0.05) ? 0.1 : 1;
  const pain = painAt(t);
  const relief = reliefAt(t);
  const shock = hold(t, BEATS.wobble - 0.05, BEATS.wobble + 0.45, 0.06, 0.3);
  const worry = hold(t, S("janji") + 0.9, BEATS.release, 0.3, 0.2);
  const serious = hold(t, S("dokter"), END("dokter") - 0.1, 0.25, 0.3);
  return {
    eyeOpen: shock > 0.2 ? 1 : Math.min(blink, 1 - pain * 0.45),
    shock: shock * 0.8,
    surprise: Math.max(shock, worry * 0.2),
    pain: pain * 0.9,
    sad: Math.max(worry * 0.4, serious * 0.35),
    sweat: Math.max(pain, shock) * 0.7,
    smile: Math.max(
      relief * 0.85 * (1 - serious),
      0.35 * (1 - standAt(t)),
      0.2 * (1 - pain) * (1 - worry) * (1 - shock),
    ),
    blush: relief * 0.3 * (1 - serious),
  };
};

const SiBiru: React.FC<{ t: number }> = ({ t }) => {
  const stand = standAt(t);
  const sit = 1 - stand;
  const buckle = buckleAt(t);
  const jolt = punch(t, BEATS.wobble, 0.4);
  // p3: kaki kiri dikibas dua kali
  const shake1 = punch(t, BEATS.needles, 0.3) - punch(t, BEATS.needles + 0.3, 0.3);
  // tips: geser posisi (badan miring sekali), lalu kaki diayun pelan dua kali
  const shift = hold(t, BEATS.t1, BEATS.t2 - 0.1, 0.35, 0.35);
  const swing = punch(t, BEATS.t2 + 0.05, 0.55) + punch(t, BEATS.t2 + 0.65, 0.55);
  const wave = hold(t, BEATS.teamB, END("komen") - 0.1, 0.3, 0.3);
  const relief = reliefAt(t);
  const pain = painAt(t);

  const bones: BoneOverride = {
    // duduk sila: paha diputar & dibuka ke samping (diuji dengan PoseTest)
    thigh_l: [-buckle * 0.35 - shake1 * 0.45 - swing * 0.4, -1.2 * sit, -0.45 * sit],
    thigh_r: [0, 1.2 * sit, 0.45 * sit],
    // lutut kiri "mati": tertekuk saat oleng
    calf_l: [buckle * 0.75 + shake1 * 0.3 + swing * 0.25, 0, 0],
    spine_01: [sit * 0.05 + pain * 0.08, 0, -buckle * 0.12 + jolt * 0.08 + shift * 0.1],
    spine_02: [0, 0, -buckle * 0.06],
    Head: [pain * 0.08 - relief * 0.03, 0, buckle * 0.1],
    // tangan terbuka sebentar untuk menjaga keseimbangan saat oleng
    upperarm_l: [0, 0, Math.max(jolt * 0.7, wave * 1.75)],
    upperarm_r: [0, 0, -jolt * 0.7],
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
        { clip: "Idle_Loop", at: BEATS.stand, fade: 0.35 },
        { clip: "Idle_Talking_Loop", at: S("komen"), fade: 0.3 },
      ]}
      bones={bones}
      position={[0, SIT_DROP * sit, 0]}
      scale={CHAR_SCALE}
    />
  );
};

/* ------------------------------- ruang tamu ------------------------------- */

const LivingRoom: React.FC = () => (
  <group>
    {/* dinding krem + lantai kayu */}
    <mesh position={[0, 3, -1.9]}>
      <planeGeometry args={[14, 8]} />
      <meshStandardMaterial color="#e8d9c2" roughness={0.95} />
    </mesh>
    <mesh position={[0, 0, 1]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[14, 9]} />
      <meshStandardMaterial color="#b98a5e" roughness={0.8} />
    </mesh>
    {/* karpet bulat */}
    <mesh position={[0, 0.012, 0.1]}>
      <cylinderGeometry args={[1.45, 1.45, 0.02, 48]} />
      <meshStandardMaterial color="#2bb8a3" roughness={1} />
    </mesh>
    <mesh position={[0, 0.024, 0.1]}>
      <cylinderGeometry args={[1.1, 1.1, 0.01, 48]} />
      <meshStandardMaterial color="#3fcab4" roughness={1} />
    </mesh>
    {/* jendela siang */}
    <group position={[-1.75, 3.0, -1.87]}>
      <mesh>
        <boxGeometry args={[1.3, 1.4, 0.04]} />
        <meshStandardMaterial color="#ffffff" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0, 0.025]}>
        <planeGeometry args={[1.15, 1.25]} />
        <meshStandardMaterial color="#9fd6ff" emissive="#9fd6ff" emissiveIntensity={0.35} />
      </mesh>
      <mesh position={[0, 0, 0.035]}>
        <boxGeometry args={[0.04, 1.25, 0.01]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0, 0, 0.035]}>
        <boxGeometry args={[1.15, 0.04, 0.01]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
    </group>
    {/* bingkai foto berisi stiker handle */}
    <group position={[1.45, 3.15, -1.87]}>
      <mesh>
        <boxGeometry args={[1.0, 0.72, 0.04]} />
        <meshStandardMaterial color="#3a2f28" />
      </mesh>
      <mesh position={[0, 0, 0.025]}>
        <planeGeometry args={[0.86, 0.58]} />
        <meshStandardMaterial color="#f6efe2" />
      </mesh>
      <HandleDecal position={[0, 0, 0.03]} width={0.72} />
    </group>
    {/* sofa di belakang */}
    <group position={[0, 0, -1.35]}>
      <mesh position={[0, 0.45, 0]}>
        <boxGeometry args={[2.8, 0.5, 0.9]} />
        <meshStandardMaterial color="#5b6bb5" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.0, -0.33]}>
        <boxGeometry args={[2.8, 0.75, 0.25]} />
        <meshStandardMaterial color="#5b6bb5" roughness={0.9} />
      </mesh>
      {[-1.5, 1.5].map((x) => (
        <mesh key={x} position={[x, 0.65, 0]}>
          <boxGeometry args={[0.25, 0.9, 0.9]} />
          <meshStandardMaterial color="#4c5aa0" roughness={0.9} />
        </mesh>
      ))}
    </group>
    {/* tanaman pot di kiri */}
    <group position={[-2.1, 0, -0.9]}>
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.22, 0.17, 0.5, 20]} />
        <meshStandardMaterial color="#e07a4f" />
      </mesh>
      {[
        [0, 0.85, 0, 0.32],
        [0.15, 0.7, 0.1, 0.24],
        [-0.14, 0.72, -0.05, 0.25],
      ].map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]}>
          <sphereGeometry args={[r, 16, 12]} />
          <meshStandardMaterial color="#4f9d5a" roughness={0.9} />
        </mesh>
      ))}
    </group>
    {/* meja lesehan di kanan: mangkuk camilan + HP */}
    <group position={TABLE}>
      <mesh position={[0, 0.38, 0]}>
        <boxGeometry args={[0.9, 0.06, 0.65]} />
        <meshStandardMaterial color="#c99b6d" roughness={0.6} />
      </mesh>
      {[
        [-0.38, -0.26],
        [0.38, -0.26],
        [-0.38, 0.26],
        [0.38, 0.26],
      ].map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x, 0.18, z]}>
          <boxGeometry args={[0.06, 0.36, 0.06]} />
          <meshStandardMaterial color="#8a6545" />
        </mesh>
      ))}
      <mesh position={[-0.15, 0.46, 0]}>
        <sphereGeometry args={[0.13, 20, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
        <meshStandardMaterial color="#ffffff" side={THREE.DoubleSide} />
      </mesh>
      {[
        [-0.2, 0.47, 0.03],
        [-0.1, 0.48, -0.02],
        [-0.16, 0.5, -0.05],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]}>
          <sphereGeometry args={[0.04, 10, 8]} />
          <meshStandardMaterial color="#f2b33d" />
        </mesh>
      ))}
      <mesh position={[0.22, 0.415, 0.05]} rotation={[-Math.PI / 2, 0, 0.4]}>
        <planeGeometry args={[0.11, 0.2]} />
        <meshStandardMaterial color="#1b1b1f" />
      </mesh>
    </group>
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
export const faceScreen = (t: number) => toScreen(t, faceAtPos(t));
export const legScreen = (t: number) => toScreen(t, LEG);

/* -------------------------------- scene ------------------------------- */

export const Scene3D: React.FC<{ width: number; height: number }> = ({ width, height }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cam = cameraAt(t);
  return (
    <ThreeCanvas width={width} height={height} camera={{ fov: FOV, position: [0, 2.6, 7.8] }}>
      <Camera pose={cam} />
      <ambientLight intensity={0.65} color="#fff4e6" />
      {/* cahaya siang dari jendela kiri */}
      <directionalLight position={[-4, 5, 3]} intensity={1.6} color="#fff1d6" />
      <directionalLight position={[3, 4, 5]} intensity={0.8} color="#ffffff" />
      <pointLight position={[0, 2.5, 2.5]} intensity={1.2} distance={6} color="#ffe2c4" />
      <LivingRoom />
      <SiBiru t={t} />
    </ThreeCanvas>
  );
};
