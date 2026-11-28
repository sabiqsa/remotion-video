// Scene 3D "kenapa nyamuk lebih suka gigit kamu?" — si biru (rambut comma cokelat, hoodie navy, kacamata kotak) duduk di
// bangku teras malam bersama teman (rambut bowl, kaos oranye). Hook: nyamuk mengerubuti si biru → PLAK! →
// garuk-garuk, teman senyum santai + dorong kamera. p1: hembus napas (pipi menggembung), menunjuk panel.
// p2: cium ketiak sendiri → kaget. p3: keringetan → lap dahi. Tips: lega + jempol. Komen: si biru menunjuk
// tombol 1, teman tombol 2, lalu keduanya melambai. Gerak padat tapi diskret per ketukan; ekspresi simetris.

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
const WARDROBE: Wardrobe = { hair: "comma", outfit: "hoodie", accessories: ["glasses_square"] };
const COLORS = { shirt: "#2b3a6b", hair: "#4a2f1f", pants: "#3a3f4b", shoes: "#f4f4f4" };
/** teman pembanding: tidak digigit */
const FRIEND_WARDROBE: Wardrobe = { hair: "bowl", outfit: "tee", accessories: [] };
const FRIEND_COLORS = { shirt: "#ff9f43", hair: "#3b2a1f", pants: "#5a6b7d", skin: "#e8b48f" };
const FRIEND_X = 1.3;

type V3 = [number, number, number];
const FACE: V3 = [0.12, 2.32, 0.42];
/** lengan kanan si biru (layar kiri) tempat nyamuk hinggap */
export const ARM: V3 = [-0.42, 1.55, 0.55];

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



/** kepala mengikuti nyamuk berkeliling (kiri → kanan) sebelum hinggap */
const followAt = (t: number) => -0.35 * pr(t, BEATS.swarm + 0.1, 0.25) + 0.7 * pr(t, BEATS.swarm + 0.45, 0.3, EASE.inOut) - 0.35 * pr(t, BEATS.land, 0.2);
/** tangan kiri menepuk lengan kanan */
export const slapAt = (t: number) => hold(t, BEATS.slap - 0.12, BEATS.scratch - 0.05, 0.12, 0.15);
const armOutAt = (t: number) => hold(t, BEATS.land - 0.1, END("hook") - 0.15, 0.2, 0.25);
/** garuk: dua ayunan kecil lalu berhenti */
const scratchAt = (t: number) => hold(t, BEATS.scratch - 0.05, END("hook") - 0.15, 0.1, 0.2);
const scratchSwing = (t: number) => {
  const u = (t - BEATS.scratch) / 0.6;
  return u <= 0 || u >= 1 ? 0 : Math.sin(u * Math.PI * 4);
};
const breathAt = (t: number) => hold(t, BEATS.breath - 0.1, BEATS.breath + 0.6, 0.15, 0.2);
const pointAt = (t: number) => Math.max(hold(t, BEATS.radar - 0.1, BEATS.track + 0.2, 0.2, 0.25), hold(t, BEATS.teamA - 0.25, BEATS.teamB - 0.1, 0.2, 0.2));
/** p2: angkat lengan kiri, cium ketiak, lalu kaget */
const sniffAt = (t: number) => hold(t, BEATS.sniff - 0.15, BEATS.acid - 0.1, 0.25, 0.2);
const yuckAt = (t: number) => hold(t, BEATS.bacteria, BEATS.acid + 0.2, 0.1, 0.25);
/** p3: keringetan lalu lap dahi */
export const sweatAt = (t: number) => hold(t, BEATS.thermal, END("p3") - 0.1, 0.4, 0.2);
const wipeAt = (t: number) => hold(t, BEATS.wipe - 0.15, END("p3") - 0.1, 0.2, 0.2);
const reliefAt = (t: number) => pr(t, BEATS.t1, 0.4);
const thumbAt = (t: number) => hold(t, BEATS.t3 + 0.15, END("tips") - 0.1, 0.25, 0.2);
/** satu putaran kipas berdiri saat "kipas" */
const fanSpin = (t: number) => pr(t, BEATS.t3, 1.4, EASE.out) * Math.PI * 8;

/* ------------------------------- kamera ------------------------------- */

