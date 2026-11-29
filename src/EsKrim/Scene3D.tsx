// Scene 3D "kenapa makan es krim bikin kepala nyut?" — si biru (rambut curly merah, kaos biru es, topi) duduk
// di bangku taman siang memegang cone es krim (cone menempel ke tulang tangan lewat onPosed). Hook: jilat →
// gigit besar → membeku pucat → kedua tangan memegang kepala (simetris) → NYUT ×3 + dorong kamera. p1: buka
// mulut "aaa" + menunjuk panel. p2: usap dahi. p3: lega. Tips: jilat kecil-kecil. Komen: menunjuk lalu melambai.

import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import React, { useLayoutEffect, useRef } from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import type { FaceState } from "../brand/cartoonBody";
import { BoneOverride, Character3D } from "../brand/Character3D";
import { ReachSpec } from "../brand/reachIK";
import { HandleDecal } from "../brand/HandleDecal";
import type { Wardrobe } from "../brand/wardrobe";
import { EASE } from "../lib/motion";
import { BEATS, NYUTS, PUNCHES, ZoomTarget, ZOOMS } from "./beats";
import { END, sceneById, SceneId, SCENES } from "./script";

const CHAR_SCALE = 1.75;
/** variasi gaya per video (lihat out/Nov-Week-4-2026/karakter.txt) */
const WARDROBE: Wardrobe = { hair: "curly", outfit: "tee", accessories: ["cap"] };
const COLORS = { shirt: "#6ec6ff", hair: "#c0392b", pants: "#2b3a55" };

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




/** cone ke mulut: jilat & gigit (hook), jilat kecil (tips) */
const mouthAt = (t: number) => Math.max(hold(t, -0.2, BEATS.freeze, 0.2, 0.15), hold(t, BEATS.t1 - 0.15, BEATS.t2 - 0.1, 0.2, 0.2));
const biteAt = (t: number) => punch(t, BEATS.bite, 0.2);
export const freezeAt = (t: number) => hold(t, BEATS.freeze, S("p3") + 1.6, 0.1, 0.6);
/** kedua tangan memegang kepala (simetris) */
const grabAt = (t: number) => hold(t, BEATS.grab - 0.1, END("hook") - 0.1, 0.18, 0.25);
export const nyutAt = (t: number) => NYUTS.reduce((m, a) => m + punch(t, a, 0.3), 0);
const aaaAt = (t: number) => hold(t, BEATS.aaa - 0.1, BEATS.narrow - 0.2, 0.15, 0.2);
const pointAt = (t: number) => Math.max(hold(t, BEATS.narrow - 0.15, BEATS.widen + 0.6, 0.2, 0.25), hold(t, BEATS.teamA - 0.25, BEATS.teamB - 0.1, 0.2, 0.2));
const rubAt = (t: number) => hold(t, BEATS.rub - 0.15, END("p2") - 0.1, 0.2, 0.2);
const rubSwing = (t: number) => {
  const u = (t - BEATS.rub) / 0.6;
  return u <= 0 || u >= 1 ? 0 : Math.sin(u * Math.PI * 4);
};
const reliefAt = (t: number) => pr(t, BEATS.gone, 0.4);

/* ------------------------------- kamera ------------------------------- */

type Pose = { x: number; y: number; z: number; lx: number; ly: number; lz: number; fov: number };
const FOV = 66.6;
const P = (x: number, y: number, z: number, ly: number, lx = 0, lz = 0.3): Pose => ({ x, y, z, lx, ly, lz, fov: FOV });
const POSES: Record<SceneId, Pose> = {
  hook: P(0.15, 2.45, 5.3, 1.95, 0.15),
  // si biru di kanan layar, panel di kiri
  p1: P(-0.9, 2.5, 5.4, 2.0, -0.9),
  p2: P(-0.9, 2.5, 5.4, 2.0, -0.9),
  p3: P(-0.9, 2.5, 5.4, 2.0, -0.9),
  tips: P(-0.9, 2.5, 5.4, 2.0, -0.9),
  komen: P(0.15, 2.55, 5.7, 2.0, 0.15),
};

/** whip-zoom ke kepala yang membeku */
const macroPose = (_target: ZoomTarget, t: number): Pose => {
  const d = 3.1 + 0.9 * (1 - pr(t, ZOOMS[0][0], 0.2, EASE.out));
  return { x: FACE[0], y: FACE[1] - 0.05, z: FACE[2] + d, lx: FACE[0], ly: FACE[1] - 0.5, lz: FACE[2], fov: FOV };
};

export const macroAt = (t: number) =>
  ZOOMS.reduce((m, [a, b]) => Math.max(m, Math.min(pr(t, a, 0.3, EASE.inOut), 1 - pr(t, b, 0.45, EASE.inOut))), 0);
const zoomTarget = (t: number) =>
  ZOOMS.reduce((best, cur) => (Math.abs(t - (cur[0] + cur[1]) / 2) < Math.abs(t - (best[0] + best[1]) / 2) ? cur : best))[2];

const SHAKES = [{ at: BEATS.bite, amp: 0.02 }, ...NYUTS.map((at) => ({ at, amp: 0.018 }))];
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





