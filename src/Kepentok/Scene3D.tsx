// Scene 3D "kelingking kaki kepentok" — si biru (bowl merah bata, jaket kuning) berdiri di ruang tengah hangat.
// Hook: kaki kanan menendang sudut kaki meja (DUK!), lalu melompat 3× dengan kaki kiri, kaki kanan ditekuk ke
// belakang, kedua tangan mengepal di dada, wajah meringis. p1–komen: duduk di bangku, kaki kanan agak
// diselonjorkan; cahaya merah berdenyut menempel di jari kaki kanan (tulang ball_r lewat onPosed). p2: kaki
// diayun sekali. p3: sentak tajam lalu 3 denyut. Tips: membungkuk & menggosok jari kaki (IK ke tulang ball_r).

import { ThreeCanvas } from "@remotion/three";
import React, { useRef } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import type { FaceState } from "../brand/cartoonBody";
import { BoneOverride, Character3D } from "../brand/Character3D";
import type { ReachSpec } from "../brand/reachIK";
import { hold, pr, punch, strokes } from "../brand/short/anim";
import { askRig, AskSpec, makeAsk } from "../brand/short/askers";
import { FOV, makeCameraRig, P } from "../brand/short/camera";
import { PALETTES, SetLights, SetRoom } from "../brand/short/sets";
import type { Wardrobe } from "../brand/wardrobe";
import { EASE } from "../lib/motion";
import { BEATS, PUNCHES, SHAKES } from "./beats";
import { ASK_LINES, END, S, SCENES, SCRIPT } from "./script";
import { VO } from "./vo.generated";

const PAL = PALETTES.warm;
const WARDROBE: Wardrobe = { hair: "bowl", outfit: "jacket", accessories: [] };
const COLORS = { shirt: "#ffd84d", hair: "#b5523b", pants: "#2f3a4b" };
/** sudut kaki meja yang ditendang */
export const TABLE_CORNER: [number, number, number] = [-0.3, 0.12, 1.15];

/** penanya: A di kiri (menghadap kanan), B di kanan (menghadap kiri) */
const ASK_SPEC: AskSpec = {
  a: { x: -2.05, z: 0.4, rot: 0.6, wardrobe: {"hair": "curly", "outfit": "tee", "accessories": []}, colors: {"shirt": "#7ef0c8", "hair": "#6b3f22", "pants": "#2f3a4b"} },
  b: { x: 2.05, z: 0.5, rot: -0.6, wardrobe: {"hair": "spiky", "outfit": "jacket", "accessories": ["sunglasses"]}, colors: {"shirt": "#3e7bfa", "hair": "#1b1b22", "pants": "#2f3a4b"} },
  lines: ASK_LINES,
};

const RIG = makeCameraRig(askRig(ASK_SPEC, {
  scenes: SCENES,
  shakes: SHAKES,
  punches: PUNCHES,
  closeUp: false,
  // hook: seluruh badan (berdiri) terlihat, termasuk kaki & meja
  poses: { hook: P(-0.15, 2.0, 8.4, 1.45, -0.15), tips: P(0.05, 1.95, 5.6, 1.25, 0.05) },
}));
export const { Camera, toScreen } = RIG;
export const ASK = makeAsk({ script: SCRIPT, vo: VO, spec: ASK_SPEC, toScreen, baseFace: (t) => headScreen(t), votes: [BEATS.teamA, BEATS.teamB] });
/** wajah yang disorot: si biru, atau penanya di gilirannya */
export const faceScreen = ASK.faceScreen;
const STAND_FACE: [number, number, number] = [0, 3.15, 0.85];
const SIT_FACE: [number, number, number] = [0.12, 2.32, 0.42];
export const headScreen = (t: number) => toScreen(t, t < S("p1") ? STAND_FACE : SIT_FACE);
export const toeScreen = (t: number) => toScreen(t, t < S("p1") ? TABLE_CORNER : [-0.25, 0.15, 1.05]);

/* ------------------------------ ketukan tubuh ------------------------------ */

