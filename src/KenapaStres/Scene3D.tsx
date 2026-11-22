// Scene 3D "kenapa bisa stres?" — si biru (rambut belah samping, jaket ungu) lembur di meja kerja malam
// hari: laptop menyala, lampu meja hangat, sticky note "DEADLINE". Hook: chat bos → syok + dolly zoom.
// p2: crash zoom wajah tegang (bahu naik, keringat). p3: lengan kiri ditekuk "siap tempur". Tips: napas
// dalam (dada naik sekali), peregangan dua tangan ke atas. Gerak diskret per ketukan.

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
import { BEATS, SHOCK, TENSE, ZoomTarget, ZOOMS } from "./beats";
import { END, sceneById, SceneId, SCENES } from "./script";

const CHAR_SCALE = 1.75;
/** variasi gaya per video: rambut belah samping + jaket ungu */
const WARDROBE: Wardrobe = { hair: "side", outfit: "jacket", accessories: [] };
const COLORS = { shirt: "#7a4fd1" };

type V3 = [number, number, number];
const FACE: V3 = [0.12, 2.32, 0.42];
const HEAD: V3 = [0.12, 2.5, 0.25];
const DESK_Z = 1.05;
const DESK_TOP = 1.25;
const LAMP: V3 = [-0.85, DESK_TOP, DESK_Z - 0.1];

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

export const shockAt = (t: number) => band(SHOCK, t, 0.08, 0.35);
export const tenseAt = (t: number) => band(TENSE, t, 0.2, 0.3);
/** tinju kiri diangkat "siap tempur" */
const flexAt = (t: number) => hold(t, BEATS.ready - 0.1, END("p3") - 0.05, 0.25, 0.25);
/** peregangan dua tangan ke atas saat "gerak badan" */
const stretchAt = (t: number) => hold(t, BEATS.t3 - 0.1, BEATS.t4 - 0.05, 0.3, 0.3);
/** lega (bahu turun, senyum) sejak tips */
const reliefAt = (t: number) => pr(t, S("tips"), 0.4);

/* ------------------------------- kamera ------------------------------- */

type Pose = { x: number; y: number; z: number; lx: number; ly: number; lz: number; fov: number };
const FOV = 66.6;
const P = (x: number, y: number, z: number, ly: number, lx = 0, lz = 0.3): Pose => ({ x, y, z, lx, ly, lz, fov: FOV });
const POSES: Record<SceneId, Pose> = {
  hook: P(0.45, 2.45, 5.2, 2.05),
  janji: P(-0.6, 2.45, 5.4, 2.0),
  p1: P(0.5, 2.5, 5.0, 2.1),
  p2: P(-0.4, 2.45, 4.8, 2.05),
  p3: P(0.6, 2.5, 5.4, 2.05, -0.1),
  twist: P(-0.3, 2.45, 5.0, 2.05, 0.1),
  // karakter digeser ke kanan layar supaya checklist di kiri tidak menutupi wajah
  tips: P(-0.75, 2.55, 5.9, 2.05, -0.75),
  bantuan: P(-0.5, 2.5, 5.4, 2.05),
  komen: P(0, 2.55, 6.0, 2.05),
};

/** dolly zoom: lebar bidang di wajah dijaga tetap (d · tan(fov/2) = konstan) */
const HALF = Math.tan(((FOV / 2) * Math.PI) / 180);
const dollyFov = (d: number, dRef: number) => (2 * Math.atan((dRef * HALF) / d) * 180) / Math.PI;

const macroPose = (target: ZoomTarget, t: number): Pose => {
  if (target === "face") {
    // chat bos → dolly zoom ke wajah
    const k = pr(t, BEATS.boss, 0.9, EASE.inOut);
    const d = 5.0 + (2.3 - 5.0) * k;
    return { x: FACE[0] + 0.04, y: FACE[1] + 0.03, z: FACE[2] + d, lx: FACE[0], ly: FACE[1] - 0.12, lz: FACE[2], fov: dollyFov(d, 2.3) };
  }
  // face2: crash zoom pendek saat jantung deg-degan
  const d = 2.4 + 0.9 * (1 - pr(t, BEATS.heart, 0.25, EASE.out));
  return { x: FACE[0] - 0.08, y: FACE[1] - 0.02, z: FACE[2] + d, lx: FACE[0], ly: FACE[1] - 0.2, lz: FACE[2], fov: FOV };
};

