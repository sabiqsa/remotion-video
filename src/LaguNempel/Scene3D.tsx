// Scene 3D "kenapa lagu bisa nempel di kepala?" — si biru (rambut keriting cokelat, kaos ungu, headphone)
// duduk di bean bag kamar malam berlampu LED toska. Hook: kedua telapak menekan headphone (IK ke telinga,
// simetris), mata dipicingkan, geleng sekali — tapi lagu tetap muter. p1: mengangguk 4× ikut irama lalu diam.
// p2: garuk kepala (IK), alis bingung. p3: angguk cepat, lalu tersentak saat not "beda". Tips: permen karet
// dibawa ke mulut (IK), kunyah 3×, gelembung pink membesar dari mulut (ditempel lewat onPosed) → POP.
// Komen: menunjuk & melambai. Gerak diskret per ketukan.

import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import React, { useLayoutEffect, useRef } from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import type { FaceState } from "../brand/cartoonBody";
import { BoneOverride, Character3D } from "../brand/Character3D";
import { HandleDecal } from "../brand/HandleDecal";
import type { ReachSpec } from "../brand/reachIK";
import type { Wardrobe } from "../brand/wardrobe";
import { EASE } from "../lib/motion";
import { BEATS, PUNCHES } from "./beats";
import { END, sceneById, SceneId, SCENES } from "./script";

const CHAR_SCALE = 1.75;
/** variasi gaya per video (lihat out/Nov-Week-4-2026/karakter.txt) */
const WARDROBE: Wardrobe = { hair: "curly", outfit: "tee", accessories: ["headphones"] };
const COLORS = { shirt: "#8b5cf6", hair: "#6b3f22", pants: "#2f3542" };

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
/** goyang teredam (satu aksi, berhenti sendiri) */
const wobble = (t: number, at: number, dur = 0.6, freq = 22) => {
  const d = t - at;
  if (d < 0 || d > dur) return 0;
  return Math.sin(d * freq) * (1 - d / dur) ** 2;
};

/** hook: kedua tangan menekan headphone — sudah menempel sejak frame 0 */
const coverAt = (t: number) => 1 - pr(t, S("p1") - 0.2, 0.3, EASE.inOut);
/** p1: 4 anggukan ikut irama, lalu diam */
const NODS = () => [0, 1, 2, 3].map((i) => BEATS.count + i * 0.4);
/** p2: garuk kepala */
const scratchAt = (t: number) => hold(t, BEATS.curious - 0.2, END("p2") - 0.2, 0.3, 0.25);
const scratchSwing = (t: number) => {
  const k = scratchAt(t);
  if (k <= 0) return 0;
  // tiga garukan ber-easing, lalu tangan diam di kepala
  const u = THREE.MathUtils.clamp((t - BEATS.curious) / 1.0, 0, 1);
  return Math.sin(u * Math.PI * 6) * (1 - u) * 0.5;
};
/** p3: tersentak saat not "beda" */
const oddAt = (t: number) => hold(t, BEATS.odd, END("p3") - 0.1, 0.1, 0.2);
/** tips: permen dibawa ke mulut, lalu tangan turun */
const feedAt = (t: number) => hold(t, BEATS.gum, BEATS.chew - 0.05, 0.4, 0.3);
/** gelembung: membesar dari `bubble` sampai `pop` */
const bubbleAt = (t: number) => (t >= BEATS.pop ? 0 : pr(t, BEATS.bubble, BEATS.pop - BEATS.bubble, EASE.out));
/** mulut mengunyah 3× di antara chew dan bubble */
const chewAt = (t: number) => {
  const d = t - BEATS.chew;
  const span = BEATS.bubble - BEATS.chew;
  if (d < 0 || d > span) return 0;
  return Math.abs(Math.sin((d / span) * Math.PI * 3));
};
const pointAt = (t: number) => hold(t, BEATS.teamA - 0.25, BEATS.teamB - 0.1, 0.2, 0.2);

/* ------------------------------- kamera ------------------------------- */

type Pose = { x: number; y: number; z: number; lx: number; ly: number; lz: number; fov: number };
const FOV = 66.6;
const P = (x: number, y: number, z: number, ly: number, lx = 0, lz = 0.3): Pose => ({ x, y, z, lx, ly, lz, fov: FOV });
const POSES: Record<SceneId, Pose> = {
  hook: P(0, 2.45, 5.7, 1.95, 0),
  // si biru di kanan layar, panel info di kiri
  p1: P(-0.85, 2.5, 5.6, 2.0, -0.85),
  p2: P(-0.85, 2.5, 5.4, 2.05, -0.85),
  p3: P(-0.85, 2.5, 5.6, 2.0, -0.85),
  // tips: lebih dekat ke wajah supaya gelembung terlihat
  tips: P(0.05, 2.45, 4.6, 2.05, 0.05),
  komen: P(0.6, 2.6, 6.8, 2.0, 0.6),
};

