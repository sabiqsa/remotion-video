// Scene 3D "dengar suara air bikin kebelet" — ruang dengan wastafel + keran di kiri; si biru (spiky cokelat,
// hoodie toska) di bean bag. Hook: keran menyala (aliran air biru) → mata melebar → gelisah: lutut dirapatkan
// (kedua telapak menekan lutut, IK ke tulang calf, simetris), badan memantul kecil 3×, keringat. p3: makin
// gelisah. Tips: keran mati, lega, jempol 👍. Komen: tunjuk & lambai.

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
import { BEATS, PUNCHES, SHAKES } from "./beats";
import { ASK_LINES, END, S, SCENES, SCRIPT } from "./script";
import { VO } from "./vo.generated";

const PAL = { ...PALETTES.mint, seat: "#5dd6ff", seat2: "#8ee3ff", wall: "#d8eef0", floor: "#9fb8bd", rug: "#ffd84d", poster: "#ff7eb6" };
const WARDROBE: Wardrobe = { hair: "spiky", outfit: "hoodie", accessories: [] };
const COLORS = { shirt: "#2bb3a0", hair: "#6b3f22", pants: "#2f3a4b" };

/** penanya: A di kiri (menghadap kanan), B di kanan (menghadap kiri) */
const ASK_SPEC: AskSpec = {
  a: { x: -2.05, z: 0.4, rot: 0.6, wardrobe: {"hair": "curly", "outfit": "tee", "accessories": []}, colors: {"shirt": "#ff7eb6", "hair": "#1b1b22", "pants": "#2f3a4b"} },
  b: { x: 2.05, z: 0.5, rot: -0.6, wardrobe: {"hair": "side", "outfit": "jacket", "accessories": ["glasses_square"]}, colors: {"shirt": "#3e7bfa", "hair": "#6b3f22", "pants": "#2f3a4b"} },
  lines: ASK_LINES,
};

const RIG = makeCameraRig(askRig(ASK_SPEC, { scenes: SCENES, shakes: SHAKES, punches: PUNCHES, closeDist: 3.6 }));
export const { Camera, toScreen } = RIG;
export const ASK = makeAsk({ script: SCRIPT, vo: VO, spec: ASK_SPEC, toScreen, baseFace: (t) => RIG.faceScreen(t), votes: [BEATS.teamA, BEATS.teamB] });
/** wajah yang disorot: si biru, atau penanya di gilirannya */
export const faceScreen = ASK.faceScreen;
export const faucetScreen = (t: number) => toScreen(t, [-1.95, 1.75, -1.2]);

/** keran mengalir: hook sampai p3 selesai, dinyalakan lagi sebentar di tips (trik) */
export const waterAt = (t: number) => Math.max(t < END("p3") ? pr(t, BEATS.tap, 0.25) * (1 - pr(t, END("p3") - 0.2, 0.2)) : 0, hold(t, BEATS.flow - 0.2, END("tips") - 0.1, 0.2, 0.2));
/** gelisah kebelet: hook (setelah sadar) & p3 makin parah */
const urgeAt = (t: number) => Math.max(hold(t, BEATS.notice, S("p2"), 0.15, 0.3), hold(t, BEATS.full, END("p3") - 0.1, 0.2, 0.25) * 1.2);
const bounce = (t: number) => [0, 0.32, 0.64].reduce((m, d) => m + punch(t, BEATS.urge + d, 0.25) + punch(t, BEATS.worse + d, 0.22), 0);
const thumbAt = (t: number) => hold(t, BEATS.hard + 0.3, BEATS.flow - 0.1, 0.25, 0.25);
const pointAt = (t: number) => hold(t, BEATS.teamA - 0.25, BEATS.teamB - 0.1, 0.2, 0.2);

const BLINKS = [4.4, 9.2, 19.9, 24.3];

const faceAt = (t: number): FaceState => {
  const blink = BLINKS.some((b) => Math.abs(t - b) < 0.05) ? 0.1 : 1;
  const u = Math.min(1, urgeAt(t));
  const notice = hold(t, BEATS.notice, BEATS.urge, 0.1, 0.2);
  return {
    eyeOpen: blink,
    shock: Math.max(notice * 0.9, u * 0.5),
    surprise: Math.max(notice, u * 0.6),
    pain: u * 0.6,
    sad: u * 0.6,
    sweat: u,
    open: u * 0.3,
    smile: Math.max(thumbAt(t), hold(t, S("komen"), END("komen"), 0.3, 0.2) * 0.75, hold(t, S("p1"), END("p1"), 0.3, 0.2) * 0.4),
    blush: 0.3 + u * 0.3,
  };
};

