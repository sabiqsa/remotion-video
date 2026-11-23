// Scene 3D "kenapa motong bawang bikin nangis?" — si biru (ponytail cokelat, baju chef putih, topi chef)
// BERDIRI di meja dapur: talenan + bawang bombai + pisau, mangkuk, kulkas kecil, kipas meja. Hook: potong 3×
// berirama → uap naik → air mata menyembur + dorong kamera. p1–p3: karakter di kanan, panel di kiri (memotong
// sekali, menunjuk, mundur kipas-kipas, mengucek mata). Tips: kulkas berembun, pisau berkilau, kipas berputar
// sekali. Komen: menunjuk tombol lalu melambai. Gerak padat tapi diskret per ketukan.

import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import React, { useLayoutEffect, useRef } from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import type { FaceState } from "../brand/cartoonBody";
import { BoneOverride, Character3D } from "../brand/Character3D";
import { HandleDecal } from "../brand/HandleDecal";
import type { Wardrobe } from "../brand/wardrobe";
import { EASE } from "../lib/motion";
import { BEATS, CHOPS, PUNCHES, ZoomTarget, ZOOMS } from "./beats";
import { END, sceneById, SceneId, SCENES } from "./script";

const CHAR_SCALE = 1.75;
/** variasi gaya per video (lihat out/Nov-Week-4-2026/karakter.txt) */
const WARDROBE: Wardrobe = { hair: "ponytail", outfit: "chef", accessories: ["chef_hat"] };
const COLORS = { hair: "#6b3f22", pants: "#2b2f3a" };

type V3 = [number, number, number];
const FACE: V3 = [0, 3.0, 0.38];
/** tangan kanan (layar kiri) di atas talenan */
export const HAND: V3 = [-0.4, 1.7, 0.85];
const COUNTER_Z = 0.95;
const COUNTER_TOP = 1.5;
/** bawang di talenan */
export const ONION: V3 = [-0.25, COUNTER_TOP + 0.12, COUNTER_Z + 0.05];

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
export const chopAt = (t: number) => CHOPS.reduce((m, c) => m + punch(t, c, 0.24), 0);
/** tangan memegang pisau di talenan (hook + p1) */
const knifeArmAt = (t: number) => Math.max(hold(t, 0, BEATS.cry - 0.05, 0.01, 0.15), hold(t, S("p1") + 0.1, BEATS.point - 0.05, 0.2, 0.2));
/** air mata menyembur (hook) & menetes (p3) */
export const cryAt = (t: number) => Math.max(hold(t, BEATS.cry, END("hook") - 0.1, 0.1, 0.2), hold(t, BEATS.pump, END("p3") - 0.1, 0.15, 0.2));
/** mengelap mata dengan lengan */
const wipeAt = (t: number) => Math.max(hold(t, BEATS.wipe - 0.1, END("hook") - 0.1, 0.15, 0.15), hold(t, BEATS.zap + 0.1, BEATS.flood - 0.1, 0.2, 0.2));
const pointAt = (t: number) => Math.max(hold(t, BEATS.point - 0.1, BEATS.crack + 0.25, 0.2, 0.25), hold(t, BEATS.teamA - 0.25, BEATS.teamB - 0.1, 0.2, 0.2));
/** p2: mundur dari talenan sambil kipas-kipas */
const recoilAt = (t: number) => hold(t, BEATS.fume - 0.05, END("p2") - 0.1, 0.2, 0.25);
const fanSwing = (t: number) => {
  const u = (t - BEATS.fume - 0.1) / 0.8;
  return u <= 0 || u >= 1 ? 0 : Math.sin(u * Math.PI * 4) * (1 - u * 0.3);
};
const reliefAt = (t: number) => pr(t, BEATS.t1, 0.4);
const thumbAt = (t: number) => hold(t, BEATS.t3 + 0.15, END("tips") - 0.1, 0.25, 0.2);
/** pintu kulkas terbuka sebentar saat "dinginkan" */
const fridgeAt = (t: number) => hold(t, BEATS.t1 - 0.1, BEATS.t1 + 1.0, 0.25, 0.3);
/** satu putaran kipas meja saat "kipas" (radian kumulatif, lalu berhenti) */
const fanSpin = (t: number) => pr(t, BEATS.t3, 1.4, EASE.out) * Math.PI * 8;

