// Scene 3D "kaget kayak jatuh pas mau tidur" — si biru (ponytail hitam, piyama biru muda) duduk di tepi kasur
// kamar malam (jendela bulan, meja lampu + jam weker). Hook: terkantuk, kepala jatuh pelan, lalu TERSENTAK
// (badan ke belakang, kedua lengan terlempar simetris, mata melotot). p1: merosot rileks, mata terpejam.
// p2: sentakan kedua lebih kecil → lega. p3: mug kopi di tangan kanan, diminum (IK ke mulut) → mata melek.
// Tips: mug ditaruh di meja, jempol 👍. Komen: tunjuk & lambai. Gerak diskret per ketukan.

import { ThreeCanvas } from "@remotion/three";
import React, { useRef } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import type { FaceState } from "../brand/cartoonBody";
import { BoneOverride, Character3D } from "../brand/Character3D";
import type { ReachSpec } from "../brand/reachIK";
import { hold, pr, punch } from "../brand/short/anim";
import { FOV, makeCameraRig } from "../brand/short/camera";
import { PALETTES, SetLights, SetRoom } from "../brand/short/sets";
import type { Wardrobe } from "../brand/wardrobe";
import { EASE } from "../lib/motion";
import { BEATS, PUNCHES, SHAKES } from "./beats";
import { END, S, SCENES } from "./script";

const PAL = PALETTES.night;
const WARDROBE: Wardrobe = { hair: "ponytail", outfit: "shirt", accessories: [] };
const COLORS = { shirt: "#9fd3ff", hair: "#1b1b22", pants: "#7aa7d9" };

export const { Camera, faceScreen, toScreen } = makeCameraRig({ scenes: SCENES, shakes: SHAKES, punches: PUNCHES });

/* ------------------------------ ketukan tubuh ------------------------------ */

/** hook: kantuk → kepala jatuh (sebelum sentakan) */
const dozeAt = (t: number) => (t < BEATS.jolt ? pr(t, BEATS.droop, BEATS.jolt - BEATS.droop, EASE.in) : 0);
/** sentakan besar hook (lalu pelan reda sampai akhir hook) */
const joltAt = (t: number) => hold(t, BEATS.jolt, S("p1") - 0.1, 0.08, 0.35);
const relaxAt = (t: number) => hold(t, BEATS.relax, END("p1") - 0.1, 0.4, 0.2);
const jerkAt = (t: number) => hold(t, BEATS.jerk, BEATS.safe, 0.07, 0.4);
const mugAt = (t: number) => hold(t, S("p3") + 0.2, BEATS.noCoffee, 0.3, 0.3);
const sipAt = (t: number) => hold(t, BEATS.coffee - 0.25, BEATS.coffee + 0.7, 0.25, 0.3);
const thumbAt = (t: number) => hold(t, BEATS.normal - 0.15, END("tips") - 0.1, 0.25, 0.2);
const pointAt = (t: number) => hold(t, BEATS.teamA - 0.25, BEATS.teamB - 0.1, 0.2, 0.2);

const BLINKS = [4.2, 13.1, 17.0, 21.2, 25.6];

const faceAt = (t: number): FaceState => {
  const blink = BLINKS.some((b) => Math.abs(t - b) < 0.05) ? 0.1 : 1;
  const sleepyHook = t < BEATS.jolt ? 1 : 0;
  const jolt = joltAt(t);
  const relax = relaxAt(t);
  const jerk = jerkAt(t);
  const awake = hold(t, BEATS.coffee + 0.5, END("p3"), 0.15, 0.2);
  return {
    eyeOpen: sleepyHook ? 0.18 - dozeAt(t) * 0.1 : relax > 0.5 ? 0.1 : t >= BEATS.tired && t < BEATS.coffee ? 0.35 : blink,
    sleepy: Math.max(sleepyHook, relax * 0.8, t >= BEATS.tired && t < BEATS.coffee ? 0.7 : 0),
    shock: Math.max(jolt * 0.95, jerk * 0.7, awake * 0.6),
    surprise: Math.max(jolt, jerk * 0.7, awake),
    open: Math.max(jolt * 0.7 * (1 - pr(t, BEATS.jolt + 0.9, 0.4)), jerk * 0.5, sleepyHook * 0.15),
    sad: hold(t, BEATS.stress, BEATS.coffee, 0.15, 0.2) * 0.8,
    smile: Math.max(hold(t, BEATS.safe, END("p2"), 0.2, 0.2) * 0.7, thumbAt(t), hold(t, S("komen"), END("komen"), 0.3, 0.2) * 0.75),
    blush: 0.3,
  };
};