const SiBiru: React.FC<{ t: number }> = ({ t }) => {
  const u = Math.min(1, urgeAt(t));
  const b = bounce(t);
  const thumb = thumbAt(t);
  const point = pointAt(t);
  const wave = hold(t, BEATS.teamB, END("komen") - 0.1, 0.3, 0.3);
  const land = SCENES.slice(1).reduce((m, sc) => m + punch(t, sc.start + 0.05, 0.3), 0);
  const look = hold(t, BEATS.tap + 0.1, BEATS.notice + 0.3, 0.2, 0.25);
  const bones: BoneOverride = {
    spine_01: [land * 0.05 + u * 0.2, 0, 0],
    clavicle_l: [0, 0, u * 0.15],
    clavicle_r: [0, 0, -u * 0.15],
    Head: [u * 0.05 - b * 0.06, look * 0.45 - point * 0.2, 0],
    upperarm_r: [point * 0.95, 0, -point * 0.55],
    lowerarm_r: [point * 0.15, 0, 0],
    upperarm_l: [thumb * 1.1, 0, wave * 1.75 + thumb * 0.2],
    lowerarm_l: [thumb * 0.5 - wave * 1.05, 0, 0],
  };
  // kedua telapak menekan lutut (atas tulang calf), simetris
  const reach: ReachSpec = {
    r: { to: { bone: "calf_r", offset: [0.04, 0.1, 0.05] }, w: u * 0.95 },
    l: { to: { bone: "calf_l", offset: [-0.04, 0.1, 0.05] }, w: u * 0.95 },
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
        { clip: "Sitting_Talking_Loop", at: S("p1"), fade: 0.3 },
        { clip: "Sitting_Idle_Loop", at: S("p3") - 0.1, fade: 0.25 },
        { clip: "Sitting_Talking_Loop", at: S("komen"), fade: 0.3 },
      ]}
      bones={bones}
      reach={reach}
      position={[0, b * 0.08, 0]}
      scale={1.75}
    />
  );
};

/** wastafel + keran di kiri; aliran air saat menyala */
const Sink: React.FC<{ t: number }> = ({ t }) => {
  const w = waterAt(t);
  return (
    <group position={[-1.95, 0, -1.2]}>
      <mesh position={[0, 0.6, 0]}>
        <boxGeometry args={[0.9, 1.2, 0.6]} />
        <meshStandardMaterial color="#ffffff" roughness={0.4} />
      </mesh>
      <mesh position={[0, 1.22, 0.05]}>
        <boxGeometry args={[0.7, 0.06, 0.45]} />
        <meshStandardMaterial color="#cfe6f5" />
      </mesh>
      {/* keran */}
      <mesh position={[0, 1.55, -0.18]}>
        <cylinderGeometry args={[0.04, 0.04, 0.6, 12]} />
        <meshStandardMaterial color="#c0c6d0" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[0, 1.83, -0.06]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.035, 0.035, 0.26, 12]} />
        <meshStandardMaterial color="#c0c6d0" metalness={0.6} roughness={0.3} />
      </mesh>
      {w > 0.01 && (
        <mesh position={[0, 1.83 - 0.28 * w, 0.06]}>
          <cylinderGeometry args={[0.025, 0.035, 0.56 * w, 10]} />
          <meshStandardMaterial color="#5ab8ff" transparent opacity={0.75} emissive="#2b8fff" emissiveIntensity={0.3} />
        </mesh>
      )}
      {/* cermin */}
      <mesh position={[0, 2.6, -0.29]}>
        <planeGeometry args={[0.7, 0.8]} />
        <meshStandardMaterial color="#bfe8ff" metalness={0.3} roughness={0.1} />
      </mesh>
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
      <SetLights t={t} palette={PAL} ambient={0.75} flashes={[BEATS.urge]} />
      <SetRoom t={t} palette={PAL} seat="beanbag">
        <Sink t={t} />
      </SetRoom>
      <SiBiru t={t} />
      <ASK.Askers t={t} />
    </ThreeCanvas>
  );
};
