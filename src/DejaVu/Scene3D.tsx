// Scene 3D "kenapa bisa déjà vu?" — si biru (side cokelat, hoodie ungu tua, kacamata bulat) di bean bag biru,
// kamar ungu dengan DUA bingkai foto kembar di dinding (petunjuk "pernah lihat"). Hook: menoleh kiri, kanan,
// lalu MEMBEKU (mata melotot) dan tangan kanan ke dagu (IK). p1: menatap sekeliling, mata menyipit. p2: pose
// berpikir (IK dagu) + kepala miring → kaget "janggal". p3: lesu (capek) → cemas (stres). Tips: jempol 👍.

import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { FaceState } from "../brand/cartoonBody";
import { BoneOverride, Character3D } from "../brand/Character3D";
import type { ReachSpec } from "../brand/reachIK";
import { hold, pr, punch, wobble } from "../brand/short/anim";
import { askRig, AskSpec, makeAsk } from "../brand/short/askers";
import { FOV, makeCameraRig } from "../brand/short/camera";
import { PALETTES, SetLights, SetRoom } from "../brand/short/sets";
import type { Wardrobe } from "../brand/wardrobe";
import { EASE } from "../lib/motion";
import { BEATS, PUNCHES, SHAKES } from "./beats";
import { ASK_LINES, END, S, SCENES, SCRIPT } from "./script";
import { VO } from "./vo.generated";

const PAL = PALETTES.plum;
const WARDROBE: Wardrobe = { hair: "side", outfit: "hoodie", accessories: ["glasses_round"] };
const COLORS = { shirt: "#4b2a7a", hair: "#6b3f22", pants: "#2a2a33" };

/** penanya: A di kiri (menghadap kanan), B di kanan (menghadap kiri) */
const ASK_SPEC: AskSpec = {
  a: { x: -2.05, z: 0.4, rot: 0.6, wardrobe: {"hair": "curly", "outfit": "tee", "accessories": []}, colors: {"shirt": "#ffb347", "hair": "#e5484d", "pants": "#2f3a4b"} },
  b: { x: 2.05, z: 0.5, rot: -0.6, wardrobe: {"hair": "bowl", "outfit": "doctor", "accessories": ["glasses_round"]}, colors: {"shirt": "#ffffff", "hair": "#3a2418", "pants": "#2f3a4b"} },
  lines: ASK_LINES,
};

const RIG = makeCameraRig(askRig(ASK_SPEC, { scenes: SCENES, shakes: SHAKES, punches: PUNCHES }));
export const { Camera, toScreen } = RIG;
export const ASK = makeAsk({ script: SCRIPT, vo: VO, spec: ASK_SPEC, toScreen, baseFace: (t) => RIG.faceScreen(t), votes: [BEATS.teamA, BEATS.teamB] });
/** wajah yang disorot: si biru, atau penanya di gilirannya */
export const faceScreen = ASK.faceScreen;

const freezeAt = (t: number) => hold(t, BEATS.freeze, S("p1") - 0.1, 0.06, 0.25);
const chinAt = (t: number) => Math.max(hold(t, BEATS.ever - 0.2, S("p1") - 0.1, 0.3, 0.25), hold(t, BEATS.check - 0.2, BEATS.odd - 0.05, 0.3, 0.2));
const squintAt = (t: number) => hold(t, BEATS.similar, END("p1") - 0.1, 0.2, 0.2);
const oddAt = (t: number) => hold(t, BEATS.odd, END("p2") - 0.1, 0.08, 0.2);
const thumbAt = (t: number) => hold(t, BEATS.normal - 0.15, BEATS.doctor - 0.2, 0.25, 0.25);
const pointAt = (t: number) => hold(t, BEATS.teamA - 0.25, BEATS.teamB - 0.1, 0.2, 0.2);

const BLINKS = [4.0, 8.6, 13.3, 19.8, 24.1];

const faceAt = (t: number): FaceState => {
  const blink = BLINKS.some((b) => Math.abs(t - b) < 0.05) ? 0.1 : 1;
  const freeze = freezeAt(t);
  const odd = oddAt(t);
  const squint = squintAt(t);
  const tired = hold(t, BEATS.tired, BEATS.stress, 0.15, 0.15);
  const stress = hold(t, BEATS.stress, END("p3"), 0.15, 0.2);
  return {
    eyeOpen: tired > 0.5 ? 0.3 : squint > 0.5 ? 0.45 : blink,
    shock: Math.max(freeze * 0.9, odd * 0.8),
    surprise: Math.max(freeze, odd, hold(t, BEATS.young, BEATS.tired, 0.15, 0.15) * 0.4),
    open: Math.max(freeze * 0.35, odd * 0.5),
    sleepy: tired * 0.8,
    sad: Math.max(stress * 0.8, squint * 0.3),
    smile: Math.max(thumbAt(t), hold(t, S("komen"), END("komen"), 0.3, 0.2) * 0.75),
    blush: 0.3,
  };
};