const SHAKES = [
  { at: BEATS.shake, amp: 0.04 },
  { at: BEATS.odd, amp: 0.025 },
  { at: BEATS.pop, amp: 0.035 },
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
const hookClose = (f: V3): Pose => ({ x: f[0], y: f[1] - 0.05, z: f[2] + 2.9, lx: f[0], ly: f[1] - 0.45, lz: f[2], fov: FOV });

export const cameraAt = (t: number): Pose => {
  let pose = POSES[SCENES[0].id];
  for (const s of SCENES.slice(1)) pose = lerpPose(pose, POSES[s.id], pr(t, s.start, 0.35, EASE.inOut));
  // hook: mulai close-up wajah (penghenti scroll di frame 0), lalu tarik keluar setelah zoom dracin
  pose = lerpPose(pose, hookClose(FACE), 1 - pr(t, 0.85, 0.45, EASE.inOut));
  const sh = shakeAt(t);
  // whip: tiap scene baru kamera menyentak dari samping lalu mendarat
  const whip = SCENES.slice(1).reduce((m, s, i) => m + (t >= s.start ? (i % 2 ? -1 : 1) * 0.35 * (1 - pr(t, s.start, 0.35, EASE.out)) : 0), 0);
  const push = PUNCHES.reduce((m, a) => m + punch(t, a, 0.4), 0) * 0.3;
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

const BLINKS = [4.6, 9.2, 15.6, 21.0, 26.4];

const faceAt = (t: number): FaceState => {
  const blink = BLINKS.some((b) => Math.abs(t - b) < 0.05) ? 0.1 : 1;
  const cover = coverAt(t);
  const scratch = scratchAt(t);
  const odd = oddAt(t);
  const chew = chewAt(t);
  const bub = bubbleAt(t);
  const popped = hold(t, BEATS.pop, END("tips"), 0.1, 0.2);
  const nod = t >= BEATS.play && t < END("p1") ? 1 : 0;
  return {
    eyeOpen: cover > 0.5 ? 0.25 : bub > 0.05 ? 0.6 : blink,
    pain: cover * 0.55,
    frown: cover * 0.4,
    sad: Math.max(cover * 0.5, scratch * 0.6),
    shock: Math.max(odd * 0.8, punch(t, BEATS.pop, 0.4) * 0.8),
    surprise: Math.max(odd * 0.6, popped * 0.5),
    open: Math.max(chew * 0.45, bub > 0.05 ? 0.25 : 0, odd * 0.4),
    smile: Math.max(nod * 0.75, hold(t, BEATS.full, END("tips"), 0.2, 0.2), hold(t, S("komen"), END("komen"), 0.3, 0.2) * 0.75),
    blush: 0.3 + popped * 0.4,
  };
};

type Posed = NonNullable<React.ComponentProps<typeof Character3D>["onPosed"]>;

const SiBiru: React.FC<{ t: number; onPosed: Posed }> = ({ t, onPosed }) => {
  const cover = coverAt(t);
  const nod = NODS().reduce((m, a) => m + punch(t, a, 0.3), 0);
  const fastNod = [0, 1, 2].reduce((m, i) => m + punch(t, BEATS.fast + i * 0.22, 0.18), 0);
  const scratch = scratchAt(t);
  const sw = scratchSwing(t);
  const odd = oddAt(t);
  const jolt = punch(t, BEATS.odd, 0.35);
  const feed = feedAt(t);
  const chew = chewAt(t);
  const point = pointAt(t);
  const wave = hold(t, BEATS.teamB, END("komen") - 0.1, 0.3, 0.3);
  const land = SCENES.slice(1).reduce((m, sc) => m + punch(t, sc.start + 0.05, 0.3), 0);

  const bones: BoneOverride = {
    spine_01: [land * 0.05 - jolt * 0.1 + cover * 0.08, 0, 0],
    spine_02: [-odd * 0.05, 0, 0],
    // bahu naik saat menekan headphone (simetris)
    clavicle_l: [0, 0, cover * 0.1],
    clavicle_r: [0, 0, -cover * 0.1],
    Head: [
      nod * 0.16 + fastNod * 0.1 + cover * 0.1 - jolt * 0.15 + chew * 0.04,
      // geleng sekali (mencoba mengusir lagu), lalu menoleh ke panel saat penasaran
      wobble(t, BEATS.shake, 0.7, 20) * 0.35 * cover + scratch * 0.12 - point * 0.2,
      scratch * 0.12,
    ],
    // tunjuk (FK) & lambai; sentuhan wajah lewat IK `reach`
    upperarm_r: [point * 0.95, 0, -point * 0.55],
    lowerarm_r: [point * 0.15, 0, 0],
    upperarm_l: [0, 0, wave * 1.75],
    lowerarm_l: [-wave * 1.05, 0, 0],
  };

  const reach: ReachSpec =
    t < S("p1")
      ? {
          // kedua telapak menekan cup headphone (sedikit di depan & atas telinga)
          r: { to: "earR", w: cover, nudge: [0.04, -0.16, 0.06], out: 0.1 },
          l: { to: "earL", w: cover, nudge: [-0.04, -0.16, 0.06], out: 0.1 },
        }
      : t < S("tips")
        ? { r: { to: "earR", w: scratch, nudge: [0.04, 0.12 + sw * 0.4, 0.12], out: 0.06 } }
        : { r: { to: "mouth", w: feed, nudge: [-0.02, -0.04, 0], out: 0.2 } };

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
        { clip: "Sitting_Idle_Loop", at: S("tips") - 0.1, fade: 0.25 },
        { clip: "Sitting_Talking_Loop", at: S("komen"), fade: 0.3 },
      ]}
      bones={bones}
      reach={reach}
      position={[0, 0, 0]}
      scale={CHAR_SCALE}
      onPosed={onPosed}
    />
  );
};

