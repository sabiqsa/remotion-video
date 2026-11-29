// Scene 3D "kenapa lihat matahari bikin bersin?" — si biru (rambut bowl pirang, kemeja putih-biru) duduk di teras
// pagi yang terang; matahari besar di kiri atas. Hook v2: frame 0 close-up wajah "ha—" (kepala mendongak, mata
// menyipit), tarik keluar, HACHOO (kepala menyentak + cipratan simetris), gosok hidung, lihat matahari lagi, "ha—".
// p1: macro wajah (pupil mengecil kena silau), bersin kecil. p2: tunjuk panel. p3: bersin kecil.
// Tips: kacamata hitam diambil dari meja (menempel ke tangan kanan lewat onPosed) lalu dipasang tepat di mata
// (posisi & arah dari mata asli), matahari berkilat, tidak bersin, senyum + lambai. Komen: tunjuk & lambai.
// Gerak diskret per ketukan; efek simetris.

import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import React, { useLayoutEffect, useRef } from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import type { FaceState } from "../brand/cartoonBody";
import { ReachSpec } from "../brand/reachIK";
import { BoneOverride, Character3D } from "../brand/Character3D";
import { HandleDecal } from "../brand/HandleDecal";
import type { Wardrobe } from "../brand/wardrobe";
import { EASE } from "../lib/motion";
import { BEATS, PUNCHES, ZoomTarget, ZOOMS } from "./beats";
import { END, sceneById, SceneId, SCENES } from "./script";

const CHAR_SCALE = 1.75;
/** variasi gaya per video (lihat out/Nov-Week-4-2026/karakter.txt); kacamata hitam dibuat terpisah (dipakai di tips) */
const WARDROBE: Wardrobe = { hair: "bowl", outfit: "shirt", accessories: [] };
const COLORS = { shirt: "#f4f8ff", hair: "#f2c94c", pants: "#34405a" };

type V3 = [number, number, number];
const FACE: V3 = [0.12, 2.32, 0.42];
const TABLE_Y = 1.2;
const TABLE_Z = 1.05;
const SUN: V3 = [-2.3, 4.7, -1.5];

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

/** "ha—": kepala mendongak, mata menyipit, mulut terbuka (frame 0, setelah lihat matahari, dan sebelum bersin kecil) */
const haAt = (t: number) =>
  Math.max(
    hold(t, BEATS.ha, BEATS.achoo - 0.02, 0.05, 0.06),
    hold(t, BEATS.ha2, END("hook") + 0.1, 0.25, 0.15) * 0.8,
    hold(t, BEATS.itch - 0.2, BEATS.itch + 0.2, 0.15, 0.05) * 0.7,
    hold(t, BEATS.sneeze3 - 0.35, BEATS.sneeze3, 0.15, 0.05) * 0.7,
  );
/** bersin: kepala menyentak ke depan (besar di hook, kecil di p1/p3) */
const SNEEZES = (): [number, number][] => [
  [BEATS.achoo, 1],
  [BEATS.itch + 0.2, 0.55],
  [BEATS.sneeze3, 0.55],
];
const sneezeAt = (t: number) => SNEEZES().reduce((m, [a, k]) => Math.max(m, punch(t, a, 0.35) * k), 0);
const afterSneeze = (t: number) => SNEEZES().reduce((m, [a, k]) => Math.max(m, hold(t, a + 0.1, a + 0.45, 0.05, 0.2) * k), 0);
/** gosok hidung pakai tangan kanan (2 usapan lalu berhenti) */
const rubAt = (t: number) => hold(t, BEATS.rub - 0.1, BEATS.look - 0.1, 0.15, 0.2);
const rubSwing = (t: number) => [0, 0.22].reduce((m, d) => m + punch(t, BEATS.rub + 0.05 + d, 0.22), 0);
/** mendongak ke matahari */
const lookUpAt = (t: number) => Math.max(hold(t, BEATS.look, END("hook") + 0.1, 0.2, 0.25), hold(t, BEATS.flash - 0.1, BEATS.car, 0.2, 0.3) * 0.8);
const pointAt = (t: number) => Math.max(hold(t, BEATS.parent - 0.2, BEATS.land + 0.3, 0.2, 0.25), hold(t, BEATS.teamA - 0.25, BEATS.teamB - 0.1, 0.2, 0.2));
/** ambil kacamata dari meja (tangan turun ke meja) lalu angkat ke mata */
const reachAt = (t: number) => hold(t, BEATS.grab - 0.15, BEATS.wear - 0.25, 0.15, 0.2);
const wearAt = (t: number) => hold(t, BEATS.wear - 0.3, BEATS.wear + 0.35, 0.2, 0.25);
const glassesOn = (t: number) => t >= BEATS.wear && t < END("komen") + 0.1;
const coolAt = (t: number) => hold(t, BEATS.flash + 0.25, END("komen"), 0.25, 0.2);

