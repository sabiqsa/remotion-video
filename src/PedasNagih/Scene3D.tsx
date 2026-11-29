// Scene 3D "kenapa makanan pedas bikin nagih?" — si biru (rambut comma hitam, kaos merah cabai) duduk di warung
// malam di depan semangkuk seblak merah, toples cabai, gelas air & gelas susu. Hook v2: frame 0 close-up wajah merah
// berkeringat "HAAAH", tarik keluar, uap keluar dari kedua telinga (simetris), kipas-kipas mulut, nekat suap lagi.
// p1: tunjuk panel alarm. p2: macro wajah meringis → lega. p3: kedua tangan ke atas "wheee" (simetris).
// Tips: gelas susu menempel ke tangan kanan (onPosed) lalu diminum; merah di wajah memudar. Komen: tunjuk & lambai.
// Gerak diskret per ketukan; pose simetris.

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
/** variasi gaya per video (lihat out/Nov-Week-4-2026/karakter.txt) */
const WARDROBE: Wardrobe = { hair: "comma", outfit: "tee", accessories: [] };
const COLORS = { shirt: "#d7263d", hair: "#1e1a18", pants: "#2b2f3a" };

type V3 = [number, number, number];
const FACE: V3 = [0.12, 2.32, 0.42];
const TABLE_Y = 1.2;
const TABLE_Z = 1.05;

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

/** tingkat "kepedesan" (merah + keringat): penuh di hook & p1–p2, turun saat lega, hilang setelah minum susu */
export const spicyAt = (t: number) =>
  Math.max(
    hold(t, -1, BEATS.relief, 0.01, 0.6) * 1,
    hold(t, BEATS.again + 0.2, BEATS.relief, 0.1, 0.6),
    hold(t, S("tips"), BEATS.drink + 0.3, 0.2, 0.7) * 0.7,
  );
/** HAAAH: mulut terbuka lebar (frame 0 & setelah suap lagi) */
const haahAt = (t: number) => Math.max(hold(t, BEATS.haah, BEATS.steam + 0.35, 0.05, 0.25), hold(t, BEATS.again + 0.35, END("hook") - 0.05, 0.12, 0.2));
/** kipas-kipas mulut pakai tangan kanan (3 ayunan lalu berhenti) */
const fanAt = (t: number) => hold(t, BEATS.fan, BEATS.again - 0.2, 0.15, 0.2);
const fanSwing = (t: number) => [0, 0.2, 0.4].reduce((m, d) => m + punch(t, BEATS.fan + 0.1 + d, 0.2), 0);
/** suap: tangan kanan ke mulut */
const spoonAt = (t: number) => hold(t, BEATS.again - 0.15, BEATS.again + 0.3, 0.15, 0.2);
const painAt = (t: number) => hold(t, BEATS.pain, BEATS.relief, 0.15, 0.3);
const reliefAt = (t: number) => hold(t, BEATS.relief, END("p2") - 0.05, 0.3, 0.2);
const wheeeAt = (t: number) => hold(t, BEATS.wheee - 0.1, END("p3") - 0.1, 0.25, 0.25);
const drinkAt = (t: number) => hold(t, BEATS.drink - 0.1, END("tips") - 0.25, 0.25, 0.25);
const pointAt = (t: number) => Math.max(hold(t, BEATS.alarm - 0.2, BEATS.real + 0.3, 0.2, 0.25), hold(t, BEATS.teamA - 0.25, BEATS.teamB - 0.1, 0.2, 0.2));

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
  komen: P(0, 2.6, 6.6, 2.0, 0),
};

/** whip-zoom ke wajah (p2), wajah agak ke kanan supaya panel kiri tetap terlihat */
const macroPose = (_target: ZoomTarget, t: number): Pose => {
  const d = 3.0 + 0.8 * (1 - pr(t, ZOOMS[0][0], 0.22, EASE.out));
  return { x: FACE[0] - 0.75, y: FACE[1] - 0.05, z: FACE[2] + d, lx: FACE[0] - 0.75, ly: FACE[1] - 0.45, lz: FACE[2], fov: FOV };
};

