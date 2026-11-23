// Scene 3D "kenapa kentut bisa bau?" — si biru (rambut side merah bata, jaket merah, topi) duduk di sofa
// ruang tengah: meja kopi berisi piring telur rebus + brokoli, remote TV, pot tanaman. Hook: "pret!" di frame
// awal → tersentak kecil, tutup hidung, mata merem, tanaman layu sekali + dorong kamera. p1–p3: karakter di
// kanan, panel di kiri; p3 melirik piringnya. Tips: lega lalu serius saat "cek dokter". Komen: melambai.
// Gerak diskret per ketukan.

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
const WARDROBE: Wardrobe = { hair: "side", outfit: "jacket", accessories: ["cap"] };
const COLORS = { shirt: "#e5484d", hair: "#9c4a2f", pants: "#2b2f3a", collar: "#f4f4f4" };

type V3 = [number, number, number];
const FACE: V3 = [0.12, 2.32, 0.42];
/** tangan kanan (layar kiri) saat menutup hidung */
export const HAND: V3 = [-0.32, 2.05, 0.75];
/** pantat di sofa (asal awan "pret") */
export const SEAT: V3 = [0.15, 0.95, 0.05];
const TABLE_Z = 1.35;
const TABLE_TOP = 0.55;
/** pot tanaman (layu saat hook) */
export const PLANT: V3 = [0.98, 0, 1.0];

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

/** tersentak kecil sekali saat "pret!" */
export const jumpAt = (t: number) => punch(t, BEATS.pret, 0.3);
/** menoleh curiga kiri → kanan → depan (radian, Y kepala) */
const glanceAt = (t: number) =>
  -0.4 * pr(t, BEATS.lookL - 0.05, 0.15) + 0.8 * pr(t, BEATS.lookR - 0.05, 0.18, EASE.inOut) - 0.4 * pr(t, BEATS.fan - 0.15, 0.2);
/** kipas-kipas: tangan naik, dua ayunan, lalu pindah menutup muka */
export const fanAt = (t: number) => hold(t, BEATS.fan - 0.1, BEATS.nose - 0.05, 0.15, 0.15);
const fanSwing = (t: number) => {
  const u = (t - BEATS.fan) / 0.64;
  return u <= 0 || u >= 1 ? 0 : Math.sin(u * Math.PI * 4) * (1 - u * 0.3);
};
/** tangan kanan menutup muka sampai akhir hook */
export const noseAt = (t: number) => hold(t, BEATS.nose, END("hook") - 0.15, 0.2, 0.25);
/** tanaman layu (sekali, memantul, lalu tetap layu) */
export const wiltAt = (t: number) => pr(t, BEATS.wilt, 0.5, EASE.back);
const reliefAt = (t: number) => pr(t, BEATS.normal, 0.4);
/** menunjuk panel (layar kiri) */
const pointAt = (t: number) =>
  Math.max(hold(t, BEATS.point - 0.1, BEATS.stink + 0.6, 0.2, 0.3), hold(t, BEATS.teamA - 0.25, BEATS.teamB - 0.1, 0.2, 0.2));
/** mundur jijik saat telur busuk */
const recoilAt = (t: number) => hold(t, BEATS.egg - 0.05, END("p2") - 0.1, 0.15, 0.3);
/** p3: condong mencium piring lalu tersentak mundur di "bawang" */
const sniffAt = (t: number) => hold(t, BEATS.sniff - 0.2, BEATS.f4, 0.3, 0.12);
const yuckAt = (t: number) => hold(t, BEATS.f4, END("p3") - 0.1, 0.1, 0.25);
/** jempol saat "normal" */
const thumbAt = (t: number) => hold(t, BEATS.normal - 0.05, BEATS.doctor - 0.1, 0.25, 0.25);

/* ------------------------------- kamera ------------------------------- */