/* ------------------------------- kamera ------------------------------- */

type Pose = { x: number; y: number; z: number; lx: number; ly: number; lz: number; fov: number };
const FOV = 66.6;
const P = (x: number, y: number, z: number, ly: number, lx = 0, lz = 0.3): Pose => ({ x, y, z, lx, ly, lz, fov: FOV });
const POSES: Record<SceneId, Pose> = {
  hook: P(0, 2.5, 5.9, 1.95, 0),
  // si biru di kanan layar, panel di kiri
  p1: P(-0.85, 2.55, 5.8, 2.0, -0.85),
  p2: P(-0.85, 2.55, 5.8, 2.0, -0.85),
  p3: P(-0.85, 2.55, 5.8, 2.0, -0.85),
  tips: P(-0.85, 2.55, 5.8, 2.0, -0.85),
  // wajah agak ke atas supaya tombol komen di bawahnya tidak menutupi
  komen: P(0, 2.3, 6.6, 1.45, 0),
};

/** whip-zoom ke wajah (p1), wajah agak ke kanan supaya panel kiri tetap terlihat */
const macroPose = (_target: ZoomTarget, t: number): Pose => {
  const d = 3.0 + 0.8 * (1 - pr(t, ZOOMS[0][0], 0.22, EASE.out));
  return { x: FACE[0] - 0.75, y: FACE[1] - 0.05, z: FACE[2] + d, lx: FACE[0] - 0.75, ly: FACE[1] - 0.45, lz: FACE[2], fov: FOV };
};

export const macroAt = (t: number) =>
  ZOOMS.reduce((m, [a, b]) => Math.max(m, Math.min(pr(t, a, 0.3, EASE.inOut), 1 - pr(t, b, 0.45, EASE.inOut))), 0);
const zoomTarget = (t: number) =>
  ZOOMS.reduce((best, cur) => (Math.abs(t - (cur[0] + cur[1]) / 2) < Math.abs(t - (best[0] + best[1]) / 2) ? cur : best))[2];