export const macroAt = (t: number) =>
  ZOOMS.reduce((m, [a, b]) => Math.max(m, Math.min(pr(t, a, 0.3, EASE.inOut), 1 - pr(t, b, 0.45, EASE.inOut))), 0);
const zoomTarget = (t: number) =>
  ZOOMS.reduce((best, cur) => (Math.abs(t - (cur[0] + cur[1]) / 2) < Math.abs(t - (best[0] + best[1]) / 2) ? cur : best))[2];

const SHAKES = [
  { at: BEATS.again + 0.3, amp: 0.04 },
  { at: BEATS.burn, amp: 0.025 },
  { at: BEATS.wheee, amp: 0.02 },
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

const BLINKS = [4.4, 9.0, 15.8, 20.6, 24.0];

const faceAt = (t: number): FaceState => {
  const blink = BLINKS.some((b) => Math.abs(t - b) < 0.05) ? 0.1 : 1;
  const spicy = spicyAt(t);
  const haah = haahAt(t);
  const pain = painAt(t);
  const relief = reliefAt(t);
  const wheee = wheeeAt(t);
  const drink = drinkAt(t);
  const alarm = hold(t, BEATS.alarm, BEATS.real, 0.1, 0.2);
  return {
    eyeOpen: haah > 0.5 ? 0.35 : pain > 0.4 ? 0.2 : relief > 0.4 ? 0.15 : blink,
    open: Math.max(haah, wheee * 0.8),
    pain: pain * 0.9,
    // merah di wajah: pakai "angry" tipis (wash merah) tanpa alis menukik berlebihan
    angry: spicy * 0.3,
    sweat: spicy,
    surprise: Math.max(haah * 0.6, alarm * 0.7),
    smile: Math.max(relief, wheee * 0.6, hold(t, BEATS.drink + 0.6, END("komen"), 0.3, 0.2) * 0.8),
    blush: 0.3 + spicy * 0.7,
    puff: drink * 0.4,
  };
};

type Posed = NonNullable<React.ComponentProps<typeof Character3D>["onPosed"]>;

const SiBiru: React.FC<{ t: number; onPosed: Posed }> = ({ t, onPosed }) => {
  const haah = haahAt(t);
  const fan = fanAt(t);
  const swing = fanSwing(t);
  const spoon = spoonAt(t);
  const pain = painAt(t);
  const relief = reliefAt(t);
  const wheee = wheeeAt(t);
  const drink = drinkAt(t);
  const point = pointAt(t);
  const wave = hold(t, BEATS.teamB, END("komen") - 0.1, 0.3, 0.3);
  const land = SCENES.slice(1).reduce((m, sc) => m + punch(t, sc.start + 0.05, 0.3), 0);
  // pegang gelas susu (tangan kanan terangkat sedikit) sebelum diminum
  const holdGlass = hold(t, BEATS.milk, BEATS.drink - 0.1, 0.2, 0.15);

  const bones: BoneOverride = {
    spine_01: [land * 0.05 - haah * 0.08 + pain * 0.08 - relief * 0.1, 0, 0],
    spine_02: [-wheee * 0.1, 0, 0],
    // bahu naik saat kepedesan / wheee (simetris)
    clavicle_l: [0, 0, haah * 0.12 + wheee * 0.1],
    clavicle_r: [0, 0, -haah * 0.12 - wheee * 0.1],
    Head: [-haah * 0.15 + pain * 0.1 - relief * 0.12 - wheee * 0.2 - drink * 0.2, -point * 0.2, 0],
    // kanan: kipas mulut / suap / tunjuk / pegang & minum susu; tangan ke atas saat wheee (simetris dgn kiri)
    // kipas / suap / minum ke mulut lewat IK `reach` di bawah; sisanya FK
    upperarm_r: [point * 0.95 + holdGlass * 0.6 * (1 - drink) + wheee * 0.3, 0, -point * 0.55 - wheee * 1.45],
    lowerarm_r: [point * 0.15 + holdGlass * 0.6 * (1 - drink), 0, -wheee * 1.2],
    upperarm_l: [wheee * 0.3, 0, wheee * 1.45 + wave * 1.75],
    lowerarm_l: [-wave * 1.05, 0, wheee * 1.2],
  };

  // IK: kipas di depan mulut (3 kibasan), sendok masuk mulut, gelas di bibir
  const mouthReach: ReachSpec = {
    r:
      drink > 0
        ? { to: "mouth", w: drink, nudge: [0.04, -0.06, 0], out: 0.38 }
        : spoon > fan
          ? { to: "mouth", w: spoon, nudge: [-0.02, -0.04, 0], out: 0.34 }
          : { to: "mouth", w: fan, nudge: [swing * 0.3 - 0.12, 0.16, 0], out: 0.4 },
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
        // p3: klip diam supaya kedua tangan simetris saat "wheee"
        { clip: "Sitting_Idle_Loop", at: S("p3") - 0.1, fade: 0.25 },
        { clip: "Sitting_Talking_Loop", at: S("komen"), fade: 0.3 },
      ]}
      bones={bones}
      position={[0, 0, 0]}
      scale={CHAR_SCALE}
      reach={mouthReach}
      onPosed={onPosed}
    />
  );
};