const SiBiru: React.FC<{ t: number }> = ({ t }) => {
  // hook: menoleh kiri lalu kanan, lalu menatap lurus (membeku)
  const turn = t < BEATS.freeze ? wobble(t, BEATS.lookL, 0.45, 0.9, 7) : 0;
  const freeze = freezeAt(t);
  const look = t >= S("p1") && t < BEATS.similar ? wobble(t, BEATS.place, 0.35, 0.9, 7) : 0;
  const tilt = hold(t, BEATS.check, BEATS.odd, 0.3, 0.2);
  const odd = oddAt(t);
  const thumb = thumbAt(t);
  const point = pointAt(t);
  const wave = hold(t, BEATS.teamB, END("komen") - 0.1, 0.3, 0.3);
  const land = SCENES.slice(1).reduce((m, sc) => m + punch(t, sc.start + 0.05, 0.3), 0);
  const slump = hold(t, BEATS.tired, END("p3"), 0.25, 0.2);

  const bones: BoneOverride = {
    spine_01: [land * 0.05 - freeze * 0.1 - odd * 0.08 + slump * 0.12, 0, 0],
    Head: [-freeze * 0.08 + slump * 0.12, turn + look - point * 0.2, tilt * 0.18],
    clavicle_l: [0, 0, freeze * 0.12],
    clavicle_r: [0, 0, -freeze * 0.12],
    upperarm_r: [point * 0.95, 0, -point * 0.55],
    lowerarm_r: [point * 0.15, 0, 0],
    upperarm_l: [thumb * 1.1, 0, wave * 1.75 + thumb * 0.2],
    lowerarm_l: [thumb * 0.5 - wave * 1.05, 0, 0],
  };
  const reach: ReachSpec = { r: { to: "chin", w: chinAt(t), nudge: [-0.06, -0.04, 0], out: 0.18 } };

  return (
    <Character3D
      look="cartoon"
      face={ASK.speak(faceAt(t), t)}
      wardrobe={WARDROBE}
      colors={COLORS}
      t={t}
      clips={[
        { clip: "Sitting_Idle_Loop", at: 0 },
        { clip: "Sitting_Talking_Loop", at: S("p3"), fade: 0.3 },
      ]}
      bones={bones}
      reach={reach}
      position={[0, 0, 0]}
      scale={1.75}
    />
  );
};

/** dua bingkai foto kembar (rumah + pohon) + jam dinding — "kayak pernah lihat" */
const TwinFrames: React.FC<{ t: number }> = ({ t }) => {
  const glow = punch(t, BEATS.similar, 0.6);
  return (
    <group>
      {[-2.25, -1.25].map((x, i) => (
        <group key={i} position={[x, 3.15, -1.72]}>
          <mesh>
            <boxGeometry args={[0.8, 0.8, 0.04]} />
            <meshStandardMaterial color="#f5e6c8" emissive="#ffe38a" emissiveIntensity={glow * 0.8} />
          </mesh>
          <mesh position={[0, 0, 0.025]}>
            <planeGeometry args={[0.66, 0.66]} />
            <meshStandardMaterial color="#8ee3ff" />
          </mesh>
          <mesh position={[-0.1, -0.12, 0.03]}>
            <planeGeometry args={[0.25, 0.22]} />
            <meshStandardMaterial color="#e5484d" />
          </mesh>
          <mesh position={[-0.1, 0.04, 0.03]}>
            <circleGeometry args={[0.16, 3]} />
            <meshStandardMaterial color="#6b3f22" />
          </mesh>
          <mesh position={[0.18, -0.08, 0.03]}>
            <circleGeometry args={[0.12, 16]} />
            <meshStandardMaterial color="#2e9e57" />
          </mesh>
        </group>
      ))}
      {/* jam dinding: jarum melompat sekali saat membeku */}
      <group position={[-1.75, 4.0, -1.72]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.22, 0.22, 0.04, 28]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0, 0, 0.03]} rotation={[0, 0, -Math.PI * 2 * pr(t, BEATS.freeze, 0.4, EASE.inOut)]}>
          <boxGeometry args={[0.02, 0.32, 0.01]} />
          <meshStandardMaterial color="#111" />
        </mesh>
      </group>
    </group>
  );
};

export const Scene3D: React.FC<{ width: number; height: number }> = ({ width, height }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  return (
    <ThreeCanvas width={width} height={height} camera={{ fov: FOV, position: [0, 2.6, 7.8] }}>
      <Camera t={t} />
      <SetLights t={t} palette={PAL} flashes={[BEATS.freeze, BEATS.odd]} />
      <SetRoom t={t} palette={PAL} seat="beanbag" flashes={[BEATS.freeze, BEATS.odd]}>
        <TwinFrames t={t} />
      </SetRoom>
      <SiBiru t={t} />
      <ASK.Askers t={t} />
    </ThreeCanvas>
  );
};
