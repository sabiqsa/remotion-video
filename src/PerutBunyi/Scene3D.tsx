// Scene 3D "kenapa perut bunyi pas lapar?" — si biru (rambut bowl hitam, kemeja putih + dasi kupu-kupu) rapat
// kantor yang hening bersama rekan kerja (ponytail pirang, kemeja biru muda) di meja rapat (laptop, gelas air,
// piring kue). Hook: KRUUUK! → si biru membeku & pegang perut, rekan menoleh pelan → batuk pura-pura + dorong
// kamera. p1: tepuk perut, menunjuk panel. p2: lirik jam tangan. p3: tutup perut malu. Tips: lega, ngemil kue,
// minum. Komen: si biru menunjuk tombol 1, rekan tombol 2, lalu melambai. Gerak padat & diskret; pose simetris.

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
import { BEATS, PUNCHES, ZoomTarget, ZOOMS } from "./beats";
import { END, sceneById, SceneId, SCENES } from "./script";

const CHAR_SCALE = 1.75;
/** variasi gaya per video (lihat out/Nov-Week-4-2026/karakter.txt) */
const WARDROBE: Wardrobe = { hair: "bowl", outfit: "bowtie", accessories: [] };
const COLORS = { shirt: "#f4f4f4", hair: "#1e1a18", pants: "#2b2f3a" };
/** rekan kerja (berambut, beda gaya dari si biru) */
const FRIEND_WARDROBE: Wardrobe = { hair: "ponytail", outfit: "shirt", accessories: [] };
const FRIEND_COLORS = { shirt: "#9fd3ff", hair: "#e8c15a", pants: "#3a3f4b", skin: "#f0c7a0" };
const FRIEND_X = 1.3;

type V3 = [number, number, number];
const FACE: V3 = [0.12, 2.32, 0.42];
/** perut si biru (asal gelombang bunyi) */
export const BELLY: V3 = [0.05, 1.5, 0.45];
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




/** membeku kaget saat KRUUUK */
const freezeAt = (t: number) => hold(t, BEATS.freeze, END("hook") - 0.15, 0.08, 0.25);
/** kedua tangan memegang perut (simetris) */
const bellyAt = (t: number) => Math.max(hold(t, BEATS.hold - 0.1, END("hook") - 0.15, 0.2, 0.25), hold(t, BEATS.full - 0.2, END("p3") - 0.1, 0.25, 0.25));
/** batuk pura-pura: badan maju sekali di akhir hook */
const coughAt = (t: number) => punch(t, END("hook") - 0.65, 0.3);
const patAt = (t: number) => [0, 0.22].reduce((m, d) => m + punch(t, BEATS.pat + d, 0.18), 0);
const pointAt = (t: number) => Math.max(hold(t, BEATS.squeeze - 0.1, BEATS.blub + 0.2, 0.2, 0.25), hold(t, BEATS.teamA - 0.25, BEATS.teamB - 0.1, 0.2, 0.2));
/** lirik jam tangan kiri */
const watchAt = (t: number) => hold(t, BEATS.watch - 0.2, END("p2") - 0.1, 0.25, 0.25);
const reliefAt = (t: number) => pr(t, BEATS.stamp, 0.4);
/** suap kue (tangan kanan) lalu minum (tangan kiri) */
export const snackAt = (t: number) => hold(t, BEATS.snack - 0.1, BEATS.drink - 0.1, 0.2, 0.15);
export const drinkAt = (t: number) => hold(t, BEATS.drink - 0.05, END("tips") - 0.15, 0.2, 0.2);
const chew = (t: number) => [0, 0.2, 0.4].reduce((m, d) => m + punch(t, BEATS.snack + 0.15 + d, 0.15), 0);

/* ------------------------------- kamera ------------------------------- */

type Pose = { x: number; y: number; z: number; lx: number; ly: number; lz: number; fov: number };
const FOV = 66.6;
const P = (x: number, y: number, z: number, ly: number, lx = 0, lz = 0.3): Pose => ({ x, y, z, lx, ly, lz, fov: FOV });
const POSES: Record<SceneId, Pose> = {
  hook: P(0.6, 2.5, 5.7, 1.95, 0.6),
  // si biru di kanan layar, panel di kiri
  p1: P(-0.9, 2.5, 5.4, 2.0, -0.9),
  p2: P(-0.9, 2.5, 5.4, 2.0, -0.9),
  p3: P(-0.9, 2.5, 5.4, 2.0, -0.9),
  tips: P(-0.9, 2.5, 5.4, 2.0, -0.9),
  komen: P(0.6, 2.55, 6.1, 2.0, 0.6),
};