const kickAt = (t: number) => Math.min(pr(t, 0.05, 0.25, EASE.in), 1 - pr(t, BEATS.hit, 0.2));
const painAt = (t: number) => hold(t, BEATS.hit, S("p1") + 0.6, 0.06, 0.4);
const hopY = (t: number) => BEATS.hops.reduce((m, a) => m + punch(t, a, 0.32), 0);
const rubAt = (t: number) => hold(t, BEATS.rub - 0.3, END("tips") - 0.2, 0.35, 0.3);
const throbAt = (t: number) => [0, 1, 2].reduce((m, i) => m + punch(t, BEATS.throb + i * 0.35, 0.3), 0);
const sharpAt = (t: number) => punch(t, BEATS.sharp, 0.35);
const pointAt = (t: number) => hold(t, BEATS.teamA - 0.25, BEATS.teamB - 0.1, 0.2, 0.2);

const BLINKS = [4.4, 8.0, 12.2, 22.8, 26.0];

const faceAt = (t: number): FaceState => {
  const blink = BLINKS.some((b) => Math.abs(t - b) < 0.05) ? 0.1 : 1;
  const pain = Math.max(painAt(t), sharpAt(t), throbAt(t) * 0.8, hold(t, S("p1"), BEATS.thin, 0.1, 0.4) * 0.5);
  const rub = rubAt(t);
  const calm = hold(t, BEATS.calm, END("tips"), 0.25, 0.2);
  return {
    eyeOpen: pain > 0.6 ? 0.15 : blink,
    pain,
    sad: Math.max(pain * 0.6, rub * 0.4 * (1 - calm)),
    surprise: hold(t, BEATS.force, BEATS.force + 0.6, 0.1, 0.25) * 0.8,
    shock: hold(t, BEATS.force, BEATS.force + 0.6, 0.1, 0.25) * 0.7,
    smile: Math.max(calm * 0.8, hold(t, S("komen"), END("komen"), 0.3, 0.2) * 0.75),
    blush: 0.35 + pain * 0.3,
  };
};

type Posed = NonNullable<React.ComponentProps<typeof Character3D>["onPosed"]>;

const SiBiru: React.FC<{ t: number; onPosed: Posed }> = ({ t, onPosed }) => {
  const standing = t < S("p1");
  const kick = kickAt(t);
  const pain = painAt(t);
  const hop = hopY(t);
  const lift = standing ? hold(t, BEATS.hit + 0.05, S("p1"), 0.15, 0.1) : 0;
  const swing = punch(t, BEATS.swing, 0.4);
  const sharp = sharpAt(t);
  const throb = throbAt(t);
  const rub = rubAt(t);
  const look = hold(t, S("p1") + 0.1, BEATS.thin + 0.6, 0.3, 0.3);
  const point = pointAt(t);
  const wave = hold(t, BEATS.teamB, END("komen") - 0.1, 0.3, 0.3);
  const land = SCENES.slice(1).reduce((m, sc) => m + punch(t, sc.start + 0.05, 0.3), 0);
  const fists = standing ? pain : 0;

  const bones: BoneOverride = standing
    ? {
        spine_01: [pain * 0.18, 0, 0],
        Head: [pain * 0.1 - punch(t, BEATS.hit, 0.3) * 0.25, 0, 0],
        clavicle_l: [0, 0, pain * 0.15],
        clavicle_r: [0, 0, -pain * 0.15],
        // tendang: paha kanan maju lalu ditekuk ke belakang selama melompat
        thigh_r: [-kick * 0.75 + lift * 0.35, 0, 0],
        calf_r: [lift * 1.4, 0, 0],
        upperarm_r: [fists * 0.55, 0, -fists * 0.25],
        lowerarm_r: [fists * 1.5, 0, 0],
        upperarm_l: [fists * 0.55, 0, fists * 0.25],
        lowerarm_l: [fists * 1.5, 0, 0],
      }
    : {
        spine_01: [land * 0.05 + look * 0.2 + rub * 0.5 - sharp * 0.2, 0, 0],
        spine_02: [rub * 0.3, 0, 0],
        Head: [look * 0.35 + rub * 0.2 - sharp * 0.15 + throb * 0.06, -point * 0.2, 0],
        // kaki kanan diselonjorkan sedikit ke depan; diayun sekali di p2
        thigh_r: [-0.15 - swing * 0.5, 0, 0],
        calf_r: [-0.55 - swing * 0.4, 0, 0],
        upperarm_r: [point * 0.95, 0, -point * 0.55],
        lowerarm_r: [point * 0.15, 0, 0],
        upperarm_l: [0, 0, wave * 1.75],
        lowerarm_l: [-wave * 1.05, 0, 0],
      };

  // tips: telapak kanan menggosok jari kaki kanan (IK ke tulang, maju-mundur 4×)
  const reach: ReachSpec | undefined = rub > 0 ? { r: { to: { bone: "ball_r", offset: [strokes(t, BEATS.rub, END("tips") - 0.4, 4) * 0.07, 0.1, 0.04] }, w: rub } } : undefined;

  return (
    <Character3D
      look="cartoon"
      face={ASK.speak(faceAt(t), t)}
      wardrobe={WARDROBE}
      colors={COLORS}
      t={t}
      clips={[
        { clip: "Idle_Loop", at: 0 },
        { clip: "Sitting_Idle_Loop", at: S("p1"), fade: 0 },
        { clip: "Sitting_Talking_Loop", at: S("komen"), fade: 0.3 },
      ]}
      bones={bones}
      reach={reach}
      position={standing ? [0, hop * 0.22, 0.75] : [0, 0, 0]}
      scale={1.75}
      onPosed={onPosed}
    />
  );
};

