// Scene 3D "kenapa suaramu aneh di rekaman?" — si biru (rambut spiky pirang, hoodie mint, kacamata bulat)
// duduk di meja kamar: mikrofon kecil, lampu meja, poster. Hook: HP diangkat, voice note diputar → malu
// (tangan kiri menutup muka sekali) + dorong kamera. p1–p3: karakter di kanan, panel kepala di kiri.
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
/** variasi gaya per video (lihat out/Nov-Week-4-2026/karakter.txt) */
const WARDROBE: Wardrobe = { hair: "spiky", outfit: "hoodie", accessories: ["glasses_round"] };
const COLORS = { shirt: "#3ecf8e", hair: "#e8c15a", pants: "#3a3f55" };

type V3 = [number, number, number];
const FACE: V3 = [0.12, 2.32, 0.42];
/** tangan kanan (layar kiri) saat mengangkat HP di depan dada */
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

/** tangan kanan mengangkat HP selama hook */
export const raiseAt = (t: number) => hold(t, BEATS.raise, S("p1") + 0.4, 0.3, 0.35);
/** malu dengar suara sendiri */
export const shockAt = (t: number) => hold(t, BEATS.cringe - 0.05, S("p1") + 0.3, 0.08, 0.35);
const reliefAt = (t: number) => pr(t, BEATS.calm, 0.4);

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
  // dorongan kecil: HP & meja tetap terlihat
  const d = 3.0 + 0.6 * (1 - pr(t, BEATS.cringe - 0.1, 0.35, EASE.out));
  const cx = (HAND[0] + FACE[0]) / 2;
  const cy = (HAND[1] + FACE[1]) / 2;
  return { x: cx + 0.05, y: cy + 0.1, z: FACE[2] + d, lx: cx, ly: cy - 0.45, lz: FACE[2], fov: FOV };
};

export const macroAt = (t: number) =>
  ZOOMS.reduce((m, [a, b]) => Math.max(m, Math.min(pr(t, a, 0.3, EASE.inOut), 1 - pr(t, b, 0.45, EASE.inOut))), 0);
const zoomTarget = (t: number) =>
  ZOOMS.reduce((best, cur) => (Math.abs(t - (cur[0] + cur[1]) / 2) < Math.abs(t - (best[0] + best[1]) / 2) ? cur : best))[2];

const SHAKES = [{ at: BEATS.cringe, amp: 0.025 }];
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
  const puzzled = hold(t, BEATS.brain - 0.05, END("p3") - 0.1, 0.15, 0.3);
  return {
    eyeOpen: shock > 0.2 ? 0.35 : blink,
    shock: shock * 0.35,
    surprise: Math.max(puzzled * 0.8, curious * 0.25),
    sad: shock * 0.5,
    pain: shock * 0.4,
    sweat: shock * 0.7,
    smile: Math.max(relief * 0.85, 0.45 * (1 - shock) * (1 - curious), curious * 0.3 * (1 - puzzled)),
    blush: Math.max(0.25, shock * 1, relief * 0.35),
  };
};