/** whip-zoom ke si biru yang membeku; rekan yang menoleh masih kelihatan di kanan */
const macroPose = (_target: ZoomTarget, t: number): Pose => {
  const d = 3.5 + 0.8 * (1 - pr(t, ZOOMS[0][0], 0.22, EASE.out));
  return { x: FACE[0] + 0.25, y: FACE[1] - 0.1, z: FACE[2] + d, lx: FACE[0] + 0.25, ly: FACE[1] - 0.6, lz: FACE[2], fov: FOV };
};

export const macroAt = (t: number) =>
  ZOOMS.reduce((m, [a, b]) => Math.max(m, Math.min(pr(t, a, 0.3, EASE.inOut), 1 - pr(t, b, 0.45, EASE.inOut))), 0);
const zoomTarget = (t: number) =>
  ZOOMS.reduce((best, cur) => (Math.abs(t - (cur[0] + cur[1]) / 2) < Math.abs(t - (best[0] + best[1]) / 2) ? cur : best))[2];

const SHAKES = [{ at: BEATS.growl, amp: 0.03 }, { at: BEATS.empty, amp: 0.02 }];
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
  pose = lerpPose(pose, hookClose(FACE), 1 - pr(t, 0.5, 0.4, EASE.inOut));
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




/* --------------------------- si biru & rekan --------------------------- */

const BLINKS = [0.4, 5.0, 9.8, 15.0, 19.0, 23.4];

/** frame pembuka: ekspresi sudah ekstrem sejak frame 0 (penghenti scroll), lalu kembali ke ekspresi naskah 0.4–0.65 dtk */
const HOOK_FACE: FaceState = { shock: 0.8, sweat: 0.6, blush: 0.6 };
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
  const freeze = freezeAt(t);
  const belly = bellyAt(t);
  const relief = reliefAt(t);
  const curious = hold(t, S("p1"), S("tips"), 0.3, 0.2);
  const snack = snackAt(t);
  const cough = coughAt(t);
  return {
    eyeOpen: cough > 0.3 ? 0.1 : freeze > 0.3 ? 1 : blink,
    shock: freeze * 0.7,
    surprise: Math.max(curious * 0.25, freeze * 0.4),
    puff: snack * 0.5 * Math.min(1, chew(t)),
    pain: belly * 0.3,
    sweat: Math.max(freeze, belly * 0.6),
    smile: Math.max(relief * 0.9, curious * 0.3 * (1 - belly)),
    blush: Math.max(0.25, freeze * 0.9, belly * 0.8),
  };
};

const SiBiru: React.FC<{ t: number }> = ({ t }) => {
  const freeze = freezeAt(t);
  const belly = bellyAt(t);
  const cough = coughAt(t);
  const pat = patAt(t);
  const point = pointAt(t);
  const watch = watchAt(t);
  const snack = snackAt(t);
  const drink = drinkAt(t);
  const wave = hold(t, BEATS.teamB, END("komen") - 0.1, 0.3, 0.3);
  const land = SCENES.slice(1).reduce((m, sc) => m + punch(t, sc.start + 0.05, 0.3), 0);
  const jolt = punch(t, BEATS.growl, 0.3);
  // tangan ke perut: simetris kiri-kanan (nilai sama, sisi dicerminkan oleh rig)
  const bellyArm = Math.max(belly, pat * 0.6);

  const bones: BoneOverride = {
    spine_01: [land * 0.05 - jolt * 0.1 + cough * 0.15 + belly * 0.08, 0, 0],
    spine_02: [-freeze * 0.04 + cough * 0.08, 0, 0],
    clavicle_l: [0, 0, freeze * 0.12],
    clavicle_r: [0, 0, -freeze * 0.12],
    // kepala: kaku melirik ke rekan, menunduk lihat perut / jam, batuk
    Head: [belly * 0.2 + watch * 0.3 + cough * 0.15 - jolt * 0.08, freeze * -0.25 * (1 - belly) - point * 0.2 + watch * 0.25, 0],
    upperarm_r: [bellyArm * 0.35 + point * 0.95 + snack * 1.25 + cough * 1.1, 0, -point * 0.55 - snack * 0.15],
    lowerarm_r: [bellyArm * 1.15 + point * 0.15 + snack * 0.9 + cough * 0.9, 0, 0],
    // kiri dikoreksi: klip duduk mengangkat lengan kiri lebih tinggi, jadi nilai lebih kecil supaya kedua tangan sejajar di perut
    upperarm_l: [bellyArm * 0.12 + watch * 0.85 + drink * 1.25, 0, wave * 1.75 + drink * 0.15],
    lowerarm_l: [bellyArm * 0.8 + watch * 1.05 + drink * 0.9 - wave * 1.05, 0, 0],
  };

  return (
    <Character3D
      look="cartoon"
      face={hookFace(faceAt(t), t)}
      wardrobe={WARDROBE}
      colors={COLORS}
      t={t}
      clips={[
        { clip: "Sitting_Idle_Loop", at: 0 },
        { clip: "Sitting_Talking_Loop", at: S("p1"), fade: 0.3 },
        { clip: "Sitting_Idle_Loop", at: S("p3"), fade: 0.3 },
        { clip: "Sitting_Talking_Loop", at: S("tips"), fade: 0.3 },
      ]}
      bones={bones}
      position={[0, 0, 0]}
      scale={CHAR_SCALE}
    />
  );
};

