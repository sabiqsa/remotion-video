// Scene 3D "ngiler pas tidur" — kamar malam, si biru (bowl cokelat, kaos abu) tertidur duduk di tepi kasur:
// kepala miring ke kanan layar, mulut mangap, air liur (tetes biru memanjang dari sudut mulut, menempel ke
// titik mulut lewat onPosed) → tersentak bangun & mengelap mulut (IK). p3: memperagakan lagi (miring + mangap
// + tetes). Tips: mengelap mulut, lalu jempol 👍. Komen: tunjuk & lambai.

import { ThreeCanvas } from "@remotion/three";
import React, { useRef } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import type { FaceState } from "../brand/cartoonBody";
import { BoneOverride, Character3D } from "../brand/Character3D";
import type { ReachSpec } from "../brand/reachIK";
import { hold, pr, punch, strokes } from "../brand/short/anim";
import { askRig, AskSpec, makeAsk } from "../brand/short/askers";
import { FOV, makeCameraRig } from "../brand/short/camera";
import { PALETTES, SetLights, SetRoom } from "../brand/short/sets";
import type { Wardrobe } from "../brand/wardrobe";
import { EASE } from "../lib/motion";
import { BEATS, PUNCHES, SHAKES } from "./beats";
import { ASK_LINES, END, S, SCENES, SCRIPT } from "./script";
import { VO } from "./vo.generated";

const PAL = { ...PALETTES.night, seat: "#dfe6ff", seat2: "#7a8cff" };
const WARDROBE: Wardrobe = { hair: "bowl", outfit: "tee", accessories: [] };
const COLORS = { shirt: "#9aa4b2", hair: "#6b3f22", pants: "#3a3f4b" };

/** penanya: A di kiri (menghadap kanan), B di kanan (menghadap kiri) */
const ASK_SPEC: AskSpec = {
  a: { x: -2.05, z: 0.4, rot: 0.6, wardrobe: {"hair": "curly", "outfit": "shirt", "accessories": []}, colors: {"shirt": "#9fd3ff", "hair": "#e8c15a", "pants": "#2f3a4b"} },
  b: { x: 2.05, z: 0.5, rot: -0.6, wardrobe: {"hair": "comma", "outfit": "hoodie", "accessories": []}, colors: {"shirt": "#3a3550", "hair": "#6b3f22", "pants": "#2f3a4b"} },
  lines: ASK_LINES,
};

const RIG = makeCameraRig(askRig(ASK_SPEC, { scenes: SCENES, shakes: SHAKES, punches: PUNCHES }));
export const { Camera, toScreen } = RIG;
export const ASK = makeAsk({ script: SCRIPT, vo: VO, spec: ASK_SPEC, toScreen, baseFace: (t) => RIG.faceScreen(t), votes: [BEATS.teamA, BEATS.teamB] });
/** wajah yang disorot: si biru, atau penanya di gilirannya */
export const faceScreen = ASK.faceScreen;

/** tertidur (miring + mangap): hook sampai bangun, dan peragaan p3 */
const sleepAt = (t: number) => Math.max(t < BEATS.wake ? 1 : 1 - pr(t, BEATS.wake, 0.12), hold(t, BEATS.tilt - 0.1, END("p3") - 0.15, 0.35, 0.25));
/** panjang tetes air liur 0..1 */
export const droolAt = (t: number) =>
  Math.max(t < BEATS.wake ? pr(t, BEATS.drip, 1.3, EASE.inOut) : 1 - pr(t, BEATS.wake, 0.15), hold(t, BEATS.gape, END("p3") - 0.15, 0.9, 0.2) * pr(t, BEATS.gape, 1.2, EASE.inOut));
const wipeAt = (t: number) => Math.max(hold(t, BEATS.wake + 0.1, S("p1") + 0.2, 0.25, 0.3), hold(t, S("tips") + 0.2, BEATS.back + 0.5, 0.25, 0.3));
const thumbAt = (t: number) => hold(t, BEATS.back + 0.3, BEATS.nose - 0.1, 0.25, 0.25);
const pointAt = (t: number) => hold(t, BEATS.teamA - 0.25, BEATS.teamB - 0.1, 0.2, 0.2);

const BLINKS = [4.5, 9.6, 21.0, 25.0];