export const macroAt = (t: number) =>
  ZOOMS.reduce((m, [a, b]) => Math.max(m, Math.min(pr(t, a, 0.3, EASE.inOut), 1 - pr(t, b, 0.45, EASE.inOut))), 0);
const zoomTarget = (t: number) =>
  ZOOMS.reduce((best, cur) => (Math.abs(t - (cur[0] + cur[1]) / 2) < Math.abs(t - (best[0] + best[1]) / 2) ? cur : best))[2];

const SHAKES = [
  { at: BEATS.boss, amp: 0.03 },
  { at: BEATS.tiger, amp: 0.035 },
  { at: BEATS.heart, amp: 0.02 },
  { at: BEATS.heart + 0.25, amp: 0.015 },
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

const BLINKS = [0.5, 5.4, 9.6, 13.4, 23.6, 27.2, 33.6, 38.2, 42.6];

const faceAt = (t: number): FaceState => {
  const blink = BLINKS.some((b) => Math.abs(t - b) < 0.05) ? 0.1 : 1;
  const shock = shockAt(t);
  const tense = tenseAt(t);
  const tired = hold(t, 0, BEATS.notif, 0.01, 0.2);
  const worry = hold(t, S("janji"), BEATS.tiger, 0.3, 0.1);
  const fierce = hold(t, BEATS.kort, END("p3"), 0.3, 0.25);
  const focus = hold(t, BEATS.good, BEATS.bad, 0.2, 0.2);
  const relief = reliefAt(t);
  return {
    eyeOpen: shock > 0.2 ? 1 : Math.min(blink, 1 - tired * 0.35 - tense * 0.2),
    shock,
    surprise: Math.max(shock, worry * 0.25),
    sad: Math.max(worry * 0.6, tense * 0.5),
    pain: tense * 0.45,
    angry: fierce * 0.55,
    sleepy: tired * 0.5,
    bags: hold(t, 0, S("tips"), 0.01, 0.4) * 0.5,
    smile: Math.max(focus * 0.6, relief * 0.85, 0.2 * (1 - shock) * (1 - tense) * (1 - worry) * (1 - fierce)),
    sweat: Math.max(shock, tense) * 0.9,
    pale: shock * 0.25,
    blush: relief * 0.3,
  };
};

const SiBiru: React.FC<{ t: number }> = ({ t }) => {
  const shock = shockAt(t);
  const tense = tenseAt(t);
  const recoil = punch(t, BEATS.boss, 0.35) + punch(t, BEATS.tiger, 0.35);
  const beat1 = punch(t, BEATS.heart, 0.2) + punch(t, BEATS.heart + 0.25, 0.2);
  const breathIn = punch(t, BEATS.t1, 0.9);
  const flex = flexAt(t);
  const stretch = stretchAt(t);
  const relief = reliefAt(t);
  const wave = hold(t, BEATS.teamB, END("komen") - 0.1, 0.3, 0.3);
  // mengetik di laptop sebelum chat bos datang
  const type = hold(t, 0, BEATS.notif, 0.01, 0.25);

  const bones: BoneOverride = {
    spine_01: [-recoil * 0.12 - shock * 0.04 - beat1 * 0.03 - breathIn * 0.05 + type * 0.06, 0, 0],
    spine_02: [-breathIn * 0.04, 0, 0],
    // bahu naik saat tegang (lengan sedikit merapat), turun lega saat tips
    clavicle_l: [0, 0, tense * 0.18 - relief * 0.03],
    clavicle_r: [0, 0, -tense * 0.18 + relief * 0.03],
    Head: [-recoil * 0.1 + type * 0.12 - breathIn * 0.08, 0, 0],
    // tangan kanan: mengetik lalu peregangan
    upperarm_r: [type * 0.75, 0, -stretch * 1.7],
    lowerarm_r: [type * 0.6, 0, 0],
    // tangan kiri: mengetik → tinju diangkat siap tempur → peregangan → melambai
    upperarm_l: [type * 0.75, 0, Math.max(flex * 1.75, stretch * 1.7, wave * 1.75)],
    // Z+ menekuk lengan bawah ke atas (pose pamer otot)
    lowerarm_l: [type * 0.6 - wave * 1.05, 0, flex * 1.3],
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
      position={[0, 0, -0.05]}
      scale={CHAR_SCALE}
    />
  );
};

/* ------------------------------- ruang kerja ------------------------------- */

const Office: React.FC<{ t: number }> = ({ t }) => {
  const notifGlow = hold(t, BEATS.notif, END("hook"), 0.1, 0.3);
  return (
    <group>
      {/* dinding biru gelap + lantai */}
      <mesh position={[0, 3, -1.75]}>
        <planeGeometry args={[12, 8]} />
        <meshStandardMaterial color="#3c4466" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0, 1]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12, 8]} />
        <meshStandardMaterial color="#5a4a3e" roughness={0.85} />
      </mesh>
      {/* jendela malam: lampu kota */}
      <group position={[-1.55, 3.05, -1.72]}>
        <mesh>
          <boxGeometry args={[1.25, 1.35, 0.04]} />
          <meshStandardMaterial color="#d8dcea" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0, 0.025]}>
          <planeGeometry args={[1.1, 1.2]} />
          <meshStandardMaterial color="#121a3c" emissive="#0d1640" emissiveIntensity={0.6} />
        </mesh>
        {[
          [-0.35, -0.35, 0.18, 0.4],
          [-0.05, -0.3, 0.2, 0.5],
          [0.3, -0.38, 0.22, 0.34],
        ].map(([x, y, w, h], i) => (
          <mesh key={i} position={[x, y, 0.03]}>
            <planeGeometry args={[w, h]} />
            <meshStandardMaterial color="#26305a" emissive="#ffcf6b" emissiveIntensity={0.12} />
          </mesh>
        ))}
        <mesh position={[0, 0, 0.035]}>
          <boxGeometry args={[0.04, 1.2, 0.01]} />
          <meshStandardMaterial color="#d8dcea" />
        </mesh>
      </group>
      {/* papan gabus berisi sticky note + stiker handle */}
      <group position={[1.3, 3.15, -1.72]}>
        <mesh>
          <boxGeometry args={[1.1, 0.8, 0.04]} />
          <meshStandardMaterial color="#b8895a" roughness={0.9} />
        </mesh>
        {[
          [-0.3, 0.15, "#ffd400", 0.1],
          [0.05, 0.18, "#ff7aa8", -0.08],
          [0.32, 0.05, "#7fe0a1", 0.12],
          [-0.15, -0.18, "#ffd400", -0.05],
        ].map(([x, y, c, r], i) => (
          <mesh key={i} position={[x as number, y as number, 0.03]} rotation={[0, 0, r as number]}>
            <planeGeometry args={[0.22, 0.22]} />
            <meshStandardMaterial color={c as string} />
          </mesh>
        ))}
        <HandleDecal position={[0.18, -0.25, 0.03]} width={0.5} />
      </group>
      {/* kursi kantor: dudukan + sandaran */}
      <mesh position={[0, 0.78, -0.25]}>
        <boxGeometry args={[0.95, 0.12, 0.85]} />
        <meshStandardMaterial color="#26282f" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.36, -0.25]}>
        <cylinderGeometry args={[0.05, 0.05, 0.62, 12]} />
        <meshStandardMaterial color="#555a66" />
      </mesh>
      <mesh position={[0, 1.55, -0.72]}>
        <boxGeometry args={[0.95, 1.3, 0.12]} />
        <meshStandardMaterial color="#26282f" roughness={0.6} />
      </mesh>
      {/* meja kerja */}
      <mesh position={[0, DESK_TOP - 0.03, DESK_Z]}>
        <boxGeometry args={[2.6, 0.06, 0.9]} />
        <meshStandardMaterial color="#c99b6d" roughness={0.6} />
      </mesh>
      {[-1.2, 1.2].map((x) => (
        <mesh key={x} position={[x, (DESK_TOP - 0.06) / 2, DESK_Z]}>
          <boxGeometry args={[0.08, DESK_TOP - 0.06, 0.8]} />
          <meshStandardMaterial color="#3a3f4a" />
        </mesh>
      ))}
      {/* laptop: punggung layar menghadap kamera */}
      <group position={[0.2, DESK_TOP, DESK_Z - 0.05]}>
        <mesh position={[0, 0.015, -0.12]}>
          <boxGeometry args={[0.62, 0.03, 0.42]} />
          <meshStandardMaterial color="#b9bec9" roughness={0.4} />
        </mesh>
        <group position={[0, 0.03, 0.08]} rotation={[0.25, 0, 0]}>
          <mesh position={[0, 0.2, 0]}>
            <boxGeometry args={[0.62, 0.4, 0.02]} />
            <meshStandardMaterial color="#b9bec9" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.2, 0.011]}>
            <circleGeometry args={[0.04, 20]} />
            <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.3} />
          </mesh>
        </group>
      </group>
      {/* cangkir kopi */}
      <group position={[0.85, DESK_TOP, DESK_Z + 0.05]}>
        <mesh position={[0, 0.08, 0]}>
          <cylinderGeometry args={[0.07, 0.06, 0.16, 20]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0.08, 0.09, 0]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.035, 0.012, 8, 16]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
      </group>
      {/* HP di meja: layar menyala saat notif */}
      <mesh position={[-0.35, DESK_TOP + 0.01, DESK_Z + 0.1]} rotation={[-Math.PI / 2, 0, 0.3]}>
        <planeGeometry args={[0.12, 0.22]} />
        <meshStandardMaterial color="#1b1b1f" emissive="#9fd0ff" emissiveIntensity={0.1 + 1.6 * notifGlow} />
      </mesh>
      {/* lampu meja */}
      <group position={LAMP}>
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.1, 0.12, 0.04, 20]} />
          <meshStandardMaterial color="#2b2f3a" />
        </mesh>
        <mesh position={[0, 0.25, 0]} rotation={[0, 0, 0.25]}>
          <cylinderGeometry args={[0.015, 0.015, 0.48, 8]} />
          <meshStandardMaterial color="#2b2f3a" />
        </mesh>
        <mesh position={[0.1, 0.5, 0]} rotation={[0, 0, -0.9]}>
          <coneGeometry args={[0.12, 0.18, 20, 1, true]} />
          <meshStandardMaterial color="#ffd400" emissive="#ffc35a" emissiveIntensity={0.6} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  );
};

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
export const headScreen = (t: number) => toScreen(t, [HEAD[0], 3.05, HEAD[2] + 0.05]);
export const faceScreen = (t: number) => toScreen(t, FACE);

/* -------------------------------- scene ------------------------------- */

export const Scene3D: React.FC<{ width: number; height: number }> = ({ width, height }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cam = cameraAt(t);
  const relief = reliefAt(t);
  return (
    <ThreeCanvas width={width} height={height} camera={{ fov: FOV, position: [0, 2.6, 7.8] }}>
      <Camera pose={cam} />
      <ambientLight intensity={0.35 + 0.15 * relief} color="#c9d2ff" />
      {/* lampu meja (hangat) dari kiri depan */}
      <pointLight position={[LAMP[0] + 0.2, LAMP[1] + 0.7, LAMP[2] + 0.3]} intensity={4} distance={4} color="#ffd59a" />
      {/* cahaya layar laptop ke wajah */}
      <pointLight position={[0.2, DESK_TOP + 0.4, DESK_Z - 0.3]} intensity={2.2} distance={2.2} decay={1.5} color="#a9d4ff" />
      <directionalLight position={[3, 5, 4]} intensity={0.7} color="#ffffff" />
      <directionalLight position={[-4, 3, 2]} intensity={0.3} color="#7d9bff" />
      <Office t={t} />
      <SiBiru t={t} />
    </ThreeCanvas>
  );
};
