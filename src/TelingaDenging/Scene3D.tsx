// Scene 3D "telinga berdenging" — si biru (curly hitam, jaket mint) di bean bag, kamar biru malam dengan
// speaker besar di kanan (berdentum sekali saat "suara keras"). Hook: santai → NGIIING → membeku, telunjuk kanan
// ke telinga (IK), kepala miring ke arah telinga. p2: kaget saat speaker berdentum. p3: telunjuk ke telinga lagi.
// Tips: jempol 👍. Komen: tunjuk & lambai.

import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { FaceState } from "../brand/cartoonBody";
import { BoneOverride, Character3D } from "../brand/Character3D";
import type { ReachSpec } from "../brand/reachIK";
import { hold, punch } from "../brand/short/anim";
import { askRig, AskSpec, makeAsk } from "../brand/short/askers";
import { FOV, makeCameraRig } from "../brand/short/camera";
import { PALETTES, SetLights, SetRoom } from "../brand/short/sets";
import type { Wardrobe } from "../brand/wardrobe";
import { BEATS, PUNCHES, SHAKES } from "./beats";
import { ASK_LINES, END, S, SCENES, SCRIPT } from "./script";
import { VO } from "./vo.generated";

const PAL = { ...PALETTES.night, seat: "#ff8f6b", seat2: "#ffb08f" };
const WARDROBE: Wardrobe = { hair: "curly", outfit: "jacket", accessories: [] };
const COLORS = { shirt: "#3ecf8e", hair: "#1b1b22", pants: "#2f3a4b" };
const FACE: [number, number, number] = [0.12, 2.32, 0.42];

/** penanya: A di kiri (menghadap kanan), B di kanan (menghadap kiri) */
const ASK_SPEC: AskSpec = {
  a: { x: -2.05, z: 0.4, rot: 0.6, wardrobe: {"hair": "ponytail", "outfit": "jacket", "accessories": ["headphones"]}, colors: {"shirt": "#ff9f43", "hair": "#e5484d", "pants": "#2f3a4b"} },
  b: { x: 2.05, z: 0.5, rot: -0.6, wardrobe: {"hair": "bowl", "outfit": "doctor", "accessories": ["stethoscope"]}, colors: {"shirt": "#ffffff", "hair": "#8a8a8a", "pants": "#2f3a4b"} },
  lines: ASK_LINES,
};

const RIG = makeCameraRig(askRig(ASK_SPEC, { scenes: SCENES, shakes: SHAKES, punches: PUNCHES }));
export const { Camera, toScreen } = RIG;
export const ASK = makeAsk({ script: SCRIPT, vo: VO, spec: ASK_SPEC, toScreen, baseFace: (t) => RIG.faceScreen(t), votes: [BEATS.teamA, BEATS.teamB] });
/** wajah yang disorot: si biru, atau penanya di gilirannya */
export const faceScreen = ASK.faceScreen;
/** telinga kanan si biru (kiri layar) untuk gelombang nging */
export const earScreen = (t: number) => toScreen(t, [FACE[0] - 0.72, FACE[1] + 0.05, FACE[2] - 0.2]);

const earAt = (t: number) => Math.max(hold(t, BEATS.ring + 0.1, S("p1") + 0.1, 0.25, 0.3), hold(t, BEATS.nging - 0.25, END("p3") - 0.15, 0.25, 0.25));
const freezeAt = (t: number) => Math.max(hold(t, BEATS.ring, S("p1"), 0.06, 0.3), hold(t, BEATS.nging, END("p3"), 0.06, 0.2));
const thumbAt = (t: number) => hold(t, BEATS.normal - 0.15, BEATS.doctor - 0.2, 0.25, 0.25);
const pointAt = (t: number) => hold(t, BEATS.teamA - 0.25, BEATS.teamB - 0.1, 0.2, 0.2);

const BLINKS = [4.2, 8.8, 13.9, 22.6];

const faceAt = (t: number): FaceState => {
  const blink = BLINKS.some((b) => Math.abs(t - b) < 0.05) ? 0.1 : 1;
  const fr = freezeAt(t);
  const boom = hold(t, BEATS.loud, BEATS.wild + 0.4, 0.06, 0.25);
  const tired = hold(t, BEATS.tired, BEATS.loud, 0.15, 0.1);
  return {
    eyeOpen: tired > 0.5 ? 0.3 : blink,
    shock: Math.max(fr * 0.8, boom * 0.9),
    surprise: Math.max(fr, boom),
    open: Math.max(fr * 0.25, boom * 0.6),
    sleepy: tired * 0.8,
    sad: fr * 0.3,
    smile: Math.max(thumbAt(t), hold(t, S("komen"), END("komen"), 0.3, 0.2) * 0.75, hold(t, S("p1"), BEATS.catch + 0.6, 0.3, 0.3) * 0.5),
    blush: 0.3,
  };
};

const SiBiru: React.FC<{ t: number }> = ({ t }) => {
  const ear = earAt(t);
  const fr = freezeAt(t);
  const jolt = punch(t, BEATS.loud, 0.35);
  const thumb = thumbAt(t);
  const point = pointAt(t);
  const wave = hold(t, BEATS.teamB, END("komen") - 0.1, 0.3, 0.3);
  const land = SCENES.slice(1).reduce((m, sc) => m + punch(t, sc.start + 0.05, 0.3), 0);
  const bones: BoneOverride = {
    spine_01: [land * 0.05 - jolt * 0.25 - fr * 0.05, 0, 0],
    clavicle_l: [0, 0, jolt * 0.2],
    clavicle_r: [0, 0, -jolt * 0.2],
    // kepala miring ke arah telinga yang berdenging (kanan karakter = kiri layar)
    Head: [-jolt * 0.15, -point * 0.2 + jolt * 0.3, ear * 0.22],
    upperarm_r: [point * 0.95, 0, -point * 0.55],
    lowerarm_r: [point * 0.15, 0, 0],
    upperarm_l: [thumb * 1.1, 0, wave * 1.75 + thumb * 0.2],
    lowerarm_l: [thumb * 0.5 - wave * 1.05, 0, 0],
  };
  const reach: ReachSpec = { r: { to: "earR", w: ear, nudge: [0.02, -0.08, 0.12], out: 0.1 } };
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
    />
  );
};

/** speaker besar di kanan: membran berdentum sekali saat "keras" */
const Speaker: React.FC<{ t: number }> = ({ t }) => {
  const boom = punch(t, BEATS.loud, 0.4);
  return (
    <group position={[2.35, 0.75, -0.9]} scale={1 + boom * 0.06}>
      <mesh>
        <boxGeometry args={[0.8, 1.5, 0.6]} />
        <meshStandardMaterial color="#1c1a26" roughness={0.6} />
      </mesh>
      {[0.35, -0.25].map((y, i) => (
        <mesh key={i} position={[0, y, 0.31 + boom * 0.05]} scale={1 + boom * 0.25}>
          <circleGeometry args={[i ? 0.28 : 0.16, 28]} />
          <meshStandardMaterial color="#3a3550" emissive="#7ef0e0" emissiveIntensity={boom * 0.8} />
        </mesh>
      ))}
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
      <SetLights t={t} palette={PAL} flashes={[BEATS.ring, BEATS.loud]} />
      <SetRoom t={t} palette={PAL} seat="beanbag" flashes={[BEATS.loud]}>
        <Speaker t={t} />
      </SetRoom>
      <SiBiru t={t} />
      <ASK.Askers t={t} />
    </ThreeCanvas>
  );
};