/* ------------------------------- kamera ------------------------------- */

type Pose = { x: number; y: number; z: number; lx: number; ly: number; lz: number; fov: number };
const FOV = 66.6;
const P = (x: number, y: number, z: number, ly: number, lx = 0, lz = 0.3): Pose => ({ x, y, z, lx, ly, lz, fov: FOV });
const POSES: Record<SceneId, Pose> = {
  hook: P(-0.1, 3.0, 5.6, 2.55),
  // karakter di kanan layar, panel di kiri
  p1: P(-0.95, 3.05, 5.9, 2.6, -0.95),
  p2: P(-0.95, 3.05, 5.9, 2.6, -0.95),
  p3: P(-0.95, 3.05, 5.9, 2.6, -0.95),
  // checklist di kiri, karakter di kanan
  tips: P(-0.95, 3.05, 5.9, 2.6, -0.95),
  komen: P(0, 3.05, 6.0, 2.6),
};

/** whip-zoom ke wajah menangis; talenan + bawang tetap terlihat di bawah */
const macroPose = (_target: ZoomTarget, t: number): Pose => {
  const d = 3.0 + 0.9 * (1 - pr(t, ZOOMS[0][0], 0.22, EASE.out));
  return { x: FACE[0] - 0.1, y: FACE[1] - 0.05, z: FACE[2] + d, lx: FACE[0] - 0.1, ly: FACE[1] - 0.55, lz: FACE[2], fov: FOV };
};

export const macroAt = (t: number) =>
  ZOOMS.reduce((m, [a, b]) => Math.max(m, Math.min(pr(t, a, 0.3, EASE.inOut), 1 - pr(t, b, 0.45, EASE.inOut))), 0);
const zoomTarget = (t: number) =>
  ZOOMS.reduce((best, cur) => (Math.abs(t - (cur[0] + cur[1]) / 2) < Math.abs(t - (best[0] + best[1]) / 2) ? cur : best))[2];

const SHAKES = [{ at: BEATS.chop3 + 0.12, amp: 0.012 }, { at: BEATS.cry, amp: 0.025 }, { at: BEATS.zap, amp: 0.015 }];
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

const BLINKS = [4.9, 9.4, 16.2, 19.6, 23.0];
/** kedip cepat 3× sebelum air mata menyembur */
const FAST_BLINKS = [0, 1, 2].map((i) => BEATS.blink + i * 0.09);

const faceAt = (t: number): FaceState => {
  const blink = [...BLINKS, ...FAST_BLINKS].some((b) => Math.abs(t - b) < 0.04) ? 0.1 : 1;
  const cry = cryAt(t);
  const gasy = hold(t, BEATS.gas, BEATS.cry, 0.15, 0.1);
  const recoil = recoilAt(t);
  const relief = reliefAt(t);
  const focus = hold(t, 0, BEATS.gas, 0.01, 0.15);
  const curious = hold(t, S("p1"), S("tips"), 0.3, 0.2);
  const zap = punch(t, BEATS.zap, 0.4);
  return {
    eyeOpen: cry > 0.3 ? 0.12 : zap > 0.3 ? 1 : gasy > 0.3 ? 0.5 : focus > 0.5 ? 0.7 : blink,
    sad: cry * 0.8,
    pain: Math.max(cry * 0.6, gasy * 0.5, recoil * 0.6),
    frown: Math.max(focus * 0.4, recoil * 0.5),
    shock: zap * 0.8,
    surprise: Math.max(zap, curious * 0.25),
    sweat: Math.max(recoil * 0.5, cry * 0.3),
    smile: Math.max(relief * 0.9, curious * 0.3 * (1 - recoil) * (1 - cry)),
    blush: Math.max(0.3, cry * 0.8),
  };
};

type Posed = NonNullable<React.ComponentProps<typeof Character3D>["onPosed"]>;

