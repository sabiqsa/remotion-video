// Scene 3D "kuku di papan tulis bikin ngilu" — ruang kelas: papan tulis hijau di dinding kiri, si biru (curly
// pirang, kemeja putih + dasi kupu-kupu) duduk di bangku kanan. Teman (ponytail pirang, kaos merah, membelakangi
// kamera) menggores papan dengan kuku (IK tangan ke titik papan, turun 2×; garis gores muncul mengikuti).
// Si biru menutup kedua telinga (IK ke telinga, simetris), bahu naik, wajah meringis. p1: telunjuk ke telinga.
// p2: meringis. p3: kaget/merinding. Tips: tutup telinga lagi & condong menjauh. Komen: tunjuk & lambai.

import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { FaceState } from "../brand/cartoonBody";
import { BoneOverride, Character3D } from "../brand/Character3D";
import type { ReachSpec } from "../brand/reachIK";
import { hold, pr, punch } from "../brand/short/anim";
import { askRig, AskSpec, makeAsk } from "../brand/short/askers";
import { FOV, makeCameraRig, P } from "../brand/short/camera";
import { PALETTES, SetLights, SetRoom } from "../brand/short/sets";
import type { Wardrobe } from "../brand/wardrobe";
import { EASE } from "../lib/motion";
import { BEATS, PUNCHES, SHAKES } from "./beats";
import { ASK_LINES, END, S, SCENES, SCRIPT } from "./script";
import { VO } from "./vo.generated";

const PAL = { ...PALETTES.day, wall: "#2a3a55", floor: "#5a4a3a", rug: "#3b4b6b", led: "#cfe6ff", seat: "#e0a526", seat2: "#e0a526", poster: "#ffd84d" };
const WARDROBE: Wardrobe = { hair: "curly", outfit: "bowtie", accessories: [] };
const COLORS = { shirt: "#f4f6fb", hair: "#e8c15a", pants: "#2f3a4b" };
const FRIEND_WARDROBE: Wardrobe = { hair: "ponytail", outfit: "tee", accessories: [] };
const FRIEND_COLORS = { shirt: "#e5484d", hair: "#e8c15a", pants: "#2b3a55", skin: "#e0a98a" };
const SB_X = 0.55;
const BOARD = { x: -1.25, y: 2.55, z: -1.66, w: 2.3, h: 1.4 };
const FRIEND_X = -1.15;

/** penanya: A di kiri (menghadap kanan), B di kanan (menghadap kiri) */
const ASK_SPEC: AskSpec = {
  a: { x: -2.05, z: 0.4, rot: 0.6, wardrobe: {"hair": "ponytail", "outfit": "jacket", "accessories": []}, colors: {"shirt": "#ff6b8b", "hair": "#1b1b22", "pants": "#2f3a4b"} },
  b: { x: 2.05, z: 0.5, rot: -0.6, wardrobe: {"hair": "side", "outfit": "shirt", "accessories": ["glasses_round"]}, colors: {"shirt": "#3f6e4f", "hair": "#8a8a8a", "pants": "#2f3a4b"} },
  lines: ASK_LINES,
};

const RIG = makeCameraRig(askRig(ASK_SPEC, {
  scenes: SCENES,
  shakes: SHAKES,
  punches: PUNCHES,
  face: [SB_X + 0.12, 2.32, 0.42],
  closeUp: false,
  poses: {
    // hook: papan + teman + si biru dalam satu bingkai
    hook: P(-0.3, 2.6, 6.6, 2.05, -0.3),
    p1: P(-0.3, 2.5, 5.6, 2.0, -0.3),
    p2: P(-0.3, 2.5, 5.4, 2.05, -0.3),
    p3: P(-0.3, 2.5, 5.6, 2.0, -0.3),
    tips: P(SB_X + 0.05, 2.45, 4.8, 2.05, SB_X + 0.05),
    komen: P(SB_X + 0.6, 2.6, 6.8, 2.0, SB_X + 0.6),
  },
}));
export const { Camera, toScreen } = RIG;
export const ASK = makeAsk({ script: SCRIPT, vo: VO, spec: ASK_SPEC, toScreen, baseFace: (t) => RIG.faceScreen(t), votes: [BEATS.teamA, BEATS.teamB] });
/** wajah yang disorot: si biru, atau penanya di gilirannya */
export const faceScreen = ASK.faceScreen;
export const boardScreen = (t: number) => toScreen(t, [BOARD.x, BOARD.y + 0.2, BOARD.z]);