type Pose = { x: number; y: number; z: number; lx: number; ly: number; lz: number; fov: number };
const FOV = 66.6;
const P = (x: number, y: number, z: number, ly: number, lx = 0, lz = 0.3): Pose => ({ x, y, z, lx, ly, lz, fov: FOV });
const POSES: Record<SceneId, Pose> = {
  hook: P(-0.25, 2.4, 5.2, 1.85),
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
  // dorongan kecil: sofa & tanaman layu tetap terlihat
  const d = 3.2 + 0.6 * (1 - pr(t, ZOOMS[0][0], 0.35, EASE.out));
  const cx = (HAND[0] + FACE[0]) / 2;
  const cy = (HAND[1] + FACE[1]) / 2;
  return { x: cx + 0.05, y: cy + 0.1, z: FACE[2] + d, lx: cx, ly: cy - 0.45, lz: FACE[2], fov: FOV };
};

export const macroAt = (t: number) =>
  ZOOMS.reduce((m, [a, b]) => Math.max(m, Math.min(pr(t, a, 0.3, EASE.inOut), 1 - pr(t, b, 0.45, EASE.inOut))), 0);
const zoomTarget = (t: number) =>
  ZOOMS.reduce((best, cur) => (Math.abs(t - (cur[0] + cur[1]) / 2) < Math.abs(t - (best[0] + best[1]) / 2) ? cur : best))[2];

const SHAKES = [{ at: BEATS.pret, amp: 0.03 }];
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

/* --------------------------- si biru (ekspresi) --------------------------- */

const BLINKS = [4.9, 9.2, 13.6, 18.4, 23.0];

const faceAt = (t: number): FaceState => {
  const blink = BLINKS.some((b) => Math.abs(t - b) < 0.05) ? 0.1 : 1;
  const jump = jumpAt(t);
  const nose = noseAt(t);
  const fan = fanAt(t);
  const relief = reliefAt(t);
  const curious = hold(t, S("p1"), S("tips"), 0.3, 0.2);
  const recoil = recoilAt(t);
  const sniff = sniffAt(t);
  const yuck = yuckAt(t);
  const serious = hold(t, BEATS.doctor - 0.1, END("tips") - 0.05, 0.2, 0.25);
  const sus = hold(t, BEATS.lookL - 0.05, BEATS.fan, 0.1, 0.2);
  const ew = Math.max(nose, fan * 0.8, recoil, yuck);
  return {
    eyeOpen: nose > 0.3 || yuck > 0.3 ? 0.08 : jump > 0.2 || sniff > 0.3 ? 1 : sus > 0.3 ? 0.55 : blink,
    shock: Math.max(jump * 0.9, yuck * 0.6),
    surprise: Math.max(jump, curious * 0.25, sniff * 0.5),
    pain: ew * 0.7,
    frown: Math.max(ew * 0.5, sus * 0.6),
    sad: serious * 0.3,
    sweat: Math.max(ew * 0.5, sus * 0.4),
    smile: Math.max(relief * 0.9 * (1 - serious), curious * 0.3 * (1 - ew) * (1 - sniff)),
    blush: Math.max(0.25, ew * 0.7, sniff * 0.4),
  };
};

const SiBiru: React.FC<{ t: number }> = ({ t }) => {
  const jump = jumpAt(t);
  const nose = noseAt(t);
  const fan = fanAt(t);
  const swing = fanSwing(t);
  const point = pointAt(t);
  const recoil = recoilAt(t);
  const sniff = sniffAt(t);
  const yuck = yuckAt(t);
  const thumb = thumbAt(t);
  const nod = punch(t, BEATS.doctor + 0.1, 0.35);
  const wave = hold(t, BEATS.teamB, END("komen") - 0.1, 0.3, 0.3);
  const glance = glanceAt(t);
  // denyut kecil di tiap pergantian scene (badan ikut "mendarat")
  const land = SCENES.slice(1).reduce((m, sc) => m + punch(t, sc.start + 0.05, 0.3), 0);
  const lean = sniff * 0.18 - recoil * 0.22 - yuck * 0.25;

  const bones: BoneOverride = {
    spine_01: [-jump * 0.14 + lean * 0.6 + land * 0.05, 0, 0],
    spine_02: [-jump * 0.06 - nose * 0.04 + lean * 0.4, 0, 0],
    clavicle_l: [0, 0, jump * 0.25 + yuck * 0.2],
    clavicle_r: [0, 0, -jump * 0.25 - yuck * 0.2],
    // kepala: menoleh curiga, mundur dari bau, menunduk mencium piring, angguk serius
    Head: [-jump * 0.1 - nose * 0.08 + sniff * 0.18 - recoil * 0.12 - yuck * 0.15 + nod * 0.18, glance + sniff * 0.2 - recoil * 0.25, 0],
    // tangan kanan: kipas-kipas → tutup muka → menunjuk panel/tombol
    upperarm_r: [nose * 1.2 + fan * 1.0 + point * 0.95, 0, -nose * 0.15 - fan * 0.25 - point * 0.55],
    lowerarm_r: [nose * 0.75 + fan * 0.65 + point * 0.15, 0, swing * 0.45],
    // tangan kiri: jempol (naik ke depan) → melambai
    upperarm_l: [thumb * 1.1, 0, wave * 1.75 + thumb * 0.2],
    lowerarm_l: [-wave * 1.05 + thumb * 0.5, 0, 0],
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
        { clip: "Sitting_Talking_Loop", at: S("tips"), fade: 0.3 },
      ]}
      bones={bones}
      position={[0, 0, 0]}
      scale={CHAR_SCALE}
    />
  );
};