const SiBiru: React.FC<{ t: number }> = ({ t }) => {
  const raise = raiseAt(t);
  const shock = shockAt(t);
  const recoil = punch(t, BEATS.cringe, 0.35);
  const wave = hold(t, BEATS.teamB, END("komen") - 0.1, 0.3, 0.3);
  const relief = reliefAt(t);

  const bones: BoneOverride = {
    spine_01: [recoil * 0.1 + shock * 0.06, 0, 0],
    // malu: kepala menunduk & menoleh menjauhi HP
    Head: [shock * 0.12 + raise * 0.08 - relief * 0.03, raise * -0.12 + shock * 0.25, 0],
    // tangan kanan mengangkat HP di depan dada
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

/* ------------------------------- kamar ------------------------------- */

/** HP di tangan kanan: muncul hanya saat diangkat */
const Phone: React.FC<{ t: number }> = ({ t }) => {
  const k = raiseAt(t);
  if (k < 0.05) return null;
  const playing = t >= BEATS.raise + 0.25;
  return (
    <group position={[HAND[0] + 0.02, HAND[1] + 0.12, HAND[2] + 0.06]} rotation={[0.25, 0.35, 0.1]} scale={k}>
      <mesh>
        <boxGeometry args={[0.14, 0.26, 0.02]} />
        <meshStandardMaterial color="#1b1b1f" />
      </mesh>
      <mesh position={[0, 0, -0.011]}>
        <planeGeometry args={[0.12, 0.23]} />
        <meshStandardMaterial color="#1b1b1f" emissive={playing ? "#3ecf8e" : "#333"} emissiveIntensity={playing ? 0.8 : 0.2} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

const Room: React.FC = () => (
  <group>
    {/* dinding hijau pucat + lantai kayu */}
    <mesh position={[0, 3, -1.75]}>
      <planeGeometry args={[14, 8]} />
      <meshStandardMaterial color="#d9e8df" roughness={0.95} />
    </mesh>
    <mesh position={[0, 0, 1]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[14, 9]} />
      <meshStandardMaterial color="#a77b56" roughness={0.85} />
    </mesh>
    {/* panel peredam busa (studio rumahan) */}
    <group position={[-1.5, 3.05, -1.72]}>
      {Array.from({ length: 9 }).map((_, i) => (
        <mesh key={i} position={[((i % 3) - 1) * 0.34, (Math.floor(i / 3) - 1) * 0.34, 0.03]}>
          <boxGeometry args={[0.32, 0.32, 0.06]} />
          <meshStandardMaterial color={i % 2 ? "#2d3142" : "#3a3f55"} roughness={1} />
        </mesh>
      ))}
    </group>
    {/* poster gelombang suara + stiker handle */}
    <group position={[1.35, 3.15, -1.72]}>
      <mesh>
        <boxGeometry args={[1.0, 0.72, 0.03]} />
        <meshStandardMaterial color="#ffd400" />
      </mesh>
      {[-0.36, -0.24, -0.12, 0, 0.12, 0.24, 0.36].map((x, i) => (
        <mesh key={x} position={[x, 0.08, 0.02]}>
          <planeGeometry args={[0.06, [0.15, 0.3, 0.45, 0.25, 0.4, 0.2, 0.12][i]]} />
          <meshStandardMaterial color="#1b1b1f" />
        </mesh>
      ))}
      <HandleDecal position={[0, -0.24, 0.025]} width={0.6} />
    </group>
    {/* kursi */}
    <mesh position={[0, 0.78, -0.25]}>
      <boxGeometry args={[0.95, 0.12, 0.85]} />
      <meshStandardMaterial color="#26282f" roughness={0.6} />
    </mesh>
    <mesh position={[0, 1.55, -0.72]}>
      <boxGeometry args={[0.95, 1.3, 0.12]} />
      <meshStandardMaterial color="#26282f" roughness={0.6} />
    </mesh>
    {/* meja */}
    <mesh position={[0, DESK_TOP - 0.03, DESK_Z]}>
      <boxGeometry args={[2.6, 0.06, 0.9]} />
      <meshStandardMaterial color="#f2efe9" roughness={0.6} />
    </mesh>
    {[-1.2, 1.2].map((x) => (
      <mesh key={x} position={[x, (DESK_TOP - 0.06) / 2, DESK_Z]}>
        <boxGeometry args={[0.08, DESK_TOP - 0.06, 0.8]} />
        <meshStandardMaterial color="#3a3f4a" />
      </mesh>
    ))}
    {/* mikrofon kecil di dudukan */}
    <group position={[0.75, DESK_TOP, DESK_Z - 0.05]}>
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.1, 0.12, 0.04, 20]} />
        <meshStandardMaterial color="#2b2f3a" />
      </mesh>
      <mesh position={[0, 0.17, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 0.28, 8]} />
        <meshStandardMaterial color="#2b2f3a" />
      </mesh>
      <mesh position={[0, 0.38, 0]}>
        <capsuleGeometry args={[0.07, 0.14, 8, 16]} />
        <meshStandardMaterial color="#9aa4b2" metalness={0.5} roughness={0.35} />
      </mesh>
    </group>
    {/* lampu meja */}
    <group position={[-0.95, DESK_TOP, DESK_Z - 0.1]}>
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
        <meshStandardMaterial color="#3ecf8e" emissive="#bfffe0" emissiveIntensity={0.4} side={THREE.DoubleSide} />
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
      <ambientLight intensity={0.7} color="#f4fff8" />
      <directionalLight position={[-3, 5, 4]} intensity={1.4} color="#ffffff" />
      <directionalLight position={[3, 3, 5]} intensity={0.6} color="#fff1e0" />
      <pointLight position={[0, 3, 2.2]} intensity={1.0} distance={6} color="#e6f6ff" />
      <Room />
      <SiBiru t={t} />
      <Phone t={t} />
    </ThreeCanvas>
  );
};