/** progres goresan ke bawah (0..1) untuk gores 1 & 2 */
export const drag = (t: number, at: number) => pr(t, at, 0.9, EASE.inOut);
const scratchingAt = (t: number) => hold(t, 0, BEATS.scratch2 + 1.0, 0.01, 0.3);
const coverAt = (t: number) => Math.max(hold(t, 0.35, S("p1") + 0.1, 0.25, 0.3), hold(t, BEATS.cover - 0.15, END("tips") - 0.15, 0.25, 0.25));
const cringeAt = (t: number) => Math.max(hold(t, 0.3, S("p1"), 0.2, 0.3), hold(t, BEATS.loud, END("p2"), 0.15, 0.2), hold(t, BEATS.danger, END("p3"), 0.1, 0.2));
const earPointAt = (t: number) => hold(t, BEATS.peka - 0.3, END("p1") - 0.15, 0.25, 0.2);
const pointAt = (t: number) => hold(t, BEATS.teamA - 0.25, BEATS.teamB - 0.1, 0.2, 0.2);

const BLINKS = [4.6, 9.4, 21.4, 25.2];

const faceAt = (t: number): FaceState => {
  const blink = BLINKS.some((b) => Math.abs(t - b) < 0.05) ? 0.1 : 1;
  const cringe = cringeAt(t);
  const danger = hold(t, BEATS.danger, END("p3"), 0.1, 0.2);
  return {
    eyeOpen: cringe > 0.5 && danger < 0.5 ? 0.15 : blink,
    pain: cringe * 0.8,
    frown: cringe * 0.5,
    sad: cringe * 0.5,
    shock: danger * 0.9,
    surprise: Math.max(danger, earPointAt(t) * 0.5),
    smile: hold(t, S("komen"), END("komen"), 0.3, 0.2) * 0.75,
    blush: 0.3,
  };
};

const SiBiru: React.FC<{ t: number }> = ({ t }) => {
  const cover = coverAt(t);
  const cringe = cringeAt(t);
  const shiver = [0.45, 0.75, BEATS.cringe, BEATS.danger].reduce((m, a) => m + punch(t, a, 0.2), 0);
  const away = hold(t, BEATS.away, END("tips") - 0.1, 0.3, 0.25);
  const point = pointAt(t);
  const wave = hold(t, BEATS.teamB, END("komen") - 0.1, 0.3, 0.3);
  const land = SCENES.slice(1).reduce((m, sc) => m + punch(t, sc.start + 0.05, 0.3), 0);

  const bones: BoneOverride = {
    spine_01: [land * 0.05 + cringe * 0.12, shiver * 0.04, -away * 0.2],
    clavicle_l: [0, 0, cringe * 0.18],
    clavicle_r: [0, 0, -cringe * 0.18],
    Head: [cringe * 0.1, -point * 0.2 + away * 0.25, shiver * 0.05 - away * 0.12],
    upperarm_r: [point * 0.95, 0, -point * 0.55],
    lowerarm_r: [point * 0.15, 0, 0],
    upperarm_l: [0, 0, wave * 1.75],
    lowerarm_l: [-wave * 1.05, 0, 0],
  };
  const ear = earPointAt(t);
  const reach: ReachSpec =
    cover > 0.01
      ? {
          r: { to: "earR", w: cover, nudge: [0.04, -0.16, 0.06], out: 0.1 },
          l: { to: "earL", w: cover, nudge: [-0.04, -0.16, 0.06], out: 0.1 },
        }
      : { r: { to: "earR", w: ear, nudge: [0, -0.05, 0.12], out: 0.12 } };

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
      position={[SB_X, 0, 0]}
      rotationY={-0.2}
      scale={1.75}
    />
  );
};