const SiBiru: React.FC<{ t: number; onPosed: Posed }> = ({ t, onPosed }) => {
  const chop = chopAt(t);
  const knife = knifeArmAt(t);
  const wipe = wipeAt(t);
  const point = pointAt(t);
  const recoil = recoilAt(t);
  const swing = fanSwing(t);
  const thumb = thumbAt(t);
  const cry = cryAt(t);
  const wave = hold(t, BEATS.teamB, END("komen") - 0.1, 0.3, 0.3);
  const land = SCENES.slice(1).reduce((m, sc) => m + punch(t, sc.start + 0.05, 0.3), 0);
  // isak: bahu naik-turun singkat tiap menangis (3 isakan, lalu berhenti)
  const sob = [0, 0.35, 0.7].reduce((m, d) => m + punch(t, BEATS.cry + 0.2 + d, 0.25), 0) * cry;
  const fan = recoil;

  const bones: BoneOverride = {
    spine_01: [0.12 * knife + land * 0.05 - recoil * 0.15, 0, 0],
    spine_02: [0.06 * knife - recoil * 0.08 + sob * 0.05, 0, 0],
    clavicle_l: [0, 0, sob * 0.2],
    clavicle_r: [0, 0, -sob * 0.2],
    // kepala: menunduk lihat talenan, mundur dari gas, menunduk sedih saat nangis
    Head: [0.2 * knife - recoil * 0.15 + cry * 0.1 - sob * 0.06, -point * 0.25, 0],
    // tangan kanan: memotong (naik-turun) → mengelap mata → menunjuk panel/tombol
    upperarm_r: [knife * (0.22 + chop * 0.3) + wipe * 1.3 + point * 0.95, 0, -point * 0.55 - wipe * 0.1],
    lowerarm_r: [knife * (0.75 + chop * 0.55) + wipe * 1.1 + point * 0.15, 0, 0],
    // tangan kiri: memegang bawang → kipas-kipas → jempol → melambai
    upperarm_l: [knife * 0.22 + fan * 1.0 + thumb * 1.1, 0, wave * 1.75 + fan * 0.25 + thumb * 0.2],
    lowerarm_l: [knife * 0.7 + fan * 0.65 + thumb * 0.5 - wave * 1.05, 0, swing * 0.45],
  };

  return (
    <Character3D
      look="cartoon"
      face={faceAt(t)}
      wardrobe={WARDROBE}
      colors={COLORS}
      t={t}
      clips={[
        { clip: "Idle_Loop", at: 0 },
        { clip: "Idle_Talking_Loop", at: S("p1"), fade: 0.3 },
        { clip: "Idle_Loop", at: S("p3"), fade: 0.3 },
        { clip: "Idle_Talking_Loop", at: S("tips"), fade: 0.3 },
      ]}
      bones={bones}
      position={[0, 0, 0]}
      scale={CHAR_SCALE}
      onPosed={onPosed}
    />
  );
};

/* ------------------------------- air mata 3D ------------------------------- */

const TEAR = "#6ec6ff";
const H0 = sceneById("hook").start;

/**
 * Air mata menempel tepat di mata (posisi grup diatur dari `onPosed` Character3D tiap frame).
 * Hook: aliran di pipi + tetes menyembur ke samping ala kartun. p3: aliran + tetes jatuh lurus.
 */
const TearSide: React.FC<{ t: number; side: number; groupRef: React.RefObject<THREE.Group | null> }> = ({ t, side, groupRef }) => {
  const k = cryAt(t);
  const hook = t < S("p1");
  const start = hook ? BEATS.cry : BEATS.pump;
  const len = (hook ? 0.32 : 0.42) * k;
  const drops: React.ReactNode[] = [];
  if (k > 0.01) {
    for (let e = start; e < t; e += 0.06) {
      const age = t - e;
      if (age > 0.5) continue;
      const r = ((e - H0) * 997) % 1;
      const pos: V3 = hook
        ? [side * (1.0 + r * 0.5) * age, 0.05 + 0.9 * age - 4.2 * age * age, 0.08 + 0.4 * age]
        : [side * 0.02, -len - 2.8 * age * age, 0.08];
      drops.push(
        <mesh key={e.toFixed(2)} position={pos} scale={[1, 1.3, 1]}>
          <sphereGeometry args={[hook ? 0.045 : 0.04, 12, 10]} />
          <meshStandardMaterial color={TEAR} emissive={TEAR} emissiveIntensity={0.35} transparent opacity={k * (1 - age / 0.5)} />
        </mesh>,
      );
    }
  }
  return (
    <group ref={groupRef}>
      {k > 0.01 && (
        <mesh position={[side * 0.01, -len / 2 - 0.04, 0.09]}>
          <capsuleGeometry args={[0.028, Math.max(0.001, len), 4, 10]} />
          <meshStandardMaterial color={TEAR} emissive={TEAR} emissiveIntensity={0.35} transparent opacity={0.9 * k} />
        </mesh>
      )}
      {drops}
    </group>
  );
};