type Pose = { x: number; y: number; z: number; lx: number; ly: number; lz: number; fov: number };
const FOV = 66.6;
const P = (x: number, y: number, z: number, ly: number, lx = 0, lz = 0.3): Pose => ({ x, y, z, lx, ly, lz, fov: FOV });
const POSES: Record<SceneId, Pose> = {
  hook: P(0.55, 2.45, 5.7, 1.9, 0.55),
  // si biru di kanan layar, panel di kiri (teman di luar frame)
  p1: P(-0.9, 2.5, 5.4, 2.0, -0.9),
  p2: P(-0.9, 2.5, 5.4, 2.0, -0.9),
  p3: P(-0.9, 2.5, 5.4, 2.0, -0.9),
  tips: P(-0.9, 2.5, 5.4, 2.0, -0.9),
  komen: P(0.6, 2.55, 6.1, 2.0, 0.6),
};

/** whip-zoom ke si biru yang garuk-garuk; teman masih kelihatan di kanan */
const macroPose = (_target: ZoomTarget, t: number): Pose => {
  const d = 3.4 + 0.8 * (1 - pr(t, ZOOMS[0][0], 0.22, EASE.out));
  return { x: FACE[0] + 0.25, y: FACE[1] - 0.1, z: FACE[2] + d, lx: FACE[0] + 0.25, ly: FACE[1] - 0.6, lz: FACE[2], fov: FOV };
};

export const macroAt = (t: number) =>
  ZOOMS.reduce((m, [a, b]) => Math.max(m, Math.min(pr(t, a, 0.3, EASE.inOut), 1 - pr(t, b, 0.45, EASE.inOut))), 0);
const zoomTarget = (t: number) =>
  ZOOMS.reduce((best, cur) => (Math.abs(t - (cur[0] + cur[1]) / 2) < Math.abs(t - (best[0] + best[1]) / 2) ? cur : best))[2];

const SHAKES = [{ at: BEATS.slap, amp: 0.03 }, { at: BEATS.magnet, amp: 0.012 }];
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



/* --------------------------- si biru & teman --------------------------- */

const BLINKS = [0.5, 4.9, 9.6, 15.8, 19.6, 23.2];

/** frame pembuka: ekspresi sudah ekstrem sejak frame 0 (penghenti scroll), lalu kembali ke ekspresi naskah 0.4–0.65 dtk */
const HOOK_FACE: FaceState = { angry: 0.7, eyeOpen: 1 };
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
  const slap = punch(t, BEATS.slap, 0.35);
  const itch = scratchAt(t);
  const annoyed = hold(t, BEATS.swarm + 0.2, BEATS.slap, 0.2, 0.1);
  const breath = breathAt(t);
  const sniff = sniffAt(t);
  const yuck = yuckAt(t);
  const sweat = sweatAt(t);
  const relief = reliefAt(t);
  const curious = hold(t, S("p1"), S("tips"), 0.3, 0.2);
  return {
    eyeOpen: slap > 0.3 || yuck > 0.3 ? 0.1 : blink,
    shock: Math.max(yuck * 0.8, slap * 0.5),
    angry: Math.max(annoyed * 0.6, itch * 0.4),
    puff: breath,
    pain: Math.max(itch * 0.5, yuck * 0.4),
    frown: Math.max(annoyed * 0.5, sweat * 0.3),
    surprise: Math.max(curious * 0.25, sniff * 0.4),
    sweat: Math.max(sweat, itch * 0.4),
    smile: Math.max(relief * 0.9, curious * 0.3 * (1 - yuck) * (1 - sweat) * (1 - sniff)),
    blush: Math.max(0.25, itch * 0.5, sweat * 0.5),
  };
};

