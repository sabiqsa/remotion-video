// Scene 3D "kenapa menguap bisa nular?" — si biru (rambut spiky cokelat, hoodie abu) nonton TV malam bertiga
// di sofa: teman A (ponytail hitam, kaos merah bata) di kiri, teman B (side pirang, kaos hijau) di kanan.
// Hook: rantai menguap A → si biru (zoom) → B, tiap menguap kedua tangan meregang ke atas (simetris). p1: si biru
// menunjuk panel. p2: si biru & A saling lirik senyum. p3: menguap kecil. Tips: kedua tangan tutup mulut menahan
// → gagal menguap. Komen: bertiga menunjuk & melambai. Gerak diskret per ketukan; pose simetris.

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
import { BEATS, PUNCHES, YAWNS, ZoomTarget, ZOOMS } from "./beats";
import { END, sceneById, SceneId, SCENES } from "./script";

const CHAR_SCALE = 1.75;
/** variasi gaya per video (lihat out/Nov-Week-4-2026/karakter.txt) */
const WARDROBE: Wardrobe = { hair: "spiky", outfit: "hoodie", accessories: [] };
const COLORS = { shirt: "#9aa4b2", hair: "#6b3f22", pants: "#2b2f3a" };
/** teman (berambut, beda gaya dari si biru) */
const FRIENDS: { x: number; wardrobe: Wardrobe; colors: Record<string, string>; yawn: number; offset: number }[] = [
  { x: -1.35, wardrobe: { hair: "ponytail", outfit: "tee", accessories: [] }, colors: { shirt: "#c0563a", hair: "#1e1a18", pants: "#3a3f4b", skin: "#d9a27a" }, yawn: 0, offset: 0.4 },
  { x: 1.35, wardrobe: { hair: "side", outfit: "tee", accessories: [] }, colors: { shirt: "#3ecf8e", hair: "#e8c15a", pants: "#2b3a55", skin: "#f0c7a0" }, yawn: 2, offset: 1.1 },
];

type V3 = [number, number, number];
const FACE: V3 = [0.12, 2.32, 0.42];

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




/** menguap: wajah + kedua tangan meregang ke atas (simetris), ±1 dtk */
const yawnAt = (t: number, at: number) => hold(t, at, at + 0.95, 0.25, 0.35);
const meYawn = (t: number) => Math.max(yawnAt(t, BEATS.yawnMe), hold(t, BEATS.miniYawn, BEATS.miniYawn + 0.7, 0.2, 0.25) * 0.6, hold(t, BEATS.fail, END("tips") - 0.05, 0.2, 0.15));
const pointAt = (t: number) => Math.max(hold(t, BEATS.see - 0.1, BEATS.copy + 0.3, 0.2, 0.25), hold(t, BEATS.teamA - 0.25, BEATS.teamB - 0.1, 0.2, 0.2));
/** p2: saling lirik dengan teman A (kiri) */
const glanceAt = (t: number) => hold(t, BEATS.friend - 0.3, END("p2") - 0.1, 0.25, 0.25);
/** tips: kedua tangan menutup mulut menahan menguap */
const coverAt = (t: number) => hold(t, BEATS.hold - 0.1, BEATS.fail, 0.2, 0.15);
const strain = (t: number) => [0, 0.5, 1.0, 1.5].reduce((m, d) => m + punch(t, BEATS.hold + 0.3 + d, 0.25), 0) * coverAt(t);
const reliefAt = (t: number) => hold(t, BEATS.drop, END("p3"), 0.4, 0.2);

/* ------------------------------- kamera ------------------------------- */

type Pose = { x: number; y: number; z: number; lx: number; ly: number; lz: number; fov: number };
const FOV = 66.6;
const P = (x: number, y: number, z: number, ly: number, lx = 0, lz = 0.3): Pose => ({ x, y, z, lx, ly, lz, fov: FOV });
const POSES: Record<SceneId, Pose> = {
  hook: P(0, 2.55, 6.4, 1.95, 0),
  // si biru di kanan layar, panel di kiri
  p1: P(-0.9, 2.5, 5.4, 2.0, -0.9),
  p2: P(-0.9, 2.5, 5.4, 2.0, -0.9),
  p3: P(-0.9, 2.5, 5.4, 2.0, -0.9),
  tips: P(-0.9, 2.5, 5.4, 2.0, -0.9),
  komen: P(0, 2.6, 6.6, 2.0, 0),
};