/** teman di depan papan (membelakangi kamera), tangan kanan menggores ke bawah */
const Friend: React.FC<{ t: number }> = ({ t }) => {
  const leave = pr(t, S("p1") - 0.3, 0.3, EASE.in);
  if (leave >= 1 && t < S("tips")) return null;
  if (t >= S("p1")) return null;
  const sc = scratchingAt(t);
  const d = t < BEATS.scratch2 ? drag(t, BEATS.scratch1) : drag(t, BEATS.scratch2);
  const x = t < BEATS.scratch2 ? BOARD.x - 0.25 : BOARD.x + 0.05;
  return (
    <Character3D
      look="cartoon"
      face={{ smile: 0.6 }}
      wardrobe={FRIEND_WARDROBE}
      colors={FRIEND_COLORS}
      t={t + 0.3}
      clips={[{ clip: "Idle_Loop", at: 0 }]}
      reach={{ r: { to: [x, BOARD.y + 0.45 - d * 0.8, BOARD.z + 0.08], w: sc } }}
      position={[FRIEND_X, -0.02, -0.9]}
      rotationY={Math.PI + 0.35}
      scale={1.75 * 0.95}
    />
  );
};

/** papan tulis hijau + garis gores (memanjang mengikuti tangan, lalu tetap) */
const Board: React.FC<{ t: number }> = ({ t }) => {
  const marks = [
    { at: BEATS.scratch1, x: BOARD.x - 0.25 },
    { at: BEATS.scratch2, x: BOARD.x + 0.05 },
  ];
  return (
    <group>
      <mesh position={[BOARD.x, BOARD.y, BOARD.z - 0.04]}>
        <boxGeometry args={[BOARD.w + 0.16, BOARD.h + 0.16, 0.04]} />
        <meshStandardMaterial color="#8a5a3a" />
      </mesh>
      <mesh position={[BOARD.x, BOARD.y, BOARD.z]}>
        <planeGeometry args={[BOARD.w, BOARD.h]} />
        <meshStandardMaterial color="#1f5a3f" roughness={0.9} />
      </mesh>
      {/* tulisan kapur samar */}
      <mesh position={[BOARD.x + 0.55, BOARD.y + 0.35, BOARD.z + 0.01]}>
        <planeGeometry args={[0.7, 0.05]} />
        <meshBasicMaterial color="#dfe9df" transparent opacity={0.6} />
      </mesh>
      <mesh position={[BOARD.x + 0.45, BOARD.y + 0.2, BOARD.z + 0.01]}>
        <planeGeometry args={[0.5, 0.05]} />
        <meshBasicMaterial color="#dfe9df" transparent opacity={0.6} />
      </mesh>
      {marks.flatMap((m, i) => {
        const d = drag(t, m.at);
        if (d <= 0) return [];
        return [0, 1, 2].map((f) => (
          <mesh key={`${i}${f}`} position={[m.x + (f - 1) * 0.045, BOARD.y + 0.45 - (d * 0.8) / 2, BOARD.z + 0.012]}>
            <planeGeometry args={[0.015, Math.max(0.001, d * 0.8)]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.85} />
          </mesh>
        ));
      })}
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
      <SetLights t={t} palette={PAL} flashes={[BEATS.cringe, BEATS.danger]} />
      <group position={[SB_X, 0, 0]}>
        <SetRoom t={t} palette={PAL} seat="stool" flashes={[BEATS.danger]} />
      </group>
      <Board t={t} />
      <SiBiru t={t} />
      <ASK.Askers t={t} />
      <Friend t={t} />
    </ThreeCanvas>
  );
};