type Posed = NonNullable<React.ComponentProps<typeof Character3D>["onPosed"]>;

const SiBiru: React.FC<{ t: number; onPosed: Posed }> = ({ t, onPosed }) => {
  const doze = dozeAt(t);
  const nod = punch(t, 0.25, 0.5) * 0.5 + punch(t, 0.7, 0.4) * 0.4;
  const jolt = joltAt(t);
  const snap = punch(t, BEATS.jolt, 0.35);
  const relax = relaxAt(t);
  const drop = punch(t, BEATS.fall, 0.35);
  const jerk = jerkAt(t);
  const thumb = thumbAt(t);
  const point = pointAt(t);
  const wave = hold(t, BEATS.teamB, END("komen") - 0.1, 0.3, 0.3);
  const land = SCENES.slice(1).reduce((m, sc) => m + punch(t, sc.start + 0.05, 0.3), 0);
  // lengan terlempar ke samping (simetris) saat tersentak
  const fling = Math.max(jolt * 0.9, jerk * 0.55);

  const bones: BoneOverride = {
    spine_01: [land * 0.05 + doze * 0.25 + relax * 0.2 - snap * 0.35 - jolt * 0.08 + drop * 0.1, 0, 0],
    spine_02: [doze * 0.1 + relax * 0.1, 0, 0],
    clavicle_l: [0, 0, fling * 0.25 - relax * 0.08],
    clavicle_r: [0, 0, -fling * 0.25 + relax * 0.08],
    Head: [doze * 0.55 + nod * 0.3 + relax * 0.25 - snap * 0.3 + drop * 0.15, -point * 0.2, doze * 0.15],
    upperarm_r: [point * 0.95, 0, -fling * 1.1 - point * 0.55],
    lowerarm_r: [point * 0.15, 0, -fling * 0.6],
    upperarm_l: [thumb * 1.1, 0, fling * 1.1 + wave * 1.75 + thumb * 0.2],
    lowerarm_l: [thumb * 0.5 - wave * 1.05, 0, fling * 0.6],
  };

  // p3: mug di tangan kanan; diminum = telapak ke depan mulut (IK)
  const reach: ReachSpec | undefined = t >= S("p3") && t < S("tips") ? { r: { to: "mouth", w: sipAt(t), nudge: [0, -0.1, 0], out: 0.32 } } : undefined;

  return (
    <Character3D
      look="cartoon"
      face={faceAt(t)}
      wardrobe={WARDROBE}
      colors={COLORS}
      t={t}
      clips={[
        { clip: "Sitting_Idle_Loop", at: 0 },
        { clip: "Sitting_Talking_Loop", at: S("p2"), fade: 0.3 },
        { clip: "Sitting_Idle_Loop", at: S("p3") - 0.1, fade: 0.25 },
        { clip: "Sitting_Talking_Loop", at: S("komen"), fade: 0.3 },
      ]}
      bones={bones}
      reach={reach}
      position={[0, 0, 0]}
      scale={1.75}
      onPosed={onPosed}
    />
  );
};

/* ------------------------------ props ------------------------------ */

const Mug: React.FC<{ groupRef: React.RefObject<THREE.Group | null>; color?: string }> = ({ groupRef, color = "#ffffff" }) => (
  <group ref={groupRef}>
    <mesh>
      <cylinderGeometry args={[0.1, 0.09, 0.2, 20]} />
      <meshStandardMaterial color={color} roughness={0.5} />
    </mesh>
    <mesh position={[0, 0.095, 0]}>
      <cylinderGeometry args={[0.085, 0.085, 0.01, 20]} />
      <meshStandardMaterial color="#5a3420" />
    </mesh>
    <mesh position={[0.11, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.05, 0.015, 8, 16]} />
      <meshStandardMaterial color={color} />
    </mesh>
  </group>
);