/** whip-zoom ke si biru saat ikut menguap */
const macroPose = (_target: ZoomTarget, t: number): Pose => {
  const d = 3.3 + 0.9 * (1 - pr(t, ZOOMS[0][0], 0.22, EASE.out));
  return { x: FACE[0], y: FACE[1] - 0.05, z: FACE[2] + d, lx: FACE[0], ly: FACE[1] - 0.5, lz: FACE[2], fov: FOV };
};

export const macroAt = (t: number) =>
  ZOOMS.reduce((m, [a, b]) => Math.max(m, Math.min(pr(t, a, 0.3, EASE.inOut), 1 - pr(t, b, 0.45, EASE.inOut))), 0);
const zoomTarget = (t: number) =>
  ZOOMS.reduce((best, cur) => (Math.abs(t - (cur[0] + cur[1]) / 2) < Math.abs(t - (best[0] + best[1]) / 2) ? cur : best))[2];

const SHAKES = [{ at: BEATS.fail, amp: 0.02 }];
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
  pose = lerpPose(pose, hookClose([FACE[0] + FRIENDS[0].x, FACE[1], FACE[2]] as V3), 1 - pr(t, 0.5, 0.4, EASE.inOut));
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

const BLINKS = [4.9, 9.1, 13.3, 20.2, 23.6];

/** pose regangan menguap (simetris: nilai sama, sisi dicerminkan lewat tanda Z) */
const stretchBones = (k: number): BoneOverride => ({
  spine_02: [-k * 0.1, 0, 0],
  Head: [-k * 0.25, 0, 0],
  upperarm_r: [k * 0.3, 0, -k * 1.45],
  lowerarm_r: [0, 0, -k * 1.2],
  upperarm_l: [k * 0.3, 0, k * 1.45],
  lowerarm_l: [0, 0, k * 1.2],
});

const faceAt = (t: number): FaceState => {
  const blink = BLINKS.some((b) => Math.abs(t - b) < 0.05) ? 0.1 : 1;
  const yawn = meYawn(t);
  const cover = coverAt(t);
  const curious = hold(t, S("p1"), S("tips"), 0.3, 0.2);
  const glance = glanceAt(t);
  const relief = reliefAt(t);
  const sleepy = hold(t, 0, BEATS.yawnMe, 0.01, 0.2) * 0.5;
  return {
    eyeOpen: yawn > 0.3 ? 0.15 : cover > 0.3 ? 0.5 : blink * (1 - sleepy * 0.4),
    yawn,
    sleepy: Math.max(sleepy, yawn * 0.5),
    puff: cover * Math.min(1, 0.4 + strain(t) * 0.6),
    surprise: curious * 0.2,
    smile: Math.max(glance * 0.8, relief * 0.6, curious * 0.3 * (1 - yawn)),
    blush: 0.3 + cover * 0.4,
  };
};