/* ------------------------------- dapur ------------------------------- */

const Kitchen: React.FC<{ t: number }> = ({ t }) => {
  const chop = chopAt(t);
  const knife = knifeArmAt(t);
  const door = fridgeAt(t);
  const shine = punch(t, BEATS.t2 + 0.05, 0.5);
  // irisan bawang meloncat sekali tiap potongan
  const bits = CHOPS.slice(0, 3).map((c) => punch(t, c + 0.12, 0.35));
  return (
    <group>
      {/* dinding ubin + lantai */}
      <mesh position={[0, 3.5, -1.2]}>
        <planeGeometry args={[14, 9]} />
        <meshStandardMaterial color="#e8f1f2" roughness={0.9} />
      </mesh>
      {Array.from({ length: 9 }).map((_, i) => (
        <mesh key={`h${i}`} position={[0, 1.6 + i * 0.32, -1.19]}>
          <planeGeometry args={[14, 0.015]} />
          <meshStandardMaterial color="#c9d8db" />
        </mesh>
      ))}
      <mesh position={[0, 0, 1]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[14, 9]} />
        <meshStandardMaterial color="#9c7a5b" roughness={0.85} />
      </mesh>
      {/* lemari atas */}
      <mesh position={[0.2, 4.55, -0.95]}>
        <boxGeometry args={[3.4, 0.9, 0.5]} />
        <meshStandardMaterial color="#6fb7a8" roughness={0.7} />
      </mesh>
      {/* meja dapur */}
      <mesh position={[0, COUNTER_TOP / 2, COUNTER_Z]}>
        <boxGeometry args={[3.2, COUNTER_TOP - 0.06, 0.8]} />
        <meshStandardMaterial color="#6fb7a8" roughness={0.7} />
      </mesh>
      <mesh position={[0, COUNTER_TOP - 0.03, COUNTER_Z]}>
        <boxGeometry args={[3.3, 0.06, 0.86]} />
        <meshStandardMaterial color="#f4efe6" roughness={0.5} />
      </mesh>
      <HandleDecal position={[0.75, COUNTER_TOP - 0.35, COUNTER_Z + 0.41]} width={0.7} />
      {/* talenan */}
      <mesh position={[-0.3, COUNTER_TOP + 0.02, COUNTER_Z + 0.05]}>
        <boxGeometry args={[0.8, 0.04, 0.5]} />
        <meshStandardMaterial color="#d9a066" roughness={0.6} />
      </mesh>
      {/* bawang bombai (setengah) + irisan */}
      <group position={ONION}>
        <mesh position={[0.08, 0, 0]} scale={[1, 0.85, 1]}>
          <sphereGeometry args={[0.13, 20, 14, 0, Math.PI]} />
          <meshStandardMaterial color="#a8577a" roughness={0.6} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0.08, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <circleGeometry args={[0.125, 20]} />
          <meshStandardMaterial color="#f3e1ee" />
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[-0.08 - i * 0.07, 0.1 * bits[i] - 0.06, (i - 1) * 0.06]} rotation={[0, 0, bits[i] * 0.8]}>
            <boxGeometry args={[0.035, 0.12, 0.16]} />
            <meshStandardMaterial color="#f3e1ee" />
          </mesh>
        ))}
      </group>
      {/* pisau: ikut naik-turun dengan tangan saat memotong */}
      <group position={[-0.55, COUNTER_TOP + 0.05 + 0.25 * chop * knife, COUNTER_Z + 0.08]} rotation={[0, 0.3, 0.15 * chop * knife]}>
        <mesh position={[0.15, 0, 0]}>
          <boxGeometry args={[0.32, 0.07, 0.012]} />
          <meshStandardMaterial color={shine > 0.1 ? "#ffffff" : "#c9d1dc"} metalness={0.6} roughness={0.2} emissive="#ffffff" emissiveIntensity={shine * 0.8} />
        </mesh>
        <mesh position={[-0.08, 0, 0]}>
          <boxGeometry args={[0.16, 0.045, 0.035]} />
          <meshStandardMaterial color="#2b2f3a" />
        </mesh>
      </group>
      {/* mangkuk */}
      <mesh position={[0.45, COUNTER_TOP + 0.08, COUNTER_Z]}>
        <sphereGeometry args={[0.16, 20, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
        <meshStandardMaterial color="#ffd84d" side={THREE.DoubleSide} />
      </mesh>
      {/* kipas meja */}
      <group position={[1.15, COUNTER_TOP, COUNTER_Z - 0.05]} rotation={[0, -0.5, 0]}>
        <mesh position={[0, 0.03, 0]}>
          <cylinderGeometry args={[0.13, 0.15, 0.06, 20]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0, 0.25, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 0.4, 8]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        <group position={[0, 0.5, 0.05]} rotation={[0, 0, fanSpin(t)]}>
          {[0, 1, 2].map((i) => (
            <mesh key={i} rotation={[0, 0, (i / 3) * Math.PI * 2]} position={[0, 0, 0]}>
              <boxGeometry args={[0.06, 0.34, 0.01]} />
              <meshStandardMaterial color="#6ec6ff" />
            </mesh>
          ))}
        </group>
        <mesh position={[0, 0.5, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.2, 0.012, 6, 28]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
      </group>
      {/* kulkas kecil di kiri: pintu terbuka sebentar saat "dinginkan" */}
      <group position={[-2.0, 0, 0.2]}>
        <mesh position={[0, 1.2, 0]}>
          <boxGeometry args={[1.0, 2.4, 0.9]} />
          <meshStandardMaterial color="#f7f7f7" roughness={0.4} />
        </mesh>
        <group position={[0.5, 1.2, 0.46]} rotation={[0, door * 1.2, 0]}>
          <mesh position={[-0.5, 0, 0.02]}>
            <boxGeometry args={[1.0, 2.36, 0.05]} />
            <meshStandardMaterial color="#eaeaea" roughness={0.4} />
          </mesh>
          <mesh position={[-0.9, 0.3, 0.07]}>
            <boxGeometry args={[0.05, 0.5, 0.05]} />
            <meshStandardMaterial color="#9aa4b2" />
          </mesh>
        </group>
        <mesh position={[0, 1.2, 0.4]}>
          <planeGeometry args={[0.9, 2.2]} />
          <meshStandardMaterial color="#bfe6ff" emissive="#bfe6ff" emissiveIntensity={door * 0.6} />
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
export const handScreen = (t: number) => toScreen(t, HAND);
export const onionScreen = (t: number) => toScreen(t, ONION);

/* -------------------------------- scene ------------------------------- */

export const Scene3D: React.FC<{ width: number; height: number }> = ({ width, height }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cam = cameraAt(t);
  const tearL = useRef<THREE.Group>(null);
  const tearR = useRef<THREE.Group>(null);
  const onPosed: Posed = ({ eyes }) => {
    tearL.current?.position.copy(eyes[0]);
    tearR.current?.position.copy(eyes[1]);
  };
  return (
    <ThreeCanvas width={width} height={height} camera={{ fov: FOV, position: [0, 2.6, 7.8] }}>
      <Camera pose={cam} />
      <ambientLight intensity={0.7} color="#fff6ec" />
      <directionalLight position={[-3, 5, 4]} intensity={1.4} color="#ffffff" />
      <directionalLight position={[3, 3, 5]} intensity={0.6} color="#fff1e0" />
      <pointLight position={[0, 3, 2.2]} intensity={1.0} distance={6} color="#e6f6ff" />
      <Kitchen t={t} />
      <TearSide t={t} side={-1} groupRef={tearL} />
      <TearSide t={t} side={1} groupRef={tearR} />
      <SiBiru t={t} onPosed={onPosed} />
    </ThreeCanvas>
  );
};
