// Scene 3D "muka merah pas malu" — si biru (spiky hitam, hoodie merah muda tua) di bean bag, kamar plum.
// Hook: digoda → pipi merona penuh, kedua telapak menutup pipi (IK ke pipi kiri & kanan, simetris), kepala
// menunduk & miring malu-malu. p1: jantung berdebar (dada mengembang 3×). p2–p3: merona tetap, menatap panel.
// Tips: tangan turun, senyum malu, jempol 👍. Komen: tunjuk & lambai. Rona merah wajah diperkuat di overlay.

import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { FaceState } from "../brand/cartoonBody";
import { BoneOverride, Character3D } from "../brand/Character3D";
import type { ReachSpec } from "../brand/reachIK";
import { hold, pr, punch } from "../brand/short/anim";
import { askRig, AskSpec, makeAsk } from "../brand/short/askers";
import { FOV, makeCameraRig } from "../brand/short/camera";
import { PALETTES, SetLights, SetRoom } from "../brand/short/sets";
import type { Wardrobe } from "../brand/wardrobe";
import { EASE } from "../lib/motion";
import { BEATS, PUNCHES, SHAKES } from "./beats";
import { ASK_LINES, END, S, SCENES, SCRIPT } from "./script";
import { VO } from "./vo.generated";

const PAL = PALETTES.plum;
const WARDROBE: Wardrobe = { hair: "spiky", outfit: "hoodie", accessories: [] };
const COLORS = { shirt: "#c2364a", hair: "#1b1b22", pants: "#2a2a33" };

/** penanya: A di kiri (menghadap kanan), B di kanan (menghadap kiri) */
const ASK_SPEC: AskSpec = {
  a: { x: -2.05, z: 0.4, rot: 0.6, wardrobe: {"hair": "ponytail", "outfit": "tee", "accessories": []}, colors: {"shirt": "#ff8f3d", "hair": "#6b3f22", "pants": "#2f3a4b"} },
  b: { x: 2.05, z: 0.5, rot: -0.6, wardrobe: {"hair": "bowl", "outfit": "jacket", "accessories": ["sunglasses"]}, colors: {"shirt": "#2f3a4b", "hair": "#1b1b22", "pants": "#1b1b22"} },
  lines: ASK_LINES,
};

const RIG = makeCameraRig(askRig(ASK_SPEC, { scenes: SCENES, shakes: SHAKES, punches: PUNCHES }));
export const { Camera, toScreen } = RIG;
export const ASK = makeAsk({ script: SCRIPT, vo: VO, spec: ASK_SPEC, toScreen, baseFace: (t) => RIG.faceScreen(t), votes: [BEATS.teamA, BEATS.teamB] });
/** wajah yang disorot: si biru, atau penanya di gilirannya */
export const faceScreen = ASK.faceScreen;

/** rona merah 0..1 (naik di hook, tetap selama penjelasan, turun sedikit saat tips) */
export const blushAt = (t: number) => pr(t, BEATS.red - 0.2, 0.6, EASE.out) * (1 - pr(t, BEATS.honest, 0.6) * 0.5) * (1 - pr(t, S("komen"), 0.4) * 0.6);
const coverAt = (t: number) => hold(t, BEATS.shy - 0.25, S("p1") + 0.3, 0.3, 0.35);
const thumbAt = (t: number) => hold(t, BEATS.honest - 0.15, END("tips") - 0.1, 0.25, 0.2);
const pointAt = (t: number) => hold(t, BEATS.teamA - 0.25, BEATS.teamB - 0.1, 0.2, 0.2);
export const heartAt = (t: number) => [0, 1, 2].reduce((m, i) => m + punch(t, BEATS.adren + 0.4 + i * 0.4, 0.25), 0);

const BLINKS = [4.4, 9.0, 14.8, 21.6, 25.3];