const SiBiru: React.FC<{ t: number }> = ({ t }) => {
  const yawn = meYawn(t);
  const point = pointAt(t);
  const glance = glanceAt(t);
  const cover = coverAt(t);
  const wave = hold(t, BEATS.teamB, END("komen") - 0.1, 0.3, 0.3);
  const land = SCENES.slice(1).reduce((m, sc) => m + punch(t, sc.start + 0.05, 0.3), 0);
  const st = stretchBones(yawn * (1 - cover));
  const sum = (a?: [number, number, number], b?: [number, number, number]): [number, number, number] => [
    (a?.[0] ?? 0) + (b?.[0] ?? 0),
    (a?.[1] ?? 0) + (b?.[1] ?? 0),
    (a?.[2] ?? 0) + (b?.[2] ?? 0),
  ];

  const bones: BoneOverride = {
    spine_01: [land * 0.05 + strain(t) * 0.03, 0, 0],
    spine_02: st.spine_02,
    Head: sum(st.Head, [cover * 0.1, -point * 0.2 + glance * 0.45, 0]),
    // tangan kanan: menunjuk; kiri: melambai (FK). Tutup mulut lewat IK `reach` (dua telapak tepat di mulut, simetris)
    upperarm_r: sum(st.upperarm_r, [point * 0.95, 0, -point * 0.55]),
    lowerarm_r: sum(st.lowerarm_r, [point * 0.15, 0, 0]),
    upperarm_l: sum(st.upperarm_l, [0, 0, wave * 1.75 * (1 - cover)]),
    lowerarm_l: sum(st.lowerarm_l, [-wave * 1.05 * (1 - cover), 0, 0]),
  };
  const coverReach: ReachSpec = {
    r: { to: "mouth", w: cover, nudge: [-0.06, 0.01, 0], out: 0.12 },
    l: { to: "mouth", w: cover, nudge: [0.06, -0.01, 0], out: 0.24 },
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
        { clip: "Sitting_Talking_Loop", at: S("p1"), fade: 0.3 },
        { clip: "Sitting_Idle_Loop", at: S("p3"), fade: 0.3 },
      ]}
      bones={bones}
      reach={coverReach}
      position={[0, 0, 0]}
      scale={CHAR_SCALE}
    />
  );
};

const Friend: React.FC<{ t: number; i: number }> = ({ t, i }) => {
  const f = FRIENDS[i];
  const yawn = yawnAt(t, YAWNS[f.yawn]);
  const look = i === 0 ? glanceAt(t) : 0;
  const point = i === 1 ? hold(t, BEATS.teamB - 0.25, END("komen") - 0.7, 0.2, 0.2) : 0;
  const wave = hold(t, END("komen") - 0.9, END("komen") - 0.1, 0.25, 0.25);
  const blink = [1.4, 7.4, 12.6, 21.0, 24.4].some((b) => Math.abs(t - b + i * 0.3) < 0.05) ? 0.1 : 1;
  const st = stretchBones(yawn);
  return (
    <Character3D
      look="cartoon"
      face={{ eyeOpen: yawn > 0.3 ? 0.15 : blink, yawn, sleepy: 0.3 + yawn * 0.4, smile: look * 0.8 + 0.2, blush: 0.3 }}
      wardrobe={f.wardrobe}
      colors={f.colors}
      t={t + f.offset}
      clips={[{ clip: "Sitting_Idle_Loop", at: 0 }]}
      bones={{
        spine_02: st.spine_02,
        Head: [(st.Head?.[0] ?? 0), -look * 0.45 + point * 0.2, 0],
        upperarm_r: st.upperarm_r,
        lowerarm_r: st.lowerarm_r,
        upperarm_l: [(st.upperarm_l?.[0] ?? 0) + point * 0.95, 0, (st.upperarm_l?.[2] ?? 0) - point * 0.2 + wave * 1.75],
        lowerarm_l: [point * 0.15 - wave * 1.05, 0, st.lowerarm_l?.[2] ?? 0],
      }}
      position={[f.x, 0, 0]}
      scale={CHAR_SCALE}
    />
  );
};

/* ------------------------------- ruang tengah malam ------------------------------- */