/* --------------------------- si biru --------------------------- */

const BLINKS = [0.5, 5.2, 10.6, 16.0, 20.4, 24.9];

/** frame pembuka: ekspresi sudah ekstrem sejak frame 0 (penghenti scroll), lalu kembali ke ekspresi naskah 0.4–0.65 dtk */
const HOOK_FACE: FaceState = { pain: 0.75, eyeOpen: 0.35 };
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
  const nyut = nyutAt(t);
  const grab = grabAt(t);
  const aaa = aaaAt(t);
  const relief = reliefAt(t);
  const curious = hold(t, S("p1"), S("tips"), 0.3, 0.2);
  const lick = mouthAt(t);
  const rub = rubAt(t);
  return {
    eyeOpen: nyut > 0.4 ? 0.1 : freeze > 0.3 ? 1 : blink,
    shock: Math.max(freeze * (1 - relief) * 0.8, grab * 0.4),
    pale: freeze * (1 - relief),
    pain: Math.max(grab * 0.6, nyut * 0.4, rub * 0.5),
    frown: Math.max(grab * 0.5, rub * 0.4),
    open: Math.max(aaa, lick * 0.5),
    surprise: Math.max(curious * 0.2, freeze * 0.3),
    sweat: grab * 0.5,
    smile: Math.max(relief * 0.9, curious * 0.3 * (1 - freeze) * (1 - rub)),
    blush: 0.3 + lick * 0.2,
  };
};

type Posed = NonNullable<React.ComponentProps<typeof Character3D>["onPosed"]>;

const SiBiru: React.FC<{ t: number; onPosed: Posed }> = ({ t, onPosed }) => {
  const mouth = mouthAt(t);
  const bite = biteAt(t);
  const freeze = freezeAt(t);
  const grab = grabAt(t);
  const nyut = nyutAt(t);
  const point = pointAt(t);
  const rub = rubAt(t);
  const thumb = hold(t, BEATS.t2 + 0.4, END("tips") - 0.1, 0.25, 0.2);
  const wave = hold(t, BEATS.teamB, END("komen") - 0.1, 0.3, 0.3);
  const land = SCENES.slice(1).reduce((m, sc) => m + punch(t, sc.start + 0.05, 0.3), 0);
  // kaku membeku: bahu naik sedikit
  const stiff = freeze * (1 - grab) * 0.6;

  const bones: BoneOverride = {
    spine_01: [land * 0.05 + bite * 0.08 - stiff * 0.05, 0, 0],
    spine_02: [-nyut * 0.04, 0, 0],
    clavicle_l: [0, 0, stiff * 0.2 + grab * 0.1],
    clavicle_r: [0, 0, -stiff * 0.2 - grab * 0.1],
    Head: [mouth * 0.1 + bite * 0.12 - nyut * 0.08 + rub * 0.1, -point * 0.2, 0],
    // FK hanya untuk tunjuk / jempol / lambai. Cone ke mulut, pegang kepala, usap dahi lewat IK `reach` di bawah.
    upperarm_r: [point * 0.95, 0, -point * 0.55],
    lowerarm_r: [point * 0.15, 0, 0],
    upperarm_l: [thumb * 1.1, 0, wave * 1.75 + thumb * 0.2],
    lowerarm_l: [thumb * 0.5 - wave * 1.05, 0, 0],
  };
  // IK: (1) cone ke mulut — telapak di bawah mulut supaya bola es krim teratas pas di bibir;
  // (2) brain freeze — dua telapak menekan pelipis (simetris); (3) usap dahi tangan kiri 2× kiri-kanan.
  const sw = rubSwing(t);
  const handReach: ReachSpec = {
    r: grab > mouth ? { to: "earR", w: grab, nudge: [0.05, 0.2, 0.08], out: 0.08 } : { to: "mouth", w: mouth, nudge: [0, -0.16 + bite * 0.06, 0], out: 0.3 },
    l: rub > grab ? { to: "forehead", w: rub, nudge: [0.04 + sw * 0.12, -0.04, 0], out: 0.1 } : { to: "earL", w: grab, nudge: [-0.05, 0.2, 0.08], out: 0.08 },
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
      reach={handReach}
      position={[0, 0, 0]}
      scale={CHAR_SCALE}
      onPosed={onPosed}
    />
  );
};

/** cone es krim: grupnya ditempel ke tangan kanan tiap frame (onPosed); gigitan mengurangi bola es krim */
const Cone: React.FC<{ t: number; groupRef: React.RefObject<THREE.Group | null> }> = ({ t, groupRef }) => {
  const bitten = pr(t, BEATS.bite, 0.1);
  const licks = pr(t, BEATS.t1, 1.0);
  return (
    <group ref={groupRef}>
      <group position={[0, 0.06, 0.06]}>
        <mesh position={[0, 0.0, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.09, 0.3, 18]} />
          <meshStandardMaterial color="#d9a066" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.2, 0]} scale={[1, 1 - bitten * 0.35 - licks * 0.1, 1]}>
          <sphereGeometry args={[0.115, 18, 14]} />
          <meshStandardMaterial color="#ff9ec7" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.33 - bitten * 0.12, 0]} scale={1 - bitten}>
          <sphereGeometry args={[0.1, 18, 14]} />
          <meshStandardMaterial color="#fff3c4" roughness={0.6} />
        </mesh>
        <mesh position={[0.02, 0.4 - bitten * 0.15, 0.02]} scale={1 - bitten}>
          <sphereGeometry args={[0.025, 10, 8]} />
          <meshStandardMaterial color="#d7263d" />
        </mesh>
      </group>
    </group>
  );
};