/* --------------------------- permen & gelembung --------------------------- */

/** butir permen karet: di tangan kanan sejak muncul sampai masuk mulut */
const Gum: React.FC<{ t: number; groupRef: React.RefObject<THREE.Group | null> }> = ({ t, groupRef }) => {
  const k = pr(t, BEATS.gum - 0.15, 0.2, EASE.back) * (1 - pr(t, BEATS.chew - 0.15, 0.1, EASE.in));
  return (
    <group ref={groupRef} visible={k > 0.01}>
      <mesh scale={[k * 1.3, k * 0.7, k]}>
        <sphereGeometry args={[0.06, 16, 12]} />
        <meshStandardMaterial color="#ff8fc8" roughness={0.5} />
      </mesh>
    </group>
  );
};

/** gelembung permen karet pink dari mulut, membesar lalu pecah (posisi diatur di onPosed) */
const Bubble: React.FC<{ t: number; groupRef: React.RefObject<THREE.Group | null> }> = ({ t, groupRef }) => {
  const b = bubbleAt(t);
  return (
    <group ref={groupRef} visible={b > 0.01}>
      <mesh scale={0.05 + 0.3 * b}>
        <sphereGeometry args={[1, 32, 24]} />
        <meshStandardMaterial color="#ff9ad0" roughness={0.25} transparent opacity={0.88} />
      </mesh>
      {/* kilau kecil */}
      <mesh position={[-0.1 * b, 0.12 * b, 0.25 * b + 0.04]} scale={0.02 + 0.04 * b}>
        <sphereGeometry args={[1, 12, 10]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
    </group>
  );
};
const bubbleRadius = (t: number) => 0.05 + 0.3 * bubbleAt(t);

/* ------------------------------- kamar malam ------------------------------- */

const Room: React.FC<{ t: number }> = ({ t }) => {
  // LED strip berkedip sekali di tiap "ulang", lalu kembali tenang
  const flash = punch(t, BEATS.loop, 0.5) + punch(t, BEATS.ulang, 0.4) * 0.6 + punch(t, BEATS.odd, 0.4) * 0.5;
  return (
    <group>
      <mesh position={[0, 3, -1.75]}>
        <planeGeometry args={[14, 8]} />
        <meshStandardMaterial color="#173540" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0, 1]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[14, 9]} />
        <meshStandardMaterial color="#2c4650" roughness={0.9} />
      </mesh>
      {/* karpet bulat */}
      <mesh position={[0, 0.01, 0.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.6, 40]} />
        <meshStandardMaterial color="#e0a526" roughness={1} />
      </mesh>
      {/* LED strip toska di dinding atas */}
      <mesh position={[0, 4.3, -1.7]}>
        <boxGeometry args={[9, 0.06, 0.04]} />
        <meshStandardMaterial color="#7ef0e0" emissive="#1fd1b8" emissiveIntensity={1.5 + flash * 2.5} />
      </mesh>
      {/* rak piringan hitam di kiri */}
      <group position={[-1.95, 3.0, -1.7]}>
        <mesh>
          <boxGeometry args={[1.4, 0.08, 0.3]} />
          <meshStandardMaterial color="#8a5a3a" />
        </mesh>
        {[-0.45, 0, 0.45].map((x, i) => (
          <group key={i} position={[x, 0.36, 0.05]}>
            <mesh>
              <circleGeometry args={[0.3, 32]} />
              <meshStandardMaterial color="#111318" roughness={0.4} />
            </mesh>
            <mesh position={[0, 0, 0.01]}>
              <circleGeometry args={[0.1, 20]} />
              <meshStandardMaterial color={["#ff5d73", "#ffd84d", "#5dd6ff"][i]} />
            </mesh>
          </group>
        ))}
      </group>
      {/* poster not musik + stiker handle */}
      <group position={[1.95, 3.25, -1.72]}>
        <mesh>
          <boxGeometry args={[0.85, 1.1, 0.03]} />
          <meshStandardMaterial color="#ffd84d" />
        </mesh>
        <mesh position={[0, 0.1, 0.02]}>
          <circleGeometry args={[0.25, 24]} />
          <meshStandardMaterial color="#1c1830" />
        </mesh>
        <HandleDecal position={[0, -0.75, 0]} width={0.62} />
      </group>
      {/* speaker di kanan, membran berdenyut di ketukan "ulang" */}
      <group position={[2.6, 0.55, -0.9]}>
        <mesh>
          <boxGeometry args={[0.6, 1.1, 0.5]} />
          <meshStandardMaterial color="#1c1a26" roughness={0.6} />
        </mesh>
        {[0.22, -0.2].map((y, i) => (
          <mesh key={i} position={[0, y, 0.26]} scale={1 + (punch(t, BEATS.loop, 0.3) + punch(t, BEATS.ulang, 0.3)) * 0.15}>
            <circleGeometry args={[i ? 0.2 : 0.12, 24]} />
            <meshStandardMaterial color="#3a3550" />
          </mesh>
        ))}
      </group>
      {/* bean bag */}
      <mesh position={[0, 0.42, -0.15]} scale={[1.25, 0.55, 1.1]}>
        <sphereGeometry args={[0.9, 32, 24]} />
        <meshStandardMaterial color="#2bb3a0" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.95, -0.7]} scale={[1.1, 0.8, 0.5]}>
        <sphereGeometry args={[0.8, 28, 20]} />
        <meshStandardMaterial color="#33c4b0" roughness={0.85} />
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
/** posisi layar gelembung (untuk teks "POP!") */
export const bubbleScreen = (t: number) => toScreen(t, [FACE[0], FACE[1] - 0.3, FACE[2] + 0.45]);