const Room: React.FC = () => (
  <group>
    <mesh position={[0, 3, -1.75]}>
      <planeGeometry args={[14, 8]} />
      <meshStandardMaterial color="#3a3f66" roughness={0.95} />
    </mesh>
    <mesh position={[0, 0, 1]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[14, 9]} />
      <meshStandardMaterial color="#5a4a42" roughness={0.9} />
    </mesh>
    {/* jendela malam + bulan */}
    <group position={[-1.9, 3.2, -1.72]}>
      <mesh>
        <boxGeometry args={[1.3, 1.1, 0.04]} />
        <meshStandardMaterial color="#2a2440" />
      </mesh>
      <mesh position={[0, 0, 0.025]}>
        <planeGeometry args={[1.15, 0.95]} />
        <meshStandardMaterial color="#1c2140" />
      </mesh>
      <mesh position={[0.3, 0.2, 0.03]}>
        <circleGeometry args={[0.14, 24]} />
        <meshStandardMaterial color="#fff2c4" emissive="#fff2c4" emissiveIntensity={0.8} />
      </mesh>
    </group>
    {/* lampu dinding + stiker handle */}
    <group position={[1.9, 3.3, -1.72]}>
      <mesh>
        <boxGeometry args={[0.9, 0.5, 0.04]} />
        <meshStandardMaterial color="#c49a6c" />
      </mesh>
      <HandleDecal position={[0, -0.5, 0]} width={0.62} />
    </group>
    <mesh position={[2.6, 2.3, -1.6]}>
      <sphereGeometry args={[0.18, 18, 14]} />
      <meshStandardMaterial color="#ffd98a" emissive="#ffb84d" emissiveIntensity={1.2} />
    </mesh>
    {/* sofa panjang 3 dudukan */}
    <mesh position={[0, 0.55, -0.3]}>
      <boxGeometry args={[4.4, 0.5, 1.0]} />
      <meshStandardMaterial color="#6b4c8a" roughness={0.9} />
    </mesh>
    <mesh position={[0, 0.83, -0.25]}>
      <boxGeometry args={[4.0, 0.1, 0.9]} />
      <meshStandardMaterial color="#7a5a9c" roughness={0.9} />
    </mesh>
    <mesh position={[0, 1.4, -0.75]}>
      <boxGeometry args={[4.4, 1.2, 0.3]} />
      <meshStandardMaterial color="#6b4c8a" roughness={0.9} />
    </mesh>
    {[-2.1, 2.1].map((x) => (
      <mesh key={x} position={[x, 0.98, -0.3]}>
        <boxGeometry args={[0.25, 0.4, 1.0]} />
        <meshStandardMaterial color="#5c4078" roughness={0.9} />
      </mesh>
    ))}
    {/* meja kecil + mangkuk popcorn */}
    <mesh position={[0, 0.5, 1.4]}>
      <boxGeometry args={[1.4, 0.06, 0.6]} />
      <meshStandardMaterial color="#8a6545" />
    </mesh>
    <mesh position={[0.2, 0.62, 1.4]}>
      <sphereGeometry args={[0.18, 18, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
      <meshStandardMaterial color="#e5484d" side={THREE.DoubleSide} />
    </mesh>
    {[[0.15, 0.66, 1.4], [0.25, 0.68, 1.36], [0.2, 0.7, 1.44], [0.12, 0.65, 1.46]].map((q, i) => (
      <mesh key={i} position={q as V3}>
        <sphereGeometry args={[0.04, 8, 6]} />
        <meshStandardMaterial color="#fff6dc" />
      </mesh>
    ))}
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


export const friendFaceScreen = (t: number, i: number) => toScreen(t, [FACE[0] + FRIENDS[i].x, FACE[1], FACE[2]]);


/* -------------------------------- scene ------------------------------- */

export const Scene3D: React.FC<{ width: number; height: number }> = ({ width, height }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cam = cameraAt(t);
  return (
    <ThreeCanvas width={width} height={height} camera={{ fov: FOV, position: [0, 2.6, 7.8] }}>
      <Camera pose={cam} />
      <ambientLight intensity={0.5} color="#b9c4ff" />
      <directionalLight position={[-3, 5, 4]} intensity={0.6} color="#cfd8ff" />
      {/* cahaya TV kebiruan dari depan */}
      <pointLight position={[0, 2.2, 3.2]} intensity={2.6} distance={8} color="#8fd3ff" />
      <pointLight position={[2.6, 2.4, -1.2]} intensity={1.2} distance={5} color="#ffb84d" />
      <Room />
      <SiBiru t={t} />
      <Friend t={t} i={0} />
      <Friend t={t} i={1} />
    </ThreeCanvas>
  );
};