/* ------------------------------- taman siang ------------------------------- */

const Park: React.FC = () => (
  <group>
    {/* langit + rumput */}
    <mesh position={[0, 4, -3]}>
      <planeGeometry args={[20, 10]} />
      <meshStandardMaterial color="#9fdcff" emissive="#9fdcff" emissiveIntensity={0.35} />
    </mesh>
    <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[20, 12]} />
      <meshStandardMaterial color="#7cc46a" roughness={1} />
    </mesh>
    {/* jalan setapak */}
    <mesh position={[0, 0.005, 1.4]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[20, 1.1]} />
      <meshStandardMaterial color="#e8d9b5" roughness={1} />
    </mesh>
    {/* pohon kiri */}
    <group position={[-2.3, 0, -1.6]}>
      <mesh position={[0, 1.2, 0]}>
        <cylinderGeometry args={[0.16, 0.22, 2.4, 10]} />
        <meshStandardMaterial color="#7a5232" />
      </mesh>
      {[
        [0, 2.9, 0, 1.1],
        [-0.6, 2.5, 0.1, 0.8],
        [0.6, 2.6, -0.1, 0.85],
      ].map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]}>
          <sphereGeometry args={[r, 16, 12]} />
          <meshStandardMaterial color="#3f9a4a" roughness={0.9} />
        </mesh>
      ))}
    </group>
    {/* gerobak es krim kanan + payung belang + stiker handle */}
    <group position={[2.2, 0, -1.2]}>
      <mesh position={[0, 0.85, 0]}>
        <boxGeometry args={[1.3, 0.9, 0.7]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0, 1.0, 0.36]}>
        <planeGeometry args={[1.2, 0.3]} />
        <meshStandardMaterial color="#ff7eb6" />
      </mesh>
      <HandleDecal position={[0, 0.65, 0.36]} width={0.7} />
      {[-0.5, 0.5].map((x) => (
        <mesh key={x} position={[x, 0.25, 0.3]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.2, 0.05, 8, 20]} />
          <meshStandardMaterial color="#2b2f3a" />
        </mesh>
      ))}
      <mesh position={[0, 1.9, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 1.8, 8]} />
        <meshStandardMaterial color="#9aa4b2" />
      </mesh>
      {Array.from({ length: 8 }).map((_, i) => (
        <mesh key={i} position={[0, 2.85, 0]} rotation={[0, (i / 8) * Math.PI * 2, 0]}>
          <coneGeometry args={[0.95, 0.4, 3, 1, true, 0, (Math.PI * 2) / 8]} />
          <meshStandardMaterial color={i % 2 ? "#ffffff" : "#ff7eb6"} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
    {/* bangku taman */}
    <mesh position={[0, 0.78, -0.25]}>
      <boxGeometry args={[2.2, 0.12, 0.85]} />
      <meshStandardMaterial color="#c0763a" roughness={0.6} />
    </mesh>
    <mesh position={[0, 1.55, -0.72]}>
      <boxGeometry args={[2.2, 1.3, 0.12]} />
      <meshStandardMaterial color="#c0763a" roughness={0.6} />
    </mesh>
    {[-1.0, 1.0].map((x) => (
      <mesh key={x} position={[x, 0.36, -0.25]}>
        <boxGeometry args={[0.1, 0.72, 0.75]} />
        <meshStandardMaterial color="#2b2f3a" />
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




/* -------------------------------- scene ------------------------------- */

export const Scene3D: React.FC<{ width: number; height: number }> = ({ width, height }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cam = cameraAt(t);
  const cone = useRef<THREE.Group>(null);
  const onPosed: Posed = ({ hands }) => {
    // cone sedikit ke depan tangan (ke arah kamera) supaya tidak tenggelam di kepala besar;
    // saat dijilat/digigit offset ke depan hilang — IK sudah menaruh tangan tepat di bawah mulut
    const fwd = 0.18 * (1 - mouthAt(t));
    if (hands.r) cone.current?.position.set(hands.r.x, hands.r.y, hands.r.z + fwd);
  };
  return (
    <ThreeCanvas width={width} height={height} camera={{ fov: FOV, position: [0, 2.6, 7.8] }}>
      <Camera pose={cam} />
      <ambientLight intensity={0.8} color="#fffaf0" />
      <directionalLight position={[-3, 6, 4]} intensity={1.6} color="#fff4dc" />
      <directionalLight position={[3, 3, 5]} intensity={0.6} color="#eef8ff" />
      <Park />
      <Cone t={t} groupRef={cone} />
      <SiBiru t={t} onPosed={onPosed} />
    </ThreeCanvas>
  );
};