const SHAKES = [
  { at: BEATS.achoo, amp: 0.05 },
  { at: BEATS.itch + 0.2, amp: 0.02 },
  { at: BEATS.sneeze3, amp: 0.02 },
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

/* --------------------------- si biru ---------------------------------- */

const BLINKS = [5.6, 10.2, 15.0, 19.4, 24.6];

const faceAt = (t: number): FaceState => {
  const blink = BLINKS.some((b) => Math.abs(t - b) < 0.05) ? 0.1 : 1;
  const ha = haAt(t);
  const sn = afterSneeze(t);
  const look = lookUpAt(t) * (glassesOn(t) ? 0 : 1);
  // silau: pupil mengecil saat sinar masuk mata (p1) & saat lihat matahari
  const glare = Math.max(look, hold(t, BEATS.light, BEATS.itch, 0.15, 0.3), ha);
  const cool = coolAt(t);
  const brain = hold(t, BEATS.brain, BEATS.itch - 0.2, 0.15, 0.15);
  return {
    eyeOpen: sn > 0.3 ? 0 : ha > 0.4 ? 0.15 : look > 0.4 ? 0.3 : glare > 0.4 ? 0.45 : blink,
    open: Math.max(ha * 0.65, sn * 0.5),
    surprise: Math.max(ha * 0.5, brain * 0.6),
    sad: brain * 0.4,
    pupil: 1 - glare * 0.5,
    blush: 0.25 + sn * 0.4,
    smile: Math.max(cool * 0.9, hold(t, BEATS.land, END("p2") - 0.05, 0.3, 0.2) * 0.6, hold(t, S("komen"), END("komen"), 0.3, 0.2) * 0.7),
    puff: hold(t, BEATS.rub, BEATS.look - 0.1, 0.1, 0.15) * 0.3,
  };
};

type Posed = NonNullable<React.ComponentProps<typeof Character3D>["onPosed"]>;

const SiBiru: React.FC<{ t: number; onPosed: Posed }> = ({ t, onPosed }) => {
  const ha = haAt(t);
  const sn = sneezeAt(t);
  const rub = rubAt(t);
  const swing = rubSwing(t);
  const look = lookUpAt(t);
  const point = pointAt(t);
  const reach = reachAt(t);
  const wear = wearAt(t);
  const wave = Math.max(hold(t, BEATS.flash + 0.3, BEATS.car + 0.2, 0.3, 0.3), hold(t, BEATS.teamB, END("komen") - 0.1, 0.3, 0.3));
  const land = SCENES.slice(1).reduce((m, sc) => m + punch(t, sc.start + 0.05, 0.3), 0);

  const bones: BoneOverride = {
    // "ha—" badan condong ke belakang, bersin menyentak ke depan
    spine_01: [land * 0.05 - ha * 0.12 + sn * 0.22, 0, 0],
    spine_02: [-ha * 0.05 + sn * 0.1, 0, 0],
    // bahu naik saat "ha—" (simetris)
    clavicle_l: [0, 0, ha * 0.1],
    clavicle_r: [0, 0, -ha * 0.1],
    // kepala ikut menunduk sedikit ke tangan saat gosok hidung / pasang kacamata (follow-through)
    Head: [-ha * 0.28 + sn * 0.35 - look * 0.25 - point * 0.05 + rub * 0.1 + wear * 0.06, -point * 0.2 + rub * swing * 0.05, 0],
    // kanan: tunjuk / ambil kacamata di meja (FK); sentuhan ke wajah lewat IK `reach` di bawah
    upperarm_r: [point * 0.95 + reach * 0.45, 0, -point * 0.55 - reach * 0.2],
    lowerarm_r: [point * 0.15 + reach * 0.2, 0, 0],
    upperarm_l: [0, 0, wave * 1.75 * (1 - wear)],
    lowerarm_l: [-wave * 1.05 * (1 - wear), 0, 0],
  };
  // IK: telapak kanan tepat di hidung (2 usapan kiri-kanan); kacamata dipasang dua tangan di pelipis
  const rubX = swing * 0.16 - 0.06; // tiap usapan geser ke samping lalu balik
  const handReach: ReachSpec = {
    r: wear > rub ? { to: "eyeR", w: wear, nudge: [-0.14, 0, -0.04] } : { to: "nose", w: rub, nudge: [rubX, -0.02, 0], out: 0.12 },
    l: { to: "eyeL", w: wear, nudge: [0.14, 0, -0.04] },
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
        // tips: klip diam supaya tangan pasang kacamata tepat
        { clip: "Sitting_Idle_Loop", at: S("tips") - 0.1, fade: 0.25 },
        { clip: "Sitting_Talking_Loop", at: S("komen"), fade: 0.3 },
      ]}
      bones={bones}
      reach={handReach}
      position={[0, 0, 0]}
      scale={CHAR_SCALE}
      onPosed={onPosed}
    />
  );
};

/** cipratan bersin: semburan titik dari mulut ke depan, kiri-kanan simetris, sekali per bersin */
const Spray: React.FC<{ t: number }> = ({ t }) => (
  <group>
    {SNEEZES().flatMap(([at, k], si) =>
      [-1, 0, 1].flatMap((side) =>
        [0, 1, 2].map((i) => {
          const u = pr(t, at + 0.02 + i * 0.03, 0.5, EASE.out);
          if (u <= 0 || u >= 1) return null;
          const spread = side * (0.18 + i * 0.08) * u;
          return (
            <mesh
              key={`${si}${side}${i}`}
              position={[FACE[0] + spread, FACE[1] - 0.1 - 0.1 * u * u + i * 0.04, FACE[2] + 0.45 + (0.5 + i * 0.12) * u * k]}
              scale={(1 - u * 0.5) * k}
            >
              <sphereGeometry args={[0.03 + i * 0.008, 10, 8]} />
              <meshStandardMaterial color="#cdeeff" transparent opacity={0.9 * (1 - u)} />
            </mesh>
          );
        }),
      ),
    )}
  </group>
);

