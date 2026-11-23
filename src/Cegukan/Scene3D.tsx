// Scene 3D "kenapa bisa cegukan?" — si biru (rambut keriting hitam, kemeja kuning) makan mi di meja makan:
// mangkuk mi + sumpit, gelas soda, toples sambal. Hook: menyuap → "hik!" badan tersentak dua kali + dorong
// kamera. p1–p3: karakter di kanan, panel tubuh di kiri; p2 tersentak sekali lagi. Tips: tahan napas (mata
// terpejam) lalu lega. Komen: melambai. Gerak diskret per ketukan.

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
import { BEATS, HICS, ZoomTarget, ZOOMS } from "./beats";
import { END, sceneById, SceneId, SCENES } from "./script";

const CHAR_SCALE = 1.75;
/** variasi gaya per video (lihat out/Nov-Week-4-2026/karakter.txt) */
const WARDROBE: Wardrobe = { hair: "curly", outfit: "shirt", accessories: [] };
const COLORS = { shirt: "#ffd84d", hair: "#1e1a18", pants: "#2b3a55" };

type V3 = [number, number, number];
const FACE: V3 = [0.12, 2.32, 0.42];
/** tangan kanan (layar kiri) saat menyuap */
export const HAND: V3 = [-0.32, 2.05, 0.75];
const DESK_Z = 1.05;
const DESK_TOP = 1.25;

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

/** tangan kanan menyuap mi di awal hook, turun saat "hik!" pertama */
export const raiseAt = (t: number) => hold(t, BEATS.slurp, BEATS.hic1, 0.25, 0.2);
/** kaget kecil tiap "hik!" */
export const shockAt = (t: number) => HICS.reduce((m, h) => Math.max(m, hold(t, h - 0.03, h + 0.35, 0.05, 0.25)), 0);
/** tahan napas saat tips */
const holdBreathAt = (t: number) => hold(t, BEATS.t1 - 0.05, BEATS.t2 - 0.1, 0.15, 0.25);
const reliefAt = (t: number) => pr(t, BEATS.t2, 0.4);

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
  // checklist di kiri, karakter di kanan
  tips: P(-0.9, 2.5, 5.4, 2.0, -0.9),
  komen: P(0, 2.55, 5.6, 2.0),
};

/** dorong pelan ke wajah + tangan yang diangkat saat kaget melihat jari */
const macroPose = (_target: ZoomTarget, t: number): Pose => {
  // dorongan kecil: mangkuk & meja tetap terlihat
  const d = 3.0 + 0.6 * (1 - pr(t, BEATS.hic2 - 0.15, 0.35, EASE.out));
  const cx = (HAND[0] + FACE[0]) / 2;
  const cy = (HAND[1] + FACE[1]) / 2;
  return { x: cx + 0.05, y: cy + 0.1, z: FACE[2] + d, lx: cx, ly: cy - 0.45, lz: FACE[2], fov: FOV };
};

export const macroAt = (t: number) =>
  ZOOMS.reduce((m, [a, b]) => Math.max(m, Math.min(pr(t, a, 0.3, EASE.inOut), 1 - pr(t, b, 0.45, EASE.inOut))), 0);
const zoomTarget = (t: number) =>
  ZOOMS.reduce((best, cur) => (Math.abs(t - (cur[0] + cur[1]) / 2) < Math.abs(t - (best[0] + best[1]) / 2) ? cur : best))[2];

const SHAKES = HICS.map((at) => ({ at, amp: 0.02 }));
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
  const breath = holdBreathAt(t);
  const curious = hold(t, S("p1"), S("tips"), 0.3, 0.2);
  const serious = hold(t, BEATS.days - 0.1, END("tips") - 0.05, 0.2, 0.25);
  return {
    eyeOpen: breath > 0.3 ? 0.08 : shock > 0.2 ? 1 : blink,
    shock: shock * 0.8,
    surprise: Math.max(shock, curious * 0.25),
    sad: serious * 0.3,
    pain: breath * 0.4,
    sweat: shock * 0.4,
    smile: Math.max(relief * 0.85 * (1 - serious), 0.45 * (1 - shock) * (1 - curious) * (1 - breath), curious * 0.3),
    blush: Math.max(0.25, breath * 0.8, relief * 0.35),
  };
};