/* ------------------------------ props ------------------------------ */

/** meja kopi rendah di kiri depan (sudutnya yang ditendang); bergeser sedikit saat ditendang */
const CoffeeTable: React.FC<{ t: number }> = ({ t }) => {
  const nudge = punch(t, BEATS.hit, 0.25) * 0.03;
  return (
    <group position={[-0.95 - nudge, 0, 0.95]}>
      <mesh position={[0, 0.45, 0]}>
        <boxGeometry args={[1.3, 0.08, 0.7]} />
        <meshStandardMaterial color="#8a5a3a" roughness={0.7} />
      </mesh>
      {[
        [0.58, 0.28],
        [-0.58, 0.28],
        [0.58, -0.28],
        [-0.58, -0.28],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.21, z]}>
          <boxGeometry args={[0.08, 0.42, 0.08]} />
          <meshStandardMaterial color="#6b4329" />
        </mesh>
      ))}
      {/* cangkir & buku di atas meja */}
      <mesh position={[0.2, 0.55, 0]}>
        <cylinderGeometry args={[0.07, 0.06, 0.13, 14]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <mesh position={[-0.25, 0.51, 0.05]} rotation={[0, 0.3, 0]}>
        <boxGeometry args={[0.35, 0.05, 0.25]} />
        <meshStandardMaterial color="#3e7bfa" />
      </mesh>
    </group>
  );
};

/** cahaya merah berdenyut di jari kaki (diposisikan di onPosed ke tulang ball_r) */
const ToeGlow: React.FC<{ t: number; groupRef: React.RefObject<THREE.Group | null> }> = ({ t, groupRef }) => {
  const base = hold(t, S("p1") + 0.1, BEATS.calm, 0.3, 0.6);
  const k = base * (0.7 + throbAt(t) * 0.5 + sharpAt(t) * 0.5) + punch(t, BEATS.hit, 0.6) * 1.2;
  return (
    <group ref={groupRef} visible={k > 0.02}>
      <mesh scale={0.06 + 0.06 * k}>
        <sphereGeometry args={[1, 16, 12]} />
        <meshBasicMaterial color="#ff2d3d" transparent opacity={Math.min(0.85, 0.35 + 0.4 * k)} />
      </mesh>
    </group>
  );
};

/* ------------------------------ scene ------------------------------ */

export const Scene3D: React.FC<{ width: number; height: number }> = ({ width, height }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const glowRef = useRef<THREE.Group>(null);
  const onPosed: Posed = ({ bone }) => {
    const toe = bone("ball_r") ?? bone("foot_r");
    if (toe && glowRef.current) glowRef.current.position.copy(toe);
  };
  return (
    <ThreeCanvas width={width} height={height} camera={{ fov: FOV, position: [0, 2.6, 7.8] }}>
      <Camera t={t} />
      <SetLights t={t} palette={PAL} flashes={[BEATS.hit, BEATS.force]} />
      <SetRoom t={t} palette={PAL} seat="stool" flashes={[BEATS.hit]}>
        <CoffeeTable t={t} />
      </SetRoom>
      <SiBiru t={t} onPosed={onPosed} />
      <ASK.Askers t={t} />
      <ToeGlow t={t} groupRef={glowRef} />
    </ThreeCanvas>
  );
};