/** rekan kerja: menoleh pelan saat KRUUUK, alis naik, lalu senyum tahan tawa; komen menunjuk tombol 2 */
const Friend: React.FC<{ t: number }> = ({ t }) => {
  const turn = hold(t, BEATS.turn, END("hook") - 0.05, 0.45, 0.25);
  const grin = hold(t, BEATS.turn + 0.6, END("hook"), 0.3, 0.2);
  const point = hold(t, BEATS.teamB - 0.25, END("komen") - 0.7, 0.2, 0.2);
  const wave = hold(t, END("komen") - 0.9, END("komen") - 0.1, 0.25, 0.25);
  const blink = [1.0, 7.4, 13.1, 21.0, 24.4].some((b) => Math.abs(t - b) < 0.05) ? 0.1 : 1;
  return (
    <Character3D
      look="cartoon"
      face={{ eyeOpen: blink, surprise: turn * 0.7 * (1 - grin), smile: 0.35 + grin * 0.55, blush: 0.3 }}
      wardrobe={FRIEND_WARDROBE}
      colors={FRIEND_COLORS}
      t={t + 0.7}
      clips={[{ clip: "Sitting_Idle_Loop", at: 0 }]}
      bones={{
        Head: [0, -turn * 0.55 + point * 0.2, -turn * 0.08],
        upperarm_l: [point * 0.95, 0, -point * 0.2 + wave * 1.75],
        lowerarm_l: [point * 0.15 - wave * 1.05, 0, 0],
      }}
      position={[FRIEND_X, 0, 0]}
      scale={CHAR_SCALE}
    />
  );
};

/* ------------------------------- ruang rapat ------------------------------- */