/** uap keluar dari kedua telinga (simetris), sekali di hook & sekali saat meringis */
const EarSteam: React.FC<{ t: number }> = ({ t }) => {
  const puffs = [BEATS.steam, BEATS.pain + 0.1];
  return (
    <group>
      {puffs.flatMap((at, pi) =>
        ([-1, 1] as const).flatMap((side) =>
          [0, 1, 2].map((i) => {
            const u = pr(t, at + i * 0.08, 0.7, EASE.out);
            if (u <= 0 || u >= 1) return null;
            const r = 0.07 + 0.08 * u;
            return (
              <mesh key={`${pi}${side}${i}`} position={[FACE[0] + side * (0.75 + 0.35 * u), FACE[1] + 0.05 + 0.45 * u + i * 0.05, FACE[2] - 0.2]} scale={1 - u * 0.3}>
                <sphereGeometry args={[r, 12, 10]} />
                <meshStandardMaterial color="#ffffff" transparent opacity={0.85 * (1 - u)} />
              </mesh>
            );
          }),
        ),
      )}
    </group>
  );
};

/** sendok: muncul di tangan kanan saat suap, ujungnya diarahkan ke mulut (onPosed) */
const SPOON_SHOW = (t: number) => spoonAt(t) > 0.02;
const Spoon: React.FC<{ groupRef: React.RefObject<THREE.Group | null> }> = ({ groupRef }) => (
  <group ref={groupRef}>
    {/* gagang sepanjang +Z (diarahkan ke mulut lewat lookAt), kepala sendok di ujung */}
    <mesh position={[0, 0, 0.12]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.012, 0.014, 0.26, 10]} />
      <meshStandardMaterial color="#d9dde3" metalness={0.7} roughness={0.25} />
    </mesh>
    <mesh position={[0, 0.01, 0.27]} scale={[1, 0.35, 1.35]}>
      <sphereGeometry args={[0.045, 16, 12]} />
      <meshStandardMaterial color="#d9dde3" metalness={0.7} roughness={0.25} />
    </mesh>
    {/* sesuap kuah merah */}
    <mesh position={[0, 0.022, 0.27]} scale={[0.85, 0.25, 1.1]}>
      <sphereGeometry args={[0.04, 12, 10]} />
      <meshStandardMaterial color="#c8321e" />
    </mesh>
  </group>
);