/* ------------------------------- ruang tengah ------------------------------- */

const Plant: React.FC<{ t: number }> = ({ t }) => {
  const w = wiltAt(t);
  return (
    <group position={PLANT}>
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.2, 0.15, 0.5, 20]} />
        <meshStandardMaterial color="#c8683f" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.85, 0]}>
        <cylinderGeometry args={[0.02, 0.025, 0.7, 8]} />
        <meshStandardMaterial color="#3f7d3a" />
      </mesh>
      {/* daun: terkulai turun saat layu */}
      {[0, 1, 2, 3, 4].map((i) => {
        const ang = (i / 5) * Math.PI * 2;
        return (
          <group key={i} position={[0, 1.1 + (i % 2) * 0.12, 0]} rotation={[0, ang, 0]}>
            <group rotation={[0, 0, 0.5 - w * 1.9]}>
              <mesh position={[0.28, 0, 0]} scale={[1, 0.3, 0.6]}>
                <sphereGeometry args={[0.28, 14, 10]} />
                <meshStandardMaterial color={w > 0.5 ? "#7c8f3a" : "#4caf50"} roughness={0.7} />
              </mesh>
            </group>
          </group>
        );
      })}
    </group>
  );
};

const LivingRoom: React.FC<{ t: number }> = ({ t }) => (
  <group>
    {/* dinding hijau mint pucat + lantai kayu */}
    <mesh position={[0, 3, -1.75]}>
      <planeGeometry args={[14, 8]} />
      <meshStandardMaterial color="#d6ece4" roughness={0.95} />
    </mesh>
    <mesh position={[0, 0, 1]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[14, 9]} />
      <meshStandardMaterial color="#b98a5e" roughness={0.85} />
    </mesh>
    {/* karpet */}
    <mesh position={[0, 0.005, 1.2]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[3.2, 1.8]} />
      <meshStandardMaterial color="#f2e3c6" roughness={1} />
    </mesh>
    {/* bingkai foto + stiker handle */}
    <group position={[1.35, 3.2, -1.72]}>
      <mesh>
        <boxGeometry args={[0.8, 0.6, 0.04]} />
        <meshStandardMaterial color="#6b4c33" />
      </mesh>
      <mesh position={[0, 0, 0.025]}>
        <planeGeometry args={[0.68, 0.48]} />
        <meshStandardMaterial color="#ffd84d" />
      </mesh>
      <mesh position={[0.1, -0.05, 0.03]}>
        <circleGeometry args={[0.12, 20]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <HandleDecal position={[0, -0.55, 0]} width={0.62} />
    </group>
    {/* sofa: dudukan, sandaran, lengan */}
    <mesh position={[0, 0.55, -0.3]}>
      <boxGeometry args={[2.6, 0.5, 1.0]} />
      <meshStandardMaterial color="#2f6f73" roughness={0.9} />
    </mesh>
    <mesh position={[0, 0.83, -0.25]}>
      <boxGeometry args={[2.2, 0.1, 0.9]} />
      <meshStandardMaterial color="#3a8287" roughness={0.9} />
    </mesh>
    <mesh position={[0, 1.4, -0.75]}>
      <boxGeometry args={[2.6, 1.2, 0.3]} />
      <meshStandardMaterial color="#2f6f73" roughness={0.9} />
    </mesh>
    {[-1.2, 1.2].map((x) => (
      <mesh key={x} position={[x, 0.98, -0.3]}>
        <boxGeometry args={[0.25, 0.4, 1.0]} />
        <meshStandardMaterial color="#285f63" roughness={0.9} />
      </mesh>
    ))}
    {/* bantal kuning */}
    <mesh position={[0.85, 1.15, -0.5]} rotation={[0.2, -0.3, 0.1]}>
      <boxGeometry args={[0.45, 0.45, 0.14]} />
      <meshStandardMaterial color="#ffd400" roughness={0.9} />
    </mesh>
    {/* meja kopi */}
    <mesh position={[0, TABLE_TOP - 0.03, TABLE_Z]}>
      <boxGeometry args={[1.8, 0.06, 0.8]} />
      <meshStandardMaterial color="#e8d3b0" roughness={0.6} />
    </mesh>
    {[
      [-0.8, -0.32],
      [0.8, -0.32],
      [-0.8, 0.32],
      [0.8, 0.32],
    ].map(([x, z]) => (
      <mesh key={`${x}${z}`} position={[x, (TABLE_TOP - 0.06) / 2, TABLE_Z + z]}>
        <cylinderGeometry args={[0.035, 0.035, TABLE_TOP - 0.06, 8]} />
        <meshStandardMaterial color="#6b4c33" />
      </mesh>
    ))}
    {/* piring: telur rebus + brokoli */}
    <group position={[-0.35, TABLE_TOP, TABLE_Z]}>
      <mesh position={[0, 0.012, 0]}>
        <cylinderGeometry args={[0.26, 0.22, 0.025, 28]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      {[-0.1, 0.05].map((x, i) => (
        <group key={x} position={[x, 0.05, i * 0.08 - 0.03]}>
          <mesh scale={[1, 0.6, 1.3]}>
            <sphereGeometry args={[0.07, 16, 10]} />
            <meshStandardMaterial color="#fffaf0" />
          </mesh>
          <mesh position={[0, 0.035, 0]} scale={[1, 0.4, 1]}>
            <sphereGeometry args={[0.035, 12, 8]} />
            <meshStandardMaterial color="#ffc21a" />
          </mesh>
        </group>
      ))}
      <group position={[0.14, 0.03, -0.02]}>
        <mesh position={[0, 0.04, 0]}>
          <cylinderGeometry args={[0.018, 0.024, 0.09, 8]} />
          <meshStandardMaterial color="#8bc34a" />
        </mesh>
        {[
          [0, 0.11, 0],
          [0.05, 0.09, 0.02],
          [-0.05, 0.09, 0.02],
          [0, 0.09, -0.05],
        ].map((q, i) => (
          <mesh key={i} position={q as V3}>
            <sphereGeometry args={[0.045, 12, 10]} />
            <meshStandardMaterial color="#2e7d32" roughness={0.9} />
          </mesh>
        ))}
      </group>
    </group>
    {/* remote TV */}
    <mesh position={[0.45, TABLE_TOP + 0.015, TABLE_Z + 0.1]} rotation={[0, 0.4, 0]}>
      <boxGeometry args={[0.08, 0.03, 0.3]} />
      <meshStandardMaterial color="#1b1b1f" />
    </mesh>
    <Plant t={t} />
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
/** tangan kiri (layar kanan) saat jempol */
export const thumbScreen = (t: number) => toScreen(t, [0.55, 1.75, 0.75]);
export const seatScreen = (t: number) => toScreen(t, SEAT);
export const plantScreen = (t: number) => toScreen(t, [PLANT[0], 1.2, PLANT[2]]);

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
      <LivingRoom t={t} />
      <SiBiru t={t} />
    </ThreeCanvas>
  );
};