const Meeting: React.FC<{ t: number }> = ({ t }) => {
  const cookie = 1 - pr(t, BEATS.snack + 0.1, 0.2);
  const water = 1 - 0.4 * pr(t, BEATS.drink + 0.2, 0.6);
  return (
    <group>
      {/* dinding abu-biru + lantai karpet */}
      <mesh position={[0, 3, -1.75]}>
        <planeGeometry args={[14, 8]} />
        <meshStandardMaterial color="#dfe6ee" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0, 1]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[14, 9]} />
        <meshStandardMaterial color="#6d7b8c" roughness={1} />
      </mesh>
      {/* papan tulis + grafik + stiker handle */}
      <group position={[-1.5, 3.1, -1.72]}>
        <mesh>
          <boxGeometry args={[1.8, 1.1, 0.04]} />
          <meshStandardMaterial color="#9aa4b2" />
        </mesh>
        <mesh position={[0, 0, 0.025]}>
          <planeGeometry args={[1.7, 1.0]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        {[0.15, 0.3, 0.22, 0.42].map((h, i) => (
          <mesh key={i} position={[-0.5 + i * 0.3, -0.35 + h / 2, 0.03]}>
            <planeGeometry args={[0.18, h]} />
            <meshStandardMaterial color={["#6ec6ff", "#3ecf8e", "#ffd84d", "#ff7eb6"][i]} />
          </mesh>
        ))}
      </group>
      <group position={[1.9, 3.3, -1.72]}>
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
      {/* kursi kantor */}
      {[0, FRIEND_X].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.78, -0.25]}>
            <boxGeometry args={[0.95, 0.12, 0.85]} />
            <meshStandardMaterial color="#2b2f3a" roughness={0.6} />
          </mesh>
          <mesh position={[0, 1.6, -0.72]}>
            <boxGeometry args={[0.9, 1.4, 0.12]} />
            <meshStandardMaterial color="#2b2f3a" roughness={0.6} />
          </mesh>
        </group>
      ))}
      {/* meja rapat */}
      <mesh position={[0.65, DESK_TOP - 0.03, DESK_Z]}>
        <boxGeometry args={[3.6, 0.06, 0.9]} />
        <meshStandardMaterial color="#e9e2d6" roughness={0.5} />
      </mesh>
      {[-1.0, 2.3].map((x) => (
        <mesh key={x} position={[x, (DESK_TOP - 0.06) / 2, DESK_Z]}>
          <boxGeometry args={[0.08, DESK_TOP - 0.06, 0.8]} />
          <meshStandardMaterial color="#9aa4b2" />
        </mesh>
      ))}
      {/* laptop si biru */}
      <group position={[-0.35, DESK_TOP, DESK_Z + 0.05]} rotation={[0, 0.25, 0]}>
        <mesh position={[0, 0.01, 0]}>
          <boxGeometry args={[0.55, 0.02, 0.38]} />
          <meshStandardMaterial color="#c9d1dc" metalness={0.4} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.2, -0.19]} rotation={[-0.25, 0, 0]}>
          <boxGeometry args={[0.55, 0.38, 0.02]} />
          <meshStandardMaterial color="#c9d1dc" metalness={0.4} roughness={0.3} />
        </mesh>
      </group>
      {/* piring kue (kue hilang setelah dimakan) + gelas air (berkurang) */}
      <group position={[0.4, DESK_TOP, DESK_Z + 0.1]}>
        <mesh position={[0, 0.012, 0]}>
          <cylinderGeometry args={[0.2, 0.17, 0.025, 24]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        {[-0.07, 0.07].map((x, i) => (
          <mesh key={x} position={[x, 0.04, 0]} scale={i === 0 ? cookie : 1}>
            <cylinderGeometry args={[0.065, 0.065, 0.03, 18]} />
            <meshStandardMaterial color="#c98a4b" />
          </mesh>
        ))}
      </group>
      <group position={[0.85, DESK_TOP, DESK_Z]}>
        <mesh position={[0, 0.12, 0]}>
          <cylinderGeometry args={[0.07, 0.06, 0.24, 20]} />
          <meshStandardMaterial color="#e6f6ff" transparent opacity={0.45} />
        </mesh>
        <mesh position={[0, 0.01 + 0.1 * water, 0]}>
          <cylinderGeometry args={[0.062, 0.058, 0.2 * water, 20]} />
          <meshStandardMaterial color="#6ec6ff" transparent opacity={0.7} />
        </mesh>
      </group>
      {/* laptop rekan */}
      <group position={[1.6, DESK_TOP, DESK_Z + 0.05]} rotation={[0, -0.25, 0]}>
        <mesh position={[0, 0.01, 0]}>
          <boxGeometry args={[0.55, 0.02, 0.38]} />
          <meshStandardMaterial color="#2b2f3a" />
        </mesh>
        <mesh position={[0, 0.2, -0.19]} rotation={[-0.25, 0, 0]}>
          <boxGeometry args={[0.55, 0.38, 0.02]} />
          <meshStandardMaterial color="#2b2f3a" />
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
export const faceScreen = (t: number) => toScreen(t, FACE);
export const bellyScreen = (t: number) => toScreen(t, BELLY);
export const friendFaceScreen = (t: number) => toScreen(t, [FACE[0] + FRIEND_X, FACE[1], FACE[2]]);


/* -------------------------------- scene ------------------------------- */

export const Scene3D: React.FC<{ width: number; height: number }> = ({ width, height }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cam = cameraAt(t);
  return (
    <ThreeCanvas width={width} height={height} camera={{ fov: FOV, position: [0, 2.6, 7.8] }}>
      <Camera pose={cam} />
      <ambientLight intensity={0.75} color="#f4f8ff" />
      <directionalLight position={[-3, 5, 4]} intensity={1.3} color="#ffffff" />
      <directionalLight position={[3, 3, 5]} intensity={0.6} color="#eef4ff" />
      <pointLight position={[0.6, 3.5, 2.2]} intensity={0.9} distance={7} color="#ffffff" />
      <Meeting t={t} />
      <SiBiru t={t} />
      <Friend t={t} />
    </ThreeCanvas>
  );
};
