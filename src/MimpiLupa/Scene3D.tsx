// Scene 3D "mimpi cepat lupa" — kamar malam, si biru (side merah bata, piyama navy) duduk di kasur. Hook: tidur
// (kepala tertunduk, mata terpejam) → bangun mendadak → garuk kepala bingung (IK ke telinga, garukan 3×).
// p1–p3: menatap panel, bingung. Tips: buku catatan di tangan kiri (di depan perut), tangan kanan menulis (IK ke
// tulang hand_l, goresan kecil kiri-kanan). Komen: tunjuk & lambai. Gelembung mimpi digambar di overlay.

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
import { BEATS, PUNCHES, SHAKES } from "./beats";
import { ASK_LINES, END, S, SCENES, SCRIPT } from "./script";
import { VO } from "./vo.generated";

const PAL = { ...PALETTES.night, seat: "#e9e4f5", seat2: "#ffd84d" };
const WARDROBE: Wardrobe = { hair: "side", outfit: "shirt", accessories: [] };
const COLORS = { shirt: "#2b3a6b", hair: "#b5523b", pants: "#2b3a6b" };

/** penanya: A di kiri (menghadap kanan), B di kanan (menghadap kiri) */
const ASK_SPEC: AskSpec = {
  a: { x: -2.05, z: 0.4, rot: 0.6, wardrobe: {"hair": "ponytail", "outfit": "hoodie", "accessories": []}, colors: {"shirt": "#c9a0ff", "hair": "#e8c15a", "pants": "#2f3a4b"} },
  b: { x: 2.05, z: 0.5, rot: -0.6, wardrobe: {"hair": "side", "outfit": "doctor", "accessories": ["glasses_square"]}, colors: {"shirt": "#ffffff", "hair": "#5a3420", "pants": "#2f3a4b"} },
  lines: ASK_LINES,
};

const RIG = makeCameraRig(askRig(ASK_SPEC, { scenes: SCENES, shakes: SHAKES, punches: PUNCHES, closeDist: 3.6 }));
export const { Camera, toScreen } = RIG;
export const ASK = makeAsk({ script: SCRIPT, vo: VO, spec: ASK_SPEC, toScreen, baseFace: (t) => RIG.faceScreen(t), votes: [BEATS.teamA, BEATS.teamB] });
/** wajah yang disorot: si biru, atau penanya di gilirannya */
export const faceScreen = ASK.faceScreen;

const sleepAt = (t: number) => (t < BEATS.wake ? 1 : 1 - pr(t, BEATS.wake, 0.12));
const scratchAt = (t: number) => Math.max(hold(t, BEATS.forget - 0.25, S("p1") + 0.1, 0.25, 0.3), hold(t, BEATS.cover - 0.1, END("p3") - 0.15, 0.25, 0.25));
const bookAt = (t: number) => hold(t, S("tips") + 0.2, END("tips") - 0.15, 0.3, 0.25);
const writeAt = (t: number) => hold(t, BEATS.write - 0.2, END("tips") - 0.2, 0.25, 0.25);
const pointAt = (t: number) => hold(t, BEATS.teamA - 0.25, BEATS.teamB - 0.1, 0.2, 0.2);

const BLINKS = [4.4, 8.9, 14.0, 24.2];

const faceAt = (t: number): FaceState => {
  const blink = BLINKS.some((b) => Math.abs(t - b) < 0.05) ? 0.1 : 1;
  const sl = sleepAt(t);
  const woke = hold(t, BEATS.wake, BEATS.forget, 0.08, 0.2);
  const confused = scratchAt(t);
  return {
    eyeOpen: sl > 0.5 ? 0.06 : blink,
    sleepy: sl * 0.7,
    smile: Math.max(sl * 0.7, hold(t, BEATS.before, END("tips"), 0.2, 0.2) * 0.7, hold(t, S("komen"), END("komen"), 0.3, 0.2) * 0.75),
    shock: woke * 0.8,
    surprise: Math.max(woke, confused * 0.3),
    sad: confused * 0.7,
    open: woke * 0.5,
    blush: 0.3,
  };
};