/** kacamata hitam (bentuk sama dengan aksesori "sunglasses"); ukuran & posisi diatur dari mata asli lewat onPosed */
const Sunglasses: React.FC<{ groupRef: React.RefObject<THREE.Group | null> }> = ({ groupRef }) => (
  <group ref={groupRef}>
    {[-1, 1].map((s) => (
      <mesh key={s} position={[s * 0.16, 0, 0]} scale={[1.25, 0.85, 0.25]}>
        <sphereGeometry args={[0.11, 20, 14]} />
        <meshStandardMaterial color="#141418" roughness={0.15} metalness={0.3} />
      </mesh>
    ))}
    <mesh position={[0, 0.08, 0]}>
      <boxGeometry args={[0.62, 0.025, 0.025]} />
      <meshStandardMaterial color="#141418" />
    </mesh>
    {[-1, 1].map((s) => (
      <mesh key={`t${s}`} position={[s * 0.3, 0.07, -0.18]}>
        <boxGeometry args={[0.02, 0.02, 0.36]} />
        <meshStandardMaterial color="#141418" />
      </mesh>
    ))}
  </group>
);

/* ------------------------------- teras pagi ------------------------------- */

const Teras: React.FC<{ t: number }> = ({ t }) => {
  const flare = Math.max(punch(t, BEATS.look, 0.5), punch(t, BEATS.flash, 0.5), punch(t, BEATS.light, 0.5) * 0.6);
  return (
    <group>
      {/* langit */}
      <mesh position={[0, 3.5, -2.2]}>
        <planeGeometry args={[16, 9]} />
        <meshBasicMaterial color="#9fdcff" />
      </mesh>
      {/* matahari + halo (berkilat saat dilihat) */}
      <group position={SUN} scale={1 + flare * 0.25}>
        <mesh>
          <circleGeometry args={[0.75, 40]} />
          <meshBasicMaterial color="#fff3a6" />
        </mesh>
        <mesh position={[0, 0, -0.01]}>
          <circleGeometry args={[1.25, 40]} />
          <meshBasicMaterial color="#ffe36b" transparent opacity={0.45 + flare * 0.4} />
        </mesh>
        <mesh position={[0, 0, -0.02]}>
          <circleGeometry args={[1.9, 40]} />
          <meshBasicMaterial color="#fff6c9" transparent opacity={0.25 + flare * 0.3} />
        </mesh>
      </group>
      {/* dinding rumah kanan + pintu */}
      <mesh position={[2.9, 2.6, -1.6]}>
        <boxGeometry args={[4.4, 5.2, 0.2]} />
        <meshStandardMaterial color="#f3e2c3" />
      </mesh>
      <mesh position={[1.75, 1.45, -1.48]}>
        <boxGeometry args={[1.1, 2.3, 0.06]} />
        <meshStandardMaterial color="#8a5a3a" />
      </mesh>
      <mesh position={[2.1, 1.4, -1.43]}>
        <sphereGeometry args={[0.05, 10, 8]} />
        <meshStandardMaterial color="#f2c94c" metalness={0.5} />
      </mesh>
      {/* pagar teras kiri */}
      {[-3.4, -2.8, -2.2, -1.6, -1.0].map((x) => (
        <mesh key={x} position={[x, 0.55, -1.3]}>
          <boxGeometry args={[0.1, 1.1, 0.1]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
      ))}
      <mesh position={[-2.2, 1.1, -1.3]}>
        <boxGeometry args={[2.8, 0.1, 0.12]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      {/* lantai kayu */}
      <mesh position={[0, 0, 1]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[14, 9]} />
        <meshStandardMaterial color="#c89a6a" roughness={0.85} />
      </mesh>
      {/* bangku */}
      <mesh position={[0, 0.62, -0.25]}>
        <boxGeometry args={[1.2, 0.12, 0.9]} />
        <meshStandardMaterial color="#6f8fbf" />
      </mesh>
      {/* meja teras */}
      <mesh position={[0, TABLE_Y - 0.04, TABLE_Z]}>
        <boxGeometry args={[2.6, 0.08, 1.0]} />
        <meshStandardMaterial color="#f7f3ea" roughness={0.7} />
      </mesh>
      <mesh position={[0, (TABLE_Y - 0.08) / 2, TABLE_Z + 0.45]}>
        <boxGeometry args={[2.6, TABLE_Y - 0.08, 0.06]} />
        <meshStandardMaterial color="#e6dfd0" />
      </mesh>
      <HandleDecal position={[0, TABLE_Y - 0.3, TABLE_Z + 0.49]} width={1.0} />
      {/* cangkir teh */}
      <group position={[-0.75, TABLE_Y + 0.09, TABLE_Z - 0.1]}>
        <mesh>
          <cylinderGeometry args={[0.09, 0.08, 0.17, 20]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0.11, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.045, 0.014, 8, 16]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
      </group>
      {/* pot tanaman */}
      <group position={[0.9, TABLE_Y + 0.1, TABLE_Z - 0.15]}>
        <mesh>
          <cylinderGeometry args={[0.11, 0.09, 0.2, 18]} />
          <meshStandardMaterial color="#d9774a" />
        </mesh>
        {[-1, 0, 1].map((i) => (
          <mesh key={i} position={[i * 0.06, 0.2, 0]} rotation={[0, 0, i * 0.4]}>
            <sphereGeometry args={[0.09, 12, 10]} />
            <meshStandardMaterial color="#3fae5a" />
          </mesh>
        ))}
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
export const mouthScreen = (t: number) => toScreen(t, [FACE[0], FACE[1] - 0.08, FACE[2] + 0.45]);
export const sunScreen = (t: number) => toScreen(t, SUN);

/* -------------------------------- scene ------------------------------- */

const GLASSES_TABLE = new THREE.Vector3(0.45, TABLE_Y + 0.03, TABLE_Z - 0.05);
const tmp = {
  x: new THREE.Vector3(),
  y: new THREE.Vector3(),
  z: new THREE.Vector3(),
  mid: new THREE.Vector3(),
  m: new THREE.Matrix4(),
  q: new THREE.Quaternion(),
};

export const Scene3D: React.FC<{ width: number; height: number }> = ({ width, height }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cam = cameraAt(t);
  const glasses = useRef<THREE.Group>(null);
  const onPosed: Posed = ({ eyes, headForward, hands }) => {
    const g = glasses.current;
    if (!g || eyes.length < 2) return;
    // orientasi kepala dari kedua mata (sumbu X) + arah hadap (sumbu Z)
    tmp.x.subVectors(eyes[0], eyes[1]);
    if (tmp.x.x < 0) tmp.x.negate();
    const d = tmp.x.length();
    tmp.x.normalize();
    tmp.z.copy(headForward).normalize();
    tmp.y.crossVectors(tmp.z, tmp.x).normalize();
    tmp.z.crossVectors(tmp.x, tmp.y).normalize();
    tmp.m.makeBasis(tmp.x, tmp.y, tmp.z);
    tmp.q.setFromRotationMatrix(tmp.m);
    const u = d / 0.32;
    tmp.mid.addVectors(eyes[0], eyes[1]).multiplyScalar(0.5).addScaledVector(tmp.z, 0.06 * u);
    // muncul di tangan saat diambil (sebelumnya tidak terlihat supaya frame awal bersih)
    g.visible = t >= BEATS.grab - 0.05;
    g.scale.setScalar(u * (0.4 + 0.6 * pr(t, BEATS.grab - 0.05, 0.2, EASE.back)));
    if (t < BEATS.grab) {
      g.position.copy(GLASSES_TABLE);
    } else if (!glassesOn(t) && t < BEATS.wear - 0.3) {
      if (hands.r) g.position.copy(hands.r).add(new THREE.Vector3(0, 0.02, 0.08));
      g.quaternion.copy(tmp.q);
    } else {
      // tangan → mata, lalu menempel di mata
      const k = pr(t, BEATS.wear - 0.3, 0.3, EASE.inOut);
      const from = hands.r ? hands.r.clone().add(new THREE.Vector3(0, 0.02, 0.08)) : tmp.mid.clone();
      g.position.lerpVectors(from, tmp.mid, k);
      g.quaternion.copy(tmp.q);
    }
  };
  return (
    <ThreeCanvas width={width} height={height} camera={{ fov: FOV, position: [0, 2.6, 7.8] }}>
      <Camera pose={cam} />
      <ambientLight intensity={0.85} color="#fff8e8" />
      <directionalLight position={[-3, 5, 4]} intensity={1.2} color="#fff4d6" />
      <pointLight position={[1.6, 3.8, 1.4]} intensity={1.2} distance={7} color="#ffffff" />
      <Teras t={t} />
      <SiBiru t={t} onPosed={onPosed} />
      <Spray t={t} />
      <Sunglasses groupRef={glasses} />
    </ThreeCanvas>
  );
};