/** gelas susu: di meja → ditempel ke tangan kanan (onPosed) sejak BEATS.milk */
const MilkGlass: React.FC<{ t: number; groupRef: React.RefObject<THREE.Group | null> }> = ({ t, groupRef }) => {
  const level = 1 - pr(t, BEATS.drink + 0.2, 0.9, EASE.inOut) * 0.7;
  const show = t >= BEATS.milk - 0.05 && t < END("tips");
  return (
    <group ref={groupRef} visible={show}>
      <group position={[0, 0.08, 0.06]}>
        <mesh>
          <cylinderGeometry args={[0.075, 0.065, 0.24, 20, 1, true]} />
          <meshStandardMaterial color="#dfefff" transparent opacity={0.45} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, -0.12 + 0.11 * level, 0]} scale={[1, level, 1]}>
          <cylinderGeometry args={[0.068, 0.062, 0.22, 20]} />
          <meshStandardMaterial color="#fbfbf6" />
        </mesh>
      </group>
    </group>
  );
};

/* ------------------------------- warung malam ------------------------------- */

const Warung: React.FC<{ t: number }> = ({ t }) => {
  const milkOnTable = t < BEATS.milk - 0.05;
  const waterShake = punch(t, BEATS.water, 0.4);
  return (
    <group>
      <mesh position={[0, 3, -1.75]}>
        <planeGeometry args={[14, 8]} />
        <meshStandardMaterial color="#5a2f24" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0, 1]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[14, 9]} />
        <meshStandardMaterial color="#3a2a22" roughness={0.9} />
      </mesh>
      {/* papan menu "seblak level 1–5" + stiker handle */}
      <group position={[-1.9, 3.2, -1.72]}>
        <mesh>
          <boxGeometry args={[1.4, 1.1, 0.04]} />
          <meshStandardMaterial color="#1b1412" />
        </mesh>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} position={[-0.45 + i * 0.22, -0.15, 0.03]}>
            <circleGeometry args={[0.08, 16]} />
            <meshStandardMaterial color={i < 4 ? "#e5484d" : "#ff7a1a"} emissive="#ff3b1a" emissiveIntensity={i === 4 ? 0.8 : 0.3} />
          </mesh>
        ))}
        <HandleDecal position={[0, -0.75, 0]} width={0.62} />
      </group>
      {/* lampu gantung kuning */}
      <mesh position={[1.6, 4.1, -0.6]}>
        <sphereGeometry args={[0.2, 18, 14]} />
        <meshStandardMaterial color="#ffd98a" emissive="#ffb84d" emissiveIntensity={1.3} />
      </mesh>
      {/* bangku */}
      <mesh position={[0, 0.62, -0.25]}>
        <boxGeometry args={[1.2, 0.12, 0.9]} />
        <meshStandardMaterial color="#8a5a3a" />
      </mesh>
      {/* meja */}
      <mesh position={[0, TABLE_Y - 0.04, TABLE_Z]}>
        <boxGeometry args={[2.6, 0.08, 1.0]} />
        <meshStandardMaterial color="#b9844f" roughness={0.7} />
      </mesh>
      <mesh position={[0, (TABLE_Y - 0.08) / 2, TABLE_Z + 0.45]}>
        <boxGeometry args={[2.6, TABLE_Y - 0.08, 0.06]} />
        <meshStandardMaterial color="#9a6a3e" />
      </mesh>
      {/* mangkuk seblak merah + cabai */}
      <group position={[0.15, TABLE_Y + 0.02, TABLE_Z - 0.05]}>
        <mesh>
          <sphereGeometry args={[0.26, 24, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
          <meshStandardMaterial color="#f4efe6" side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, -0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.23, 24]} />
          <meshStandardMaterial color="#c8261a" emissive="#5a0a04" emissiveIntensity={0.4} />
        </mesh>
        {[[-0.08, 0.05], [0.07, -0.06], [0.1, 0.08], [-0.04, -0.1]].map(([x, z], i) => (
          <mesh key={i} position={[x, -0.01, z]} rotation={[Math.PI / 2, 0, i]}>
            <capsuleGeometry args={[0.012, 0.06, 4, 8]} />
            <meshStandardMaterial color={i % 2 ? "#2f8a2f" : "#ff3b1a"} />
          </mesh>
        ))}
      </group>
      {/* toples cabai */}
      <group position={[-0.85, TABLE_Y + 0.12, TABLE_Z - 0.15]}>
        <mesh>
          <cylinderGeometry args={[0.1, 0.1, 0.22, 18]} />
          <meshStandardMaterial color="#e5484d" transparent opacity={0.85} />
        </mesh>
        <mesh position={[0, 0.13, 0]}>
          <cylinderGeometry args={[0.105, 0.105, 0.04, 18]} />
          <meshStandardMaterial color="#2b2b2b" />
        </mesh>
      </group>
      {/* gelas air putih (digoyang saat "bukan air") */}
      <group position={[0.85, TABLE_Y + 0.12, TABLE_Z - 0.2]} rotation={[0, 0, waterShake * 0.25]}>
        <mesh>
          <cylinderGeometry args={[0.075, 0.065, 0.24, 20, 1, true]} />
          <meshStandardMaterial color="#dfefff" transparent opacity={0.45} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, -0.03, 0]}>
          <cylinderGeometry args={[0.068, 0.062, 0.16, 20]} />
          <meshStandardMaterial color="#9fd6ff" transparent opacity={0.6} />
        </mesh>
      </group>
      {/* gelas susu di meja (sebelum diambil) */}
      {milkOnTable ? (
        <group position={[0.55, TABLE_Y + 0.12, TABLE_Z - 0.05]}>
          <mesh>
            <cylinderGeometry args={[0.075, 0.065, 0.24, 20, 1, true]} />
            <meshStandardMaterial color="#dfefff" transparent opacity={0.45} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, -0.01, 0]}>
            <cylinderGeometry args={[0.068, 0.062, 0.22, 20]} />
            <meshStandardMaterial color="#fbfbf6" />
          </mesh>
        </group>
      ) : null}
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