type Posed = NonNullable<React.ComponentProps<typeof Character3D>["onPosed"]>;

const SiBiru: React.FC<{ t: number; onPosed: Posed }> = ({ t, onPosed }) => {
  const sl = sleepAt(t);
  const jolt = punch(t, BEATS.wake, 0.35);
  const scratch = scratchAt(t);
  const book = bookAt(t);
  const point = pointAt(t);
  const wave = hold(t, BEATS.teamB, END("komen") - 0.1, 0.3, 0.3);
  const land = SCENES.slice(1).reduce((m, sc) => m + punch(t, sc.start + 0.05, 0.3), 0);
  const sw = strokes(t, BEATS.forget, S("p1") + 0.1, 3) * 0.12 + strokes(t, BEATS.cover, END("p3") - 0.2, 3) * 0.12;

  const bones: BoneOverride = {
    spine_01: [land * 0.05 + sl * 0.18 - jolt * 0.25 + book * 0.12, 0, 0],
    Head: [sl * 0.4 - jolt * 0.2 + book * 0.3, -point * 0.2, scratch * 0.15],
    upperarm_r: [point * 0.95, 0, -point * 0.55],
    lowerarm_r: [point * 0.15, 0, 0],
    // tips: buku di tangan kiri, diangkat ke depan perut
    upperarm_l: [book * 0.45, 0, wave * 1.75],
    lowerarm_l: [book * 0.9 - wave * 1.05, 0, 0],
  };
  const reach: ReachSpec | undefined =
    scratch > 0.01
      ? { r: { to: "earR", w: scratch, nudge: [0.04, 0.12 + sw, 0.12], out: 0.06 } }
      : writeAt(t) > 0.01
        ? { r: { to: { bone: "hand_l", offset: [-0.16 + strokes(t, BEATS.write, END("tips") - 0.3, 6) * 0.05, 0.08, 0.02] }, w: writeAt(t) } }
        : undefined;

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
        { clip: "Sitting_Idle_Loop", at: S("tips") - 0.1, fade: 0.25 },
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

/** buku catatan kuning (di tangan kiri) + pensil (di tangan kanan) */
const Notebook: React.FC<{ bookRef: React.RefObject<THREE.Group | null>; penRef: React.RefObject<THREE.Group | null> }> = ({ bookRef, penRef }) => (
  <>
    <group ref={bookRef}>
      <mesh rotation={[-0.9, 0, 0]}>
        <boxGeometry args={[0.34, 0.26, 0.03]} />
        <meshStandardMaterial color="#ffd84d" />
      </mesh>
      <mesh position={[0, 0.012, 0.012]} rotation={[-0.9, 0, 0]}>
        <planeGeometry args={[0.3, 0.22]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
    </group>
    <group ref={penRef}>
      <mesh rotation={[0.5, 0, 0.4]}>
        <cylinderGeometry args={[0.012, 0.012, 0.2, 8]} />
        <meshStandardMaterial color="#e5484d" />
      </mesh>
    </group>
  </>
);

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
    <mesh position={[0.2, 0.15, 0.03]}>
      <circleGeometry args={[0.22, 24]} />
      <meshStandardMaterial color="#fff3c4" emissive="#ffe38a" emissiveIntensity={1} />
    </mesh>
  </group>
);

export const Scene3D: React.FC<{ width: number; height: number }> = ({ width, height }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const bookRef = useRef<THREE.Group>(null);
  const penRef = useRef<THREE.Group>(null);
  const book = bookAt(t);
  const onPosed: Posed = ({ hands }) => {
    const b = bookRef.current;
    const p = penRef.current;
    if (b) {
      b.visible = book > 0.05;
      if (hands.l) b.position.copy(hands.l).add(new THREE.Vector3(-0.1, 0.05, 0.05));
    }
    if (p) {
      p.visible = book > 0.05;
      if (hands.r) p.position.copy(hands.r).add(new THREE.Vector3(0, -0.02, 0.04));
    }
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
      <Notebook bookRef={bookRef} penRef={penRef} />
    </ThreeCanvas>
  );
};