const SiBiru: React.FC<{ t: number }> = ({ t }) => {
  const slap = slapAt(t);
  const armOut = armOutAt(t);
  const scratch = scratchAt(t);
  const swing = scratchSwing(t);
  const breath = breathAt(t);
  const point = pointAt(t);
  const sniff = sniffAt(t);
  const yuck = yuckAt(t);
  const wipe = wipeAt(t);
  const thumb = thumbAt(t);
  const wave = hold(t, BEATS.teamB, END("komen") - 0.1, 0.3, 0.3);
  const land = SCENES.slice(1).reduce((m, sc) => m + punch(t, sc.start + 0.05, 0.3), 0);
  const jolt = punch(t, BEATS.slap, 0.3);

  const bones: BoneOverride = {
    spine_01: [land * 0.05 + breath * 0.06 - yuck * 0.1 - jolt * 0.08, 0, 0],
    spine_02: [scratch * 0.08 - yuck * 0.05, sniff * 0.15, 0],
    clavicle_l: [0, 0, sniff * 0.15],
    // kepala: ikuti nyamuk, lihat lengan, cium ketiak (menoleh kiri-bawah), mundur jijik
    Head: [scratch * 0.25 + breath * 0.1 + sniff * 0.25 - yuck * 0.2 - jolt * 0.1, followAt(t) - armOut * 0.2 * (1 - scratch) + sniff * 0.6 - point * 0.2, 0],
    // tangan kanan: diulur (dihinggapi) → menunjuk → lap dahi
    upperarm_r: [armOut * 0.7 + point * 0.95 + wipe * 1.5, 0, -point * 0.55 - wipe * 0.1],
    lowerarm_r: [armOut * 0.5 + point * 0.15 + wipe * 1.25, 0, 0],
    // tangan kiri: tepuk → garuk → angkat (ketiak) → jempol → melambai
    upperarm_l: [slap * 1.0 + scratch * 0.9 + thumb * 1.1, 0, slap * -0.2 + sniff * 1.5 + wave * 1.75 + thumb * 0.2],
    lowerarm_l: [slap * 0.9 + scratch * (0.8 + swing * 0.25) + thumb * 0.5 - wave * 1.05 - sniff * 0.6, 0, 0],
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

/** teman: santai, senyum melirik si biru, lalu menunjuk tombol 2 dan melambai */
const Friend: React.FC<{ t: number }> = ({ t }) => {
  const smug = hold(t, BEATS.swarm + 0.3, END("hook"), 0.3, 0.2);
  const point = hold(t, BEATS.teamB - 0.25, END("komen") - 0.7, 0.2, 0.2);
  const wave = hold(t, END("komen") - 0.9, END("komen") - 0.1, 0.25, 0.25);
  const laugh = [0, 0.3].reduce((m, d) => m + punch(t, BEATS.slap + 0.15 + d, 0.25), 0);
  const blink = [1.4, 7.2, 13.1, 21.0, 24.4].some((b) => Math.abs(t - b) < 0.05) ? 0.1 : 1;
  return (
    <Character3D
      look="cartoon"
      face={{ eyeOpen: laugh > 0.3 ? 0.15 : blink, smile: 0.5 + smug * 0.5, blush: 0.3 + laugh * 0.3 }}
      wardrobe={FRIEND_WARDROBE}
      colors={FRIEND_COLORS}
      t={t + 0.7}
      clips={[{ clip: "Sitting_Idle_Loop", at: 0 }]}
      bones={{
        spine_02: [-laugh * 0.08, 0, 0],
        Head: [-laugh * 0.12, -smug * 0.45 + point * 0.2, 0],
        upperarm_l: [point * 0.95, 0, -point * 0.2 + wave * 1.75],
        lowerarm_l: [point * 0.15 - wave * 1.05, 0, 0],
      }}
      position={[FRIEND_X, 0, 0]}
      scale={CHAR_SCALE}
    />
  );
};

/* ------------------------------- teras malam ------------------------------- */

const Porch: React.FC<{ t: number }> = ({ t }) => (
  <group>
    {/* dinding kayu gelap + jendela bercahaya + lantai ubin */}
    <mesh position={[0, 3, -1.75]}>
      <planeGeometry args={[14, 8]} />
      <meshStandardMaterial color="#4a3b33" roughness={0.95} />
    </mesh>
    {Array.from({ length: 12 }).map((_, i) => (
      <mesh key={i} position={[-5.5 + i, 3, -1.74]}>
        <planeGeometry args={[0.03, 8]} />
        <meshStandardMaterial color="#3a2e28" />
      </mesh>
    ))}
    <group position={[-1.6, 3.0, -1.72]}>
      <mesh>
        <boxGeometry args={[1.3, 1.1, 0.04]} />
        <meshStandardMaterial color="#2a211d" />
      </mesh>
      <mesh position={[0, 0, 0.025]}>
        <planeGeometry args={[1.15, 0.95]} />
        <meshStandardMaterial color="#ffcf7a" emissive="#ffb84d" emissiveIntensity={0.6} />
      </mesh>
      <mesh position={[0, 0, 0.03]}>
        <planeGeometry args={[0.04, 0.95]} />
        <meshStandardMaterial color="#2a211d" />
      </mesh>
    </group>
    {/* papan nama + stiker handle */}
    <group position={[1.9, 3.25, -1.72]}>
      <mesh>
        <boxGeometry args={[0.9, 0.5, 0.04]} />
        <meshStandardMaterial color="#c49a6c" />
      </mesh>
      <HandleDecal position={[0, -0.5, 0]} width={0.62} />
    </group>
    <mesh position={[0, 0, 1]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[14, 9]} />
      <meshStandardMaterial color="#8c7b6b" roughness={0.9} />
    </mesh>
    {/* lampu gantung */}
    <mesh position={[0.6, 4.3, 0.2]}>
      <cylinderGeometry args={[0.01, 0.01, 1.2, 6]} />
      <meshStandardMaterial color="#222" />
    </mesh>
    <mesh position={[0.6, 3.65, 0.2]}>
      <sphereGeometry args={[0.16, 18, 14]} />
      <meshStandardMaterial color="#fff2c4" emissive="#ffd98a" emissiveIntensity={1.4} />
    </mesh>
    {/* bangku panjang */}
    <mesh position={[0.65, 0.78, -0.25]}>
      <boxGeometry args={[3.4, 0.12, 0.85]} />
      <meshStandardMaterial color="#8a6545" roughness={0.6} />
    </mesh>
    <mesh position={[0.65, 1.55, -0.72]}>
      <boxGeometry args={[3.4, 1.3, 0.12]} />
      <meshStandardMaterial color="#8a6545" roughness={0.6} />
    </mesh>
    {[-0.9, 2.2].map((x) => (
      <mesh key={x} position={[x, 0.36, -0.25]}>
        <boxGeometry args={[0.1, 0.72, 0.75]} />
        <meshStandardMaterial color="#6b4c33" />
      </mesh>
    ))}
    {/* kipas berdiri di kiri (berputar sekali saat "kipas") */}
    <group position={[-2.35, 0, 0.1]} rotation={[0, 0.6, 0]}>
      <mesh position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.22, 0.26, 0.06, 20]} />
        <meshStandardMaterial color="#e8e8e8" />
      </mesh>
      <mesh position={[0, 0.75, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 1.5, 8]} />
        <meshStandardMaterial color="#e8e8e8" />
      </mesh>
      <group position={[0, 1.55, 0.08]} rotation={[0, 0, fanSpin(t)]}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} rotation={[0, 0, (i / 3) * Math.PI * 2]}>
            <boxGeometry args={[0.09, 0.5, 0.01]} />
            <meshStandardMaterial color="#6ec6ff" />
          </mesh>
        ))}
      </group>
      <mesh position={[0, 1.55, 0.07]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.3, 0.015, 6, 28]} />
        <meshStandardMaterial color="#e8e8e8" />
      </mesh>
    </group>
    {/* pot tanaman kanan */}
    <group position={[2.55, 0, 0.3]}>
      <mesh position={[0, 0.3, 0]}>
        <cylinderGeometry args={[0.25, 0.2, 0.6, 18]} />
        <meshStandardMaterial color="#c8683f" />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[Math.cos(i * 1.6) * 0.12, 0.95, Math.sin(i * 1.6) * 0.12]} rotation={[Math.cos(i * 1.6) * 0.4, 0, Math.sin(i * 1.6) * 0.4]} scale={[0.5, 1.4, 0.5]}>
          <sphereGeometry args={[0.22, 12, 10]} />
          <meshStandardMaterial color="#3f7d3a" />
        </mesh>
      ))}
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
export const armScreen = (t: number) => toScreen(t, ARM);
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
      <ambientLight intensity={0.62} color="#c9d4ff" />
      <directionalLight position={[-3, 5, 4]} intensity={0.9} color="#dfe6ff" />
      <pointLight position={[0.6, 3.5, 0.9]} intensity={3.2} distance={7} color="#ffd98a" />
      <pointLight position={[0.6, 2.5, 3.5]} intensity={1.2} distance={8} color="#fff1e0" />
      <Porch t={t} />
      <SiBiru t={t} />
      <Friend t={t} />
    </ThreeCanvas>
  );
};