/* -------------------------------- scene ------------------------------- */

export const Scene3D: React.FC<{ width: number; height: number }> = ({ width, height }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cam = cameraAt(t);
  const gumRef = useRef<THREE.Group>(null);
  const bubbleRef = useRef<THREE.Group>(null);
  const onPosed: Posed = ({ hands, face, headForward }) => {
    if (hands.r) gumRef.current?.position.copy(hands.r).addScaledVector(headForward, 0.05);
    const b = bubbleRef.current;
    if (b) b.position.copy(face("mouth")).addScaledVector(headForward, bubbleRadius(t) * 0.9);
  };
  const flash = punch(t, BEATS.loop, 0.5);
  return (
    <ThreeCanvas width={width} height={height} camera={{ fov: FOV, position: [0, 2.6, 7.8] }}>
      <Camera pose={cam} />
      <ambientLight intensity={0.6} color="#d2f5ff" />
      <directionalLight position={[-3, 5, 4]} intensity={0.8} color="#ffffff" />
      {/* cahaya toska dari LED + ungu dari layar */}
      <pointLight position={[0, 3.6, 1.6]} intensity={2.0 + flash * 3} distance={8} color="#7ef0e0" />
      <pointLight position={[-2, 2.0, 1.5]} intensity={1.2} distance={6} color="#b98cff" />
      <Room t={t} />
      <SiBiru t={t} onPosed={onPosed} />
      <Gum t={t} groupRef={gumRef} />
      <Bubble t={t} groupRef={bubbleRef} />
    </ThreeCanvas>
  );
};
