// Scene 3D "kenapa dengar lagu bisa bikin merinding?" — si biru (rambut side pirang, hoodie hitam, headphone)
// duduk di bean bag kamar malam berlampu LED ungu. Hook: lagu "drop" → tersentak, tangan terbuka, gemetar.
// p1: equalizer 3D melonjak, mata melotot. p2: macro wajah, meleleh senang. p3: kedua lengan diangkat ke kamera,
// bintil merinding muncul berurutan di kedua pergelangan (menempel ke tulang tangan lewat onPosed, simetris)
// lalu "bulu" berdiri. Tips: teman (ponytail cokelat) masuk, muka datar, menguap. Komen: menunjuk & melambai.
// Gerak diskret per ketukan; pose simetris.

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
import { BEATS, PUNCHES, SHIVERS, ZoomTarget, ZOOMS } from "./beats";
import { END, sceneById, SceneId, SCENES } from "./script";

const CHAR_SCALE = 1.75;
/** variasi gaya per video (lihat out/Nov-Week-4-2026/karakter.txt) */
const WARDROBE: Wardrobe = { hair: "side", outfit: "hoodie", accessories: ["headphones"] };
const COLORS = { shirt: "#2a2a33", hair: "#e8c15a", pants: "#3a3f4b" };
/** teman (berambut, beda gaya dari si biru) */
const FRIEND_WARDROBE: Wardrobe = { hair: "ponytail", outfit: "tee", accessories: [] };
const FRIEND_COLORS = { shirt: "#f08a24", hair: "#6b3f22", pants: "#2b3a55", skin: "#e0a98a" };
const FRIEND_X = 1.55;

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
/** getar merinding teredam 0.45 dtk setelah tiap ketukan */
export const shiverAt = (t: number) =>
  SHIVERS.reduce((m, at) => {
    const d = t - at;
    if (d < 0 || d > 0.45) return m;
    return m + Math.sin(d * 70) * (1 - d / 0.45) ** 2;
  }, 0);

/** hook: tersentak lalu tangan terbuka (kaget senang) */
const joltAt = (t: number) => hold(t, BEATS.drop, BEATS.wow + 0.3, 0.12, 0.35);
/** p1: mata melotot saat lagu naik / suara baru */
const wideAt = (t: number) => Math.max(hold(t, BEATS.surprise, BEATS.up + 0.3, 0.12, 0.2), hold(t, BEATS.newVoice, END("p1") - 0.1, 0.1, 0.2));
/** p2: meleleh senang */
const meltAt = (t: number) => hold(t, BEATS.dopa, END("p2") - 0.05, 0.35, 0.2);
/** p3: kedua lengan diangkat ke depan kamera (simetris) */
const armsAt = (t: number) => hold(t, BEATS.arms, END("p3") - 0.15, 0.3, 0.25);
const pointAt = (t: number) => hold(t, BEATS.teamA - 0.25, BEATS.teamB - 0.1, 0.2, 0.2);

/* ------------------------------- kamera ------------------------------- */

type Pose = { x: number; y: number; z: number; lx: number; ly: number; lz: number; fov: number };
const FOV = 66.6;
const P = (x: number, y: number, z: number, ly: number, lx = 0, lz = 0.3): Pose => ({ x, y, z, lx, ly, lz, fov: FOV });
const POSES: Record<SceneId, Pose> = {
  hook: P(0, 2.45, 5.7, 1.95, 0),
  // si biru di kanan layar, equalizer di kiri
  p1: P(-0.85, 2.5, 5.6, 2.0, -0.85),
  p2: P(-0.85, 2.5, 5.6, 2.0, -0.85),
  p3: P(0, 2.4, 5.4, 1.9, 0),
  tips: P(0.75, 2.6, 6.6, 2.0, 0.75),
  komen: P(0.6, 2.6, 6.8, 2.0, 0.6),
};