const SiBiru: React.FC<{ t: number }> = ({ t }) => {
  const raise = raiseAt(t);
  // tiap "hik!": dada & bahu tersentak ke atas sekali
  const hic = HICS.reduce((m, h) => m + punch(t, h, 0.28), 0);
  const breath = holdBreathAt(t);
  const wave = hold(t, BEATS.teamB, END("komen") - 0.1, 0.3, 0.3);
  const relief = reliefAt(t);

  const bones: BoneOverride = {
    spine_01: [-hic * 0.12 + raise * 0.08, 0, 0],
    spine_02: [-hic * 0.06 - breath * 0.04, 0, 0],
    clavicle_l: [0, 0, hic * 0.22 + breath * 0.1],
    clavicle_r: [0, 0, -hic * 0.22 - breath * 0.1],
    Head: [-hic * 0.12 + raise * 0.1 - relief * 0.03, 0, 0],
    // tangan kanan menyuap mi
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

/* ------------------------------- meja makan ------------------------------- */

const Dining: React.FC = () => (
  <group>
    {/* dinding dapur oranye pucat + lantai */}
    <mesh position={[0, 3, -1.75]}>
      <planeGeometry args={[14, 8]} />
      <meshStandardMaterial color="#f4dcc3" roughness={0.95} />
    </mesh>
    <mesh position={[0, 0, 1]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[14, 9]} />
      <meshStandardMaterial color="#c49a6c" roughness={0.85} />
    </mesh>
    {/* rak dinding + toples */}
    <group position={[-1.45, 3.0, -1.6]}>
      <mesh>
        <boxGeometry args={[1.2, 0.05, 0.3]} />
        <meshStandardMaterial color="#8a6545" />
      </mesh>
      {[
        [-0.4, "#e5484d"],
        [-0.1, "#3ecf8e"],
        [0.25, "#ffd400"],
      ].map(([x, c]) => (
        <mesh key={x as number} position={[x as number, 0.15, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 0.26, 16]} />
          <meshStandardMaterial color={c as string} />
        </mesh>
      ))}
    </group>
    {/* jam dinding + stiker handle */}
    <group position={[1.35, 3.25, -1.72]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.3, 0.3, 0.05, 32]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0, 0.08, 0.03]}>
        <boxGeometry args={[0.025, 0.18, 0.01]} />
        <meshStandardMaterial color="#1b1b1f" />
      </mesh>
      <mesh position={[0.06, 0, 0.03]} rotation={[0, 0, -Math.PI / 2]}>
        <boxGeometry args={[0.025, 0.13, 0.01]} />
        <meshStandardMaterial color="#1b1b1f" />
      </mesh>
      <HandleDecal position={[0, -0.5, 0]} width={0.62} />
    </group>
    {/* kursi */}
    <mesh position={[0, 0.78, -0.25]}>
      <boxGeometry args={[0.95, 0.12, 0.85]} />
      <meshStandardMaterial color="#8a6545" roughness={0.6} />
    </mesh>
    <mesh position={[0, 1.55, -0.72]}>
      <boxGeometry args={[0.95, 1.3, 0.12]} />
      <meshStandardMaterial color="#8a6545" roughness={0.6} />
    </mesh>
    {/* meja makan + taplak */}
    <mesh position={[0, DESK_TOP - 0.03, DESK_Z]}>
      <boxGeometry args={[2.6, 0.06, 0.9]} />
      <meshStandardMaterial color="#c99b6d" roughness={0.6} />
    </mesh>
    <mesh position={[0, DESK_TOP + 0.002, DESK_Z]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[1.6, 0.7]} />
      <meshStandardMaterial color="#ff8a8a" roughness={0.9} />
    </mesh>
    {[-1.2, 1.2].map((x) => (
      <mesh key={x} position={[x, (DESK_TOP - 0.06) / 2, DESK_Z]}>
        <boxGeometry args={[0.08, DESK_TOP - 0.06, 0.8]} />
        <meshStandardMaterial color="#6b4c33" />
      </mesh>
    ))}
    {/* mangkuk mi + sumpit */}
    <group position={[0.05, DESK_TOP, DESK_Z + 0.05]}>
      <mesh position={[0, 0.1, 0]}>
        <sphereGeometry args={[0.2, 24, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
        <meshStandardMaterial color="#ffffff" side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.09, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.18, 24]} />
        <meshStandardMaterial color="#f2c46d" />
      </mesh>
      {[-0.03, 0.03].map((dx) => (
        <mesh key={dx} position={[0.12 + dx, 0.22, 0]} rotation={[0, 0, 0.6]}>
          <cylinderGeometry args={[0.008, 0.008, 0.4, 6]} />
          <meshStandardMaterial color="#8a6545" />
        </mesh>
      ))}
    </group>
    {/* gelas soda */}
    <group position={[0.75, DESK_TOP, DESK_Z]}>
      <mesh position={[0, 0.13, 0]}>
        <cylinderGeometry args={[0.07, 0.06, 0.26, 20]} />
        <meshStandardMaterial color="#7a3b1e" transparent opacity={0.85} />
      </mesh>
      <mesh position={[0.02, 0.33, 0]} rotation={[0, 0, -0.2]}>
        <cylinderGeometry args={[0.008, 0.008, 0.25, 6]} />
        <meshStandardMaterial color="#e5484d" />
      </mesh>
    </group>
    {/* toples sambal */}
    <group position={[-0.7, DESK_TOP, DESK_Z + 0.05]}>
      <mesh position={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.07, 0.07, 0.16, 18]} />
        <meshStandardMaterial color="#d7263d" />
      </mesh>
      <mesh position={[0, 0.18, 0]}>
        <cylinderGeometry args={[0.075, 0.075, 0.04, 18]} />
        <meshStandardMaterial color="#ffd400" />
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
      <ambientLight intensity={0.7} color="#fff6ec" />
      <directionalLight position={[-3, 5, 4]} intensity={1.4} color="#ffffff" />
      <directionalLight position={[3, 3, 5]} intensity={0.6} color="#fff1e0" />
      <pointLight position={[0, 3, 2.2]} intensity={1.0} distance={6} color="#e6f6ff" />
      <Dining />
      <SiBiru t={t} />
    </ThreeCanvas>
  );
};