const faceAt = (t: number): FaceState => {
  const blink = BLINKS.some((b) => Math.abs(t - b) < 0.05) ? 0.1 : 1;
  const sl = sleepAt(t);
  const woke = hold(t, BEATS.wake, S("p1") + 0.3, 0.08, 0.3);
  return {
    eyeOpen: sl > 0.5 ? 0.06 : blink,
    sleepy: sl,
    open: Math.max(sl * 0.75, woke * 0.5),
    shock: woke * 0.85,
    surprise: woke,
    blush: 0.3 + woke * 0.4,
    smile: Math.max(thumbAt(t), hold(t, S("komen"), END("komen"), 0.3, 0.2) * 0.75, hold(t, BEATS.make, END("p2"), 0.3, 0.2) * 0.3),
  };
};

type Posed = NonNullable<React.ComponentProps<typeof Character3D>["onPosed"]>;

const SiBiru: React.FC<{ t: number; onPosed: Posed }> = ({ t, onPosed }) => {
  const sl = sleepAt(t);
  const jolt = punch(t, BEATS.wake, 0.35);
  const thumb = thumbAt(t);
  const point = pointAt(t);
  const wave = hold(t, BEATS.teamB, END("komen") - 0.1, 0.3, 0.3);
  const land = SCENES.slice(1).reduce((m, sc) => m + punch(t, sc.start + 0.05, 0.3), 0);

  const bones: BoneOverride = {
    spine_01: [land * 0.05 + sl * 0.15 - jolt * 0.3, 0, sl * 0.08],
    Head: [sl * 0.2 - jolt * 0.2, -point * 0.2, -sl * 0.42],
    upperarm_r: [point * 0.95, 0, -point * 0.55 - jolt * 0.5],
    lowerarm_r: [point * 0.15, 0, 0],
    upperarm_l: [thumb * 1.1, 0, wave * 1.75 + thumb * 0.2 + jolt * 0.5],
    lowerarm_l: [thumb * 0.5 - wave * 1.05, 0, 0],
  };
  // lap mulut: punggung tangan kanan menyapu mulut 2×
  const reach: ReachSpec = { r: { to: "mouth", w: wipeAt(t), nudge: [-0.15 + strokes(t, BEATS.wake + 0.2, S("p1") + 0.1, 2) * 0.2 + strokes(t, S("tips") + 0.3, BEATS.back + 0.4, 2) * 0.2, -0.04, 0], out: 0.14 } };

  return (
    <Character3D
      look="cartoon"
      face={ASK.speak(faceAt(t), t)}
      wardrobe={WARDROBE}
      colors={COLORS}
      t={t}
      clips={[
        { clip: "Sitting_Idle_Loop", at: 0 },
        { clip: "Sitting_Talking_Loop", at: S("p1"), fade: 0.3 },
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

/** tetes air liur: kapsul biru menggantung dari sudut mulut (ujung atas tetap, memanjang ke bawah) */
const Drool: React.FC<{ t: number; groupRef: React.RefObject<THREE.Group | null> }> = ({ t, groupRef }) => {
  const d = droolAt(t);
  const len = 0.04 + 0.42 * d;
  return (
    <group ref={groupRef} visible={d > 0.02}>
      <mesh position={[0, -len / 2, 0]}>
        <cylinderGeometry args={[0.014, 0.02, len, 10]} />
        <meshStandardMaterial color="#bfe8ff" transparent opacity={0.8} roughness={0.1} />
      </mesh>
      <mesh position={[0, -len, 0]}>
        <sphereGeometry args={[0.035, 14, 10]} />
        <meshStandardMaterial color="#bfe8ff" transparent opacity={0.85} roughness={0.1} />
      </mesh>
    </group>
  );
};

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
    <mesh position={[-0.25, 0.2, 0.03]}>
      <circleGeometry args={[0.2, 24]} />
      <meshStandardMaterial color="#fff3c4" emissive="#ffe38a" emissiveIntensity={1} />
    </mesh>
  </group>
);

export const Scene3D: React.FC<{ width: number; height: number }> = ({ width, height }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const droolRef = useRef<THREE.Group>(null);
  const onPosed: Posed = ({ face }) => {
    const g = droolRef.current;
    if (!g) return;
    // sudut mulut sisi kanan layar (kepala miring ke sana)
    const m = face("mouth");
    const c = face("cheekL");
    g.position.copy(m.lerp(c, 0.28));
  };
  return (
    <ThreeCanvas width={width} height={height} camera={{ fov: FOV, position: [0, 2.6, 7.8] }}>
      <Camera t={t} />
      <SetLights t={t} palette={PAL} ambient={0.55} flashes={[BEATS.wake]} />
      <SetRoom t={t} palette={PAL} seat="bed" flashes={[BEATS.wake]}>
        <MoonWindow />
      </SetRoom>
      <SiBiru t={t} onPosed={onPosed} />
      <ASK.Askers t={t} />
      <Drool t={t} groupRef={droolRef} />
    </ThreeCanvas>
  );
};