/** meja samping: lampu tidur + jam weker (lompat sekali saat "jam") + mug (muncul di meja saat tips) */
const Nightstand: React.FC<{ t: number }> = ({ t }) => {
  const ring = punch(t, BEATS.sameTime, 0.3);
  const mugBack = pr(t, BEATS.noCoffee, 0.3, EASE.back);
  return (
    <group position={[1.75, 0, -0.6]}>
      <mesh position={[0, 0.45, 0]}>
        <boxGeometry args={[0.8, 0.9, 0.7]} />
        <meshStandardMaterial color="#7a5638" roughness={0.8} />
      </mesh>
      {/* lampu tidur */}
      <mesh position={[-0.18, 1.05, -0.1]}>
        <cylinderGeometry args={[0.05, 0.08, 0.3, 12]} />
        <meshStandardMaterial color="#d9c7a6" />
      </mesh>
      <mesh position={[-0.18, 1.35, -0.1]}>
        <coneGeometry args={[0.22, 0.3, 20, 1, true]} />
        <meshStandardMaterial color="#ffe2a8" emissive="#ffc46b" emissiveIntensity={0.9} side={THREE.DoubleSide} />
      </mesh>
      {/* jam weker */}
      <group position={[0.2, 1.05 + ring * 0.08, 0.1]} rotation={[0, -0.3, ring * 0.2]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.14, 0.14, 0.08, 24]} />
          <meshStandardMaterial color="#e5484d" />
        </mesh>
        <mesh position={[0, 0, 0.045]}>
          <circleGeometry args={[0.11, 24]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0, 0.03, 0.05]}>
          <boxGeometry args={[0.012, 0.07, 0.005]} />
          <meshStandardMaterial color="#111" />
        </mesh>
        <mesh position={[0.025, 0, 0.05]} rotation={[0, 0, -Math.PI / 2]}>
          <boxGeometry args={[0.01, 0.05, 0.005]} />
          <meshStandardMaterial color="#111" />
        </mesh>
      </group>
      {mugBack > 0.01 && (
        <group position={[0.05, 1.0, 0.22]} scale={mugBack}>
          <mesh>
            <cylinderGeometry args={[0.1, 0.09, 0.2, 20]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
        </group>
      )}
    </group>
  );
};

/** jendela malam dengan bulan sabit + bintang */
const MoonWindow: React.FC = () => (
  <group position={[-1.9, 3.1, -1.72]}>
    <mesh>
      <boxGeometry args={[1.4, 1.2, 0.04]} />
      <meshStandardMaterial color="#2a2f50" />
    </mesh>
    <mesh position={[0, 0, 0.025]}>
      <planeGeometry args={[1.25, 1.05]} />
      <meshStandardMaterial color="#0d1230" />
    </mesh>
    <mesh position={[0.25, 0.2, 0.03]}>
      <circleGeometry args={[0.2, 24]} />
      <meshStandardMaterial color="#fff3c4" emissive="#ffe38a" emissiveIntensity={1} />
    </mesh>
    <mesh position={[0.33, 0.26, 0.035]}>
      <circleGeometry args={[0.18, 24]} />
      <meshStandardMaterial color="#0d1230" />
    </mesh>
    {[[-0.4, 0.3], [-0.2, -0.25], [0.35, -0.3], [-0.45, -0.05]].map(([x, y], i) => (
      <mesh key={i} position={[x, y, 0.03]}>
        <planeGeometry args={[0.05, 0.05]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.8} />
      </mesh>
    ))}
  </group>
);

/* ------------------------------ scene ------------------------------ */

export const Scene3D: React.FC<{ width: number; height: number }> = ({ width, height }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const mugRef = useRef<THREE.Group>(null);
  const mug = mugAt(t);
  const onPosed: Posed = ({ hands, face, headForward }) => {
    const m = mugRef.current;
    if (!m) return;
    m.visible = mug > 0.02 && t < BEATS.noCoffee;
    m.scale.setScalar(Math.max(0.001, mug));
    if (hands.r) m.position.copy(hands.r).addScaledVector(headForward, 0.08);
    // miringkan mug ke mulut saat diminum
    const sip = sipAt(t);
    m.lookAt(face("mouth"));
    m.rotateX(-Math.PI / 2 + sip * 0.6);
  };
  return (
    <ThreeCanvas width={width} height={height} camera={{ fov: FOV, position: [0, 2.6, 7.8] }}>
      <Camera t={t} />
      <SetLights t={t} palette={PAL} flashes={[BEATS.jolt, BEATS.jerk]} ambient={0.55} />
      <SetRoom t={t} palette={PAL} seat="bed" flashes={[BEATS.jolt]}>
        <MoonWindow />
        <Nightstand t={t} />
      </SetRoom>
      <SiBiru t={t} onPosed={onPosed} />
      <Mug groupRef={mugRef} />
    </ThreeCanvas>
  );
};