/* -------------------------------- scene ------------------------------- */

export const Scene3D: React.FC<{ width: number; height: number }> = ({ width, height }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cam = cameraAt(t);
  const glass = useRef<THREE.Group>(null);
  const spoonRef = useRef<THREE.Group>(null);
  const onPosed: Posed = ({ hands, face }) => {
    if (hands.r) glass.current?.position.copy(hands.r);
    const s = spoonRef.current;
    if (s) {
      s.visible = SPOON_SHOW(t) && !!hands.r;
      if (hands.r) {
        s.position.copy(hands.r);
        s.lookAt(face("mouth"));
      }
    }
  };
  const heat = spicyAt(t);
  return (
    <ThreeCanvas width={width} height={height} camera={{ fov: FOV, position: [0, 2.6, 7.8] }}>
      <Camera pose={cam} />
      <ambientLight intensity={0.6} color="#ffe3cc" />
      <directionalLight position={[-3, 5, 4]} intensity={0.9} color="#fff1e0" />
      <pointLight position={[1.6, 3.8, 0.4]} intensity={2.2} distance={7} color="#ffbe6b" />
      {/* cahaya merah "panas" dari depan, ikut tingkat kepedesan */}
      <pointLight position={[0, 2.2, 2.4]} intensity={0.6 + heat * 1.4} distance={5} color="#ff5a3a" />
      <Warung t={t} />
      <SiBiru t={t} onPosed={onPosed} />
      <EarSteam t={t} />
      <MilkGlass t={t} groupRef={glass} />
      <Spoon groupRef={spoonRef} />
    </ThreeCanvas>
  );
};