const faceAt = (t: number): FaceState => {
  const blink = BLINKS.some((b) => Math.abs(t - b) < 0.05) ? 0.1 : 1;
  const b = blushAt(t);
  const cover = coverAt(t);
  return {
    eyeOpen: cover > 0.5 ? 0.25 : blink,
    blush: 0.3 + b * 0.7,
    smile: Math.max(cover * 0.6, b * 0.4, thumbAt(t), hold(t, S("komen"), END("komen"), 0.3, 0.2) * 0.75),
    surprise: hold(t, BEATS.ciee, BEATS.shy, 0.12, 0.2) * 0.8,
    shock: hold(t, BEATS.ciee, BEATS.red, 0.12, 0.2) * 0.6,
    sad: cover * 0.3,
  };
};

const SiBiru: React.FC<{ t: number }> = ({ t }) => {
  const cover = coverAt(t);
  const heart = heartAt(t);
  const thumb = thumbAt(t);
  const point = pointAt(t);
  const wave = hold(t, BEATS.teamB, END("komen") - 0.1, 0.3, 0.3);
  const land = SCENES.slice(1).reduce((m, sc) => m + punch(t, sc.start + 0.05, 0.3), 0);
  const look = hold(t, S("p2") + 0.2, END("p3") - 0.2, 0.3, 0.25);

  const bones: BoneOverride = {
    spine_01: [land * 0.05 + cover * 0.12, 0, 0],
    spine_02: [-heart * 0.04, 0, 0],
    clavicle_l: [0, 0, cover * 0.1],
    clavicle_r: [0, 0, -cover * 0.1],
    Head: [cover * 0.18, -point * 0.2 + look * 0.25, cover * 0.15],
    upperarm_r: [point * 0.95, 0, -point * 0.55],
    lowerarm_r: [point * 0.15, 0, 0],
    upperarm_l: [thumb * 1.1, 0, wave * 1.75 + thumb * 0.2],
    lowerarm_l: [thumb * 0.5 - wave * 1.05, 0, 0],
  };
  const reach: ReachSpec = {
    r: { to: "cheekR", w: cover, nudge: [-0.02, -0.04, 0], out: 0.12 },
    l: { to: "cheekL", w: cover, nudge: [0.02, -0.04, 0], out: 0.12 },
  };
  return (
    <Character3D
      look="cartoon"
      face={ASK.speak(faceAt(t), t)}
      wardrobe={WARDROBE}
      colors={COLORS}
      t={t}
      clips={[
        { clip: "Sitting_Idle_Loop", at: 0 },
        { clip: "Sitting_Talking_Loop", at: S("p2"), fade: 0.3 },
      ]}
      bones={bones}
      reach={reach}
      position={[0, 0, 0]}
      scale={1.75}
    />
  );
};

/** bingkai hati di dinding (aksen "malu-malu") */
const Decor: React.FC<{ t: number }> = ({ t }) => {
  const pulse = 1 + heartAt(t) * 0.12;
  return (
    <group position={[-1.9, 3.1, -1.72]}>
      <mesh>
        <boxGeometry args={[1.1, 1.0, 0.04]} />
        <meshStandardMaterial color="#ffe6ee" />
      </mesh>
      <group position={[0, -0.02, 0.03]} scale={pulse}>
        {[-0.11, 0.11].map((x, i) => (
          <mesh key={i} position={[x, 0.08, 0]}>
            <circleGeometry args={[0.14, 24]} />
            <meshStandardMaterial color="#ff4d6d" />
          </mesh>
        ))}
        <mesh position={[0, -0.06, 0]} rotation={[0, 0, Math.PI / 4]}>
          <planeGeometry args={[0.28, 0.28]} />
          <meshStandardMaterial color="#ff4d6d" />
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
      <SetLights t={t} palette={PAL} flashes={[BEATS.red, BEATS.seen]} />
      <SetRoom t={t} palette={PAL} seat="beanbag" flashes={[BEATS.red]}>
        <Decor t={t} />
      </SetRoom>
      <SiBiru t={t} />
      <ASK.Askers t={t} />
    </ThreeCanvas>
  );
};