/** whip-zoom: wajah (p2, wajah di kanan, panel di kiri) atau lengan (p3, di tengah) */
const macroPose = (target: ZoomTarget, t: number): Pose => {
  if (target === "face") {
    const d = 3.0 + 0.8 * (1 - pr(t, ZOOMS[0][0], 0.22, EASE.out));
    return { x: FACE[0] - 0.75, y: FACE[1] - 0.05, z: FACE[2] + d, lx: FACE[0] - 0.75, ly: FACE[1] - 0.45, lz: FACE[2], fov: FOV };
  }
  const d = 3.2 + 0.8 * (1 - pr(t, ZOOMS[1][0], 0.22, EASE.out));
  return { x: 0.05, y: 2.0, z: 0.6 + d, lx: 0.05, ly: 1.45, lz: 0.6, fov: FOV };
};

export const macroAt = (t: number) =>
  ZOOMS.reduce((m, [a, b]) => Math.max(m, Math.min(pr(t, a, 0.3, EASE.inOut), 1 - pr(t, b, 0.45, EASE.inOut))), 0);
const zoomTarget = (t: number) =>
  ZOOMS.reduce((best, cur) => (Math.abs(t - (cur[0] + cur[1]) / 2) < Math.abs(t - (best[0] + best[1]) / 2) ? cur : best))[2];

const SHAKES = [
  { at: BEATS.drop, amp: 0.05 },
  { at: BEATS.newVoice, amp: 0.025 },
  { at: BEATS.stand, amp: 0.02 },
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
  // dorongan kecil di kata kunci (hook: punch-in besar saat drop)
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

const BLINKS = [3.9, 8.6, 15.4, 20.8, 24.2];

const faceAt = (t: number): FaceState => {
  const blink = BLINKS.some((b) => Math.abs(t - b) < 0.05) ? 0.1 : 1;
  const jolt = joltAt(t);
  const wide = wideAt(t);
  const melt = meltAt(t);
  const arms = armsAt(t);
  const vibe = hold(t, 0, BEATS.drop, 0.01, 0.08);
  const shock = Math.max(jolt * (1 - pr(t, BEATS.wow, 0.3)), wide) * 0.85;
  return {
    eyeOpen: melt > 0.3 ? 0.12 : vibe > 0.5 ? 0.2 : blink,
    shock,
    open: Math.max(jolt * 0.6, arms * 0.5 * (1 - pr(t, BEATS.stand, 0.3))),
    smile: Math.max(melt, hold(t, BEATS.wow, BEATS.wow + 0.6, 0.15, 0.3) * 0.8, hold(t, BEATS.stand, END("komen"), 0.3, 0.2) * 0.7),
    surprise: Math.max(arms * 0.6, jolt * 0.4),
    blush: 0.3 + melt * 0.5,
    pupil: 1 + melt * 0.4,
  };
};

type Posed = NonNullable<React.ComponentProps<typeof Character3D>["onPosed"]>;

const SiBiru: React.FC<{ t: number; onPosed: Posed }> = ({ t, onPosed }) => {
  const jolt = joltAt(t);
  const open = jolt * pr(t, BEATS.drop + 0.12, 0.2, EASE.back);
  const melt = meltAt(t);
  const arms = armsAt(t);
  const point = pointAt(t);
  const wave = hold(t, BEATS.teamB, END("komen") - 0.1, 0.3, 0.3);
  const wide = wideAt(t);
  const shiver = shiverAt(t);
  const land = SCENES.slice(1).reduce((m, sc) => m + punch(t, sc.start + 0.05, 0.3), 0);

  const bones: BoneOverride = {
    spine_01: [land * 0.05 - jolt * 0.12 - melt * 0.12, shiver * 0.05, 0],
    spine_02: [-wide * 0.06, 0, 0],
    // bahu naik saat merinding (simetris)
    clavicle_l: [0, 0, (jolt + arms) * 0.12],
    clavicle_r: [0, 0, -(jolt + arms) * 0.12],
    Head: [-jolt * 0.15 - melt * 0.12 + wide * -0.05, -point * 0.2 + shiver * 0.06, shiver * 0.04],
    // tangan: terbuka lebar (hook), terangkat memperlihatkan lengan (p3), menunjuk/melambai (komen)
    upperarm_r: [arms * 0.55 + point * 0.95, 0, -arms * 0.15 - open * 0.95 - point * 0.55 - melt * 0.25],
    lowerarm_r: [arms * 0.75 + point * 0.15, 0, -open * 0.5],
    upperarm_l: [arms * 0.55, 0, arms * 0.15 + open * 0.95 + melt * 0.25 + wave * 1.75],
    lowerarm_l: [arms * 0.75 - wave * 1.05, 0, open * 0.5],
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
        // p3: klip diam supaya kedua lengan simetris saat diangkat
        { clip: "Sitting_Idle_Loop", at: S("p3") - 0.1, fade: 0.25 },
        { clip: "Sitting_Talking_Loop", at: S("komen"), fade: 0.3 },
      ]}
      bones={bones}
      position={[0, 0, 0]}
      scale={CHAR_SCALE}
      onPosed={onPosed}
    />
  );
};

/** bintil merinding + bulu halus di satu pergelangan; grup ditempel ke tulang tangan tiap frame (onPosed) */
const BUMPS: V3[] = [
  [0, -0.06, 0.05],
  [0.04, -0.11, 0.05],
  [-0.04, -0.13, 0.05],
  [0.02, -0.17, 0.05],
  [-0.03, -0.21, 0.05],
  [0.04, -0.24, 0.04],
  [-0.01, -0.28, 0.04],
];
const Goosebumps: React.FC<{ t: number; side: -1 | 1; groupRef: React.RefObject<THREE.Group | null> }> = ({ t, side, groupRef }) => {
  const out = 1 - pr(t, END("p3") - 0.3, 0.2, EASE.in);
  const stand = pr(t, BEATS.stand, 0.2, EASE.back);
  return (
    <group ref={groupRef}>
      {BUMPS.map(([x, y, z], i) => {
        const k = pr(t, BEATS.bumps + i * 0.06, 0.15, EASE.back) * out;
        if (k <= 0.001) return null;
        // urutan sama di kedua sisi; posisi X dicerminkan supaya simetris
        return (
          <group key={i} position={[x * side, y, z]}>
            <mesh scale={k}>
              <sphereGeometry args={[0.024, 10, 8]} />
              <meshStandardMaterial color="#e89b7c" roughness={0.6} />
            </mesh>
            {/* bulu halus: rebah → berdiri */}
            <mesh position={[0, 0.02 * stand, 0.02]} rotation={[(1 - stand) * 1.3, 0, 0]} scale={[1, k * (0.4 + 0.6 * stand), 1]}>
              <cylinderGeometry args={[0.003, 0.003, 0.07, 4]} />
              <meshStandardMaterial color="#c98e5c" />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/* --------------------------- teman ------------------------------------ */

const Friend: React.FC<{ t: number }> = ({ t }) => {
  const enter = pr(t, BEATS.friend - 0.35, 0.6, EASE.out);
  if (enter <= 0) return null;
  const x = FRIEND_X + (1 - enter) * 2.2;
  const walking = t < BEATS.friend + 0.25;
  const yawn = hold(t, BEATS.friendYawn, BEATS.friendYawn + 0.9, 0.25, 0.35);
  const point = hold(t, BEATS.teamB - 0.25, END("komen") - 0.6, 0.2, 0.2);
  const shrug = punch(t, BEATS.meh, 0.5);
  return (
    <Character3D
      look="cartoon"
      face={{ eyeOpen: yawn > 0.3 ? 0.15 : 0.55, yawn, sleepy: 0.5, smile: 0, blush: 0.2 }}
      wardrobe={FRIEND_WARDROBE}
      colors={FRIEND_COLORS}
      t={t + 0.6}
      clips={[
        { clip: "Walk_Loop", at: 0 },
        { clip: "Idle_Loop", at: BEATS.friend + 0.25, fade: 0.25 },
      ]}
      bones={{
        clavicle_l: [0, 0, shrug * 0.3],
        clavicle_r: [0, 0, -shrug * 0.3],
        Head: [0, walking ? 0 : 0.35, 0],
        upperarm_l: [point * 0.95, 0, -point * 0.2],
        lowerarm_l: [point * 0.15, 0, 0],
      }}
      // tutup mulut saat menguap: telapak kanan tepat di mulut (IK)
      reach={{ r: { to: "mouth", w: yawn, out: 0.14 } }}
      position={[x, -0.02, 0.35]}
      rotationY={walking ? -Math.PI / 2 : -0.35}
      scale={CHAR_SCALE * 0.95}
    />
  );
};

/* ------------------------------- equalizer 3D ------------------------------- */

const BARS = 7;
/** pola tinggi bar per langkah lagu (tetap: tiap langkah 0.18 dtk berganti pola, lalu berhenti di luar momen musik) */
const PATTERNS = [
  [0.3, 0.5, 0.7, 0.5, 0.4, 0.6, 0.3],
  [0.5, 0.3, 0.5, 0.8, 0.6, 0.4, 0.5],
  [0.4, 0.7, 0.4, 0.6, 0.8, 0.5, 0.3],
  [0.6, 0.4, 0.8, 0.5, 0.4, 0.7, 0.5],
];
const Equalizer: React.FC<{ t: number }> = ({ t }) => {
  const k = pr(t, S("p1") - 0.2, 0.3, EASE.back) * (1 - pr(t, S("p3"), 0.25, EASE.in));
  if (k <= 0.001 && t > S("hook") + 3) return null;
  // aktif: drop (hook) & p1; lagu "naik" di BEATS.up → semua bar mendekati puncak; suara baru → bar emas
  const playing = (t >= BEATS.drop && t < S("p1") + 0.1) || (t >= BEATS.rise && t < END("p1"));
  const step = Math.floor(t / 0.18);
  const level = 0.55 + 0.45 * pr(t, BEATS.up, 0.4, EASE.out);
  const gold = pr(t, BEATS.newVoice, 0.2, EASE.back);
  const hookK = t < S("p1") ? pr(t, BEATS.drop, 0.15, EASE.back) * (1 - pr(t, S("p1") - 0.3, 0.3)) : 0;
  const vis = Math.max(k, hookK);
  if (vis <= 0.001) return null;
  return (
    <group position={[-1.75, 1.0, 0.2]} scale={vis}>
      <mesh position={[0, -0.08, 0]}>
        <boxGeometry args={[1.5, 0.12, 0.4]} />
        <meshStandardMaterial color="#14121f" />
      </mesh>
      {Array.from({ length: BARS }).map((_, i) => {
        const p = playing ? PATTERNS[(step + i) % PATTERNS.length][i] : 0.25;
        const h = 0.15 + 1.5 * p * (playing ? level : 1);
        const isGold = i === 3 && gold > 0;
        return (
          <mesh key={i} position={[-0.63 + i * 0.21, h / 2, 0]}>
            <boxGeometry args={[0.15, h, 0.15]} />
            <meshStandardMaterial
              color={isGold ? "#FFD400" : i % 2 ? "#b06cff" : "#59c9ff"}
              emissive={isGold ? "#FFB800" : i % 2 ? "#7a2cff" : "#1e88ff"}
              emissiveIntensity={isGold ? 1.4 * gold : 0.9}
            />
          </mesh>
        );
      })}
    </group>
  );
};

/* ------------------------------- kamar malam ------------------------------- */

const Room: React.FC<{ t: number }> = ({ t }) => {
  // LED strip berkedip sekali saat drop & suara baru, lalu kembali tenang
  const flash = punch(t, BEATS.drop, 0.5) + punch(t, BEATS.newVoice, 0.4) * 0.6;
  return (
    <group>
      <mesh position={[0, 3, -1.75]}>
        <planeGeometry args={[14, 8]} />
        <meshStandardMaterial color="#231d3d" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0, 1]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[14, 9]} />
        <meshStandardMaterial color="#3b3350" roughness={0.9} />
      </mesh>
      {/* karpet bulat */}
      <mesh position={[0, 0.01, 0.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.6, 40]} />
        <meshStandardMaterial color="#4b3f74" roughness={1} />
      </mesh>
      {/* LED strip ungu di dinding atas */}
      <mesh position={[0, 4.3, -1.7]}>
        <boxGeometry args={[9, 0.06, 0.04]} />
        <meshStandardMaterial color="#c58cff" emissive="#a14bff" emissiveIntensity={1.5 + flash * 2.5} />
      </mesh>
      {/* jendela kota malam */}
      <group position={[-1.9, 3.1, -1.72]}>
        <mesh>
          <boxGeometry args={[1.4, 1.2, 0.04]} />
          <meshStandardMaterial color="#1a1530" />
        </mesh>
        <mesh position={[0, 0, 0.025]}>
          <planeGeometry args={[1.25, 1.05]} />
          <meshStandardMaterial color="#141b3a" />
        </mesh>
        {[[-0.4, -0.3], [-0.15, -0.2], [0.1, -0.35], [0.35, -0.15], [0.25, 0.2], [-0.3, 0.25]].map(([x, y], i) => (
          <mesh key={i} position={[x, y, 0.03]}>
            <planeGeometry args={[0.06, 0.06]} />
            <meshStandardMaterial color="#ffe08a" emissive="#ffcf5a" emissiveIntensity={0.9} />
          </mesh>
        ))}
      </group>
      {/* poster + stiker handle */}
      <group position={[1.95, 3.25, -1.72]}>
        <mesh>
          <boxGeometry args={[0.85, 1.1, 0.03]} />
          <meshStandardMaterial color="#ff7eb6" />
        </mesh>
        <mesh position={[0, 0.1, 0.02]}>
          <circleGeometry args={[0.25, 24]} />
          <meshStandardMaterial color="#1c1830" />
        </mesh>
        <HandleDecal position={[0, -0.75, 0]} width={0.62} />
      </group>
      {/* speaker di kanan */}
      <group position={[2.6, 0.55, -0.9]}>
        <mesh>
          <boxGeometry args={[0.6, 1.1, 0.5]} />
          <meshStandardMaterial color="#1c1a26" roughness={0.6} />
        </mesh>
        {[0.22, -0.2].map((y, i) => (
          <mesh key={i} position={[0, y, 0.26]} scale={1 + punch(t, BEATS.drop, 0.3) * 0.15}>
            <circleGeometry args={[i ? 0.2 : 0.12, 24]} />
            <meshStandardMaterial color="#3a3550" />
          </mesh>
        ))}
      </group>
      {/* bean bag */}
      <mesh position={[0, 0.42, -0.15]} scale={[1.25, 0.55, 1.1]}>
        <sphereGeometry args={[0.9, 32, 24]} />
        <meshStandardMaterial color="#7d4bd1" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.95, -0.7]} scale={[1.1, 0.8, 0.5]}>
        <sphereGeometry args={[0.8, 28, 20]} />
        <meshStandardMaterial color="#8a5ae0" roughness={0.85} />
      </mesh>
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
/** telinga kiri/kanan (posisi headphone) untuk not musik di overlay — simetris terhadap wajah */
export const earScreen = (t: number, side: -1 | 1) => toScreen(t, [FACE[0] + side * 0.72, FACE[1] + 0.05, FACE[2] - 0.2]);
export const friendFaceScreen = (t: number) => toScreen(t, [FRIEND_X + 0.05, 3.05, 0.6]);

/* -------------------------------- scene ------------------------------- */

export const Scene3D: React.FC<{ width: number; height: number }> = ({ width, height }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cam = cameraAt(t);
  const bumpL = useRef<THREE.Group>(null);
  const bumpR = useRef<THREE.Group>(null);
  const onPosed: Posed = ({ hands }) => {
    if (hands.l) bumpL.current?.position.copy(hands.l);
    if (hands.r) bumpR.current?.position.copy(hands.r);
  };
  const flash = punch(t, BEATS.drop, 0.5);
  return (
    <ThreeCanvas width={width} height={height} camera={{ fov: FOV, position: [0, 2.6, 7.8] }}>
      <Camera pose={cam} />
      <ambientLight intensity={0.55} color="#c9c2ff" />
      <directionalLight position={[-3, 5, 4]} intensity={0.75} color="#e6e0ff" />
      {/* cahaya ungu dari LED + biru dari layar, menyala saat drop */}
      <pointLight position={[0, 3.6, 1.6]} intensity={2.2 + flash * 3} distance={8} color="#b98cff" />
      <pointLight position={[-2, 2.0, 1.5]} intensity={1.4} distance={6} color="#59c9ff" />
      <Room t={t} />
      <Equalizer t={t} />
      <SiBiru t={t} onPosed={onPosed} />
      <Goosebumps t={t} side={-1} groupRef={bumpR} />
      <Goosebumps t={t} side={1} groupRef={bumpL} />
      <Friend t={t} />
    </ThreeCanvas>
  );
};
