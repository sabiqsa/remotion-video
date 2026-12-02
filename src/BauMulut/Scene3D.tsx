// Scene 3D "bangun tidur mulut bau" — kamar pagi (jendela matahari), si biru (ponytail cokelat, piyama pink)
// duduk di tepi kasur. Hook: menggeliat + menguap (kedua lengan ke atas, simetris), lalu menangkup mulut (IK),
// "hah" → awan hijau keluar dari mulut (menempel ke titik mulut lewat onPosed) → jijik. p2: awan gas lagi.
// p3: kepala menengadah, mulut mangap, mata terpejam (gaya tidur). Tips: sikat gigi di tangan kanan (IK ke
// mulut, sikat kiri-kanan), lalu gelas air diminum. Komen: tunjuk & lambai.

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

const PAL = { ...PALETTES.day, seat: "#ffffff", seat2: "#ffb3cf" };
const WARDROBE: Wardrobe = { hair: "ponytail", outfit: "shirt", accessories: [] };
const COLORS = { shirt: "#ff9ec4", hair: "#6b3f22", pants: "#ff9ec4" };

/** penanya: A di kiri (menghadap kanan), B di kanan (menghadap kiri) */
const ASK_SPEC: AskSpec = {
  a: { x: -2.05, z: 0.4, rot: 0.6, wardrobe: {"hair": "curly", "outfit": "hoodie", "accessories": []}, colors: {"shirt": "#7ee081", "hair": "#3a2418", "pants": "#2f3a4b"} },
  b: { x: 2.05, z: 0.5, rot: -0.6, wardrobe: {"hair": "bowl", "outfit": "shirt", "accessories": []}, colors: {"shirt": "#ffd84d", "hair": "#1b1b22", "pants": "#2f3a4b"} },
  lines: ASK_LINES,
};

const RIG = makeCameraRig(askRig(ASK_SPEC, { scenes: SCENES, shakes: SHAKES, punches: PUNCHES }));
export const { Camera, toScreen } = RIG;
export const ASK = makeAsk({ script: SCRIPT, vo: VO, spec: ASK_SPEC, toScreen, baseFace: (t) => RIG.faceScreen(t), votes: [BEATS.teamA, BEATS.teamB] });
/** wajah yang disorot: si biru, atau penanya di gilirannya */
export const faceScreen = ASK.faceScreen;

const stretchAt = (t: number) => hold(t, 0, BEATS.cup - 0.1, 0.01, 0.3);
const cupAt = (t: number) => hold(t, BEATS.cup - 0.1, BEATS.stink + 0.2, 0.3, 0.3);
const disgustAt = (t: number) => Math.max(hold(t, BEATS.stink, S("p1") + 0.3, 0.1, 0.4), hold(t, BEATS.gas, END("p2"), 0.15, 0.2));
const gapeAt = (t: number) => hold(t, BEATS.gape - 0.2, END("p3") - 0.15, 0.35, 0.3);
const brushAt = (t: number) => hold(t, BEATS.brush - 0.35, BEATS.drink - 0.3, 0.3, 0.2);
const drinkAt = (t: number) => hold(t, BEATS.drink - 0.25, END("tips") - 0.15, 0.3, 0.25);
const pointAt = (t: number) => hold(t, BEATS.teamA - 0.25, BEATS.teamB - 0.1, 0.2, 0.2);
/** awan bau: hook & p2 */
export const stinkAt = (t: number) => Math.max(hold(t, BEATS.stink - 0.05, S("p1") + 0.2, 0.3, 0.4), hold(t, BEATS.gas, END("p2") - 0.1, 0.3, 0.25));

const BLINKS = [4.2, 8.9, 18.2, 24.6];

const faceAt = (t: number): FaceState => {
  const blink = BLINKS.some((b) => Math.abs(t - b) < 0.05) ? 0.1 : 1;
  const stretch = stretchAt(t);
  const disgust = disgustAt(t);
  const gape = gapeAt(t);
  const dry = hold(t, BEATS.dry, END("p1"), 0.2, 0.2);
  return {
    eyeOpen: stretch > 0.3 || gape > 0.3 ? 0.08 : disgust > 0.5 ? 0.3 : blink,
    yawn: stretch * 0.95,
    open: Math.max(gape * 0.95, cupAt(t) * 0.4, brushAt(t) * 0.35),
    pain: disgust * 0.7,
    frown: Math.max(disgust * 0.6, dry * 0.4),
    sleepy: Math.max(gape * 0.6, t < BEATS.stink ? 0.5 : 0),
    smile: Math.max(hold(t, BEATS.drink + 0.6, END("tips"), 0.2, 0.2) * 0.8, hold(t, S("komen"), END("komen"), 0.3, 0.2) * 0.75),
    blush: 0.35,
  };
};

type Posed = NonNullable<React.ComponentProps<typeof Character3D>["onPosed"]>;

const SiBiru: React.FC<{ t: number; onPosed: Posed }> = ({ t, onPosed }) => {
  const stretch = stretchAt(t);
  const disgust = disgustAt(t);
  const recoil = punch(t, BEATS.stink, 0.4);
  const gape = gapeAt(t);
  const point = pointAt(t);
  const wave = hold(t, BEATS.teamB, END("komen") - 0.1, 0.3, 0.3);
  const land = SCENES.slice(1).reduce((m, sc) => m + punch(t, sc.start + 0.05, 0.3), 0);

  const bones: BoneOverride = {
    spine_01: [land * 0.05 - stretch * 0.15 - recoil * 0.2 - gape * 0.15, 0, 0],
    Head: [-stretch * 0.2 - recoil * 0.3 - gape * 0.45 + disgust * 0.05, -point * 0.2 + disgust * 0.25, 0],
    // menggeliat: kedua lengan naik ke atas (simetris)
    upperarm_r: [point * 0.95 + stretch * 0.6, 0, -stretch * 1.5 - point * 0.55],
    lowerarm_r: [point * 0.15, 0, -stretch * 0.3],
    upperarm_l: [stretch * 0.6, 0, stretch * 1.5 + wave * 1.75],
    lowerarm_l: [-wave * 1.05, 0, stretch * 0.3],
  };

  const sw = strokes(t, BEATS.brush, BEATS.drink - 0.35, 5) * 0.12;
  const reach: ReachSpec | undefined =
    t < S("p1")
      ? { r: { to: "mouth", w: cupAt(t), nudge: [-0.02, -0.06, 0], out: 0.16 } }
      : t >= S("tips") && t < S("komen")
        ? t < BEATS.drink - 0.3
          ? { r: { to: "mouth", w: brushAt(t), nudge: [-0.3 + sw, -0.04, 0], out: 0.15 } }
          : { r: { to: "mouth", w: drinkAt(t), nudge: [0, -0.12, 0], out: 0.3 } }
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

/** awan bau hijau: 4 gumpal keluar dari mulut */
const Stink: React.FC<{ t: number; groupRef: React.RefObject<THREE.Group | null> }> = ({ t, groupRef }) => {
  const k = stinkAt(t);
  const at = t < S("p1") + 0.5 ? BEATS.stink : BEATS.gas;
  return (
    <group ref={groupRef} visible={k > 0.02}>
      {[0, 1, 2, 3].map((i) => {
        const u = pr(t, at + i * 0.08, 0.6, EASE.out);
        return (
          <mesh key={i} position={[(i - 1.5) * 0.22 * u, 0.02 + (i % 2) * 0.12 * u, 0.12 + (0.18 + i * 0.1) * u]} scale={(0.07 + 0.09 * u) * k}>
            <sphereGeometry args={[1, 14, 10]} />
            <meshStandardMaterial color={i % 2 ? "#8bd65a" : "#a8e06b"} transparent opacity={0.75} roughness={1} />
          </mesh>
        );
      })}
    </group>
  );
};

const Toothbrush: React.FC<{ groupRef: React.RefObject<THREE.Group | null> }> = ({ groupRef }) => (
  <group ref={groupRef}>
    {/* gagang sepanjang +Z, kepala sikat di ujung */}
    <mesh position={[0, 0, 0.12]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.018, 0.018, 0.3, 8]} />
      <meshStandardMaterial color="#3e7bfa" />
    </mesh>
    <mesh position={[0, 0.025, 0.25]}>
      <boxGeometry args={[0.03, 0.04, 0.06]} />
      <meshStandardMaterial color="#ffffff" />
    </mesh>
  </group>
);

const Glass: React.FC<{ groupRef: React.RefObject<THREE.Group | null> }> = ({ groupRef }) => (
  <group ref={groupRef}>
    <mesh>
      <cylinderGeometry args={[0.09, 0.08, 0.24, 18]} />
      <meshStandardMaterial color="#cfefff" transparent opacity={0.55} roughness={0.1} />
    </mesh>
    <mesh position={[0, -0.03, 0]}>
      <cylinderGeometry args={[0.08, 0.075, 0.16, 18]} />
      <meshStandardMaterial color="#5ab8ff" transparent opacity={0.6} />
    </mesh>
  </group>
);

/** jendela pagi + matahari */
const SunWindow: React.FC = () => (
  <group position={[-1.9, 3.1, -1.72]}>
    <mesh>
      <boxGeometry args={[1.4, 1.2, 0.04]} />
      <meshStandardMaterial color="#ffffff" />
    </mesh>
    <mesh position={[0, 0, 0.025]}>
      <planeGeometry args={[1.25, 1.05]} />
      <meshStandardMaterial color="#8fd3ff" />
    </mesh>
    <mesh position={[0.25, 0.18, 0.03]}>
      <circleGeometry args={[0.2, 24]} />
      <meshStandardMaterial color="#ffd84d" emissive="#ffc400" emissiveIntensity={0.9} />
    </mesh>
  </group>
);

export const Scene3D: React.FC<{ width: number; height: number }> = ({ width, height }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const stinkRef = useRef<THREE.Group>(null);
  const brushRef = useRef<THREE.Group>(null);
  const glassRef = useRef<THREE.Group>(null);
  const brush = brushAt(t);
  const drink = drinkAt(t);
  const onPosed: Posed = ({ hands, face, headForward }) => {
    const sRef = stinkRef.current;
    if (sRef) {
      sRef.position.copy(face("mouth"));
      sRef.lookAt(face("mouth").add(headForward));
    }
    const b = brushRef.current;
    if (b) {
      b.visible = brush > 0.05;
      if (hands.r) {
        b.position.copy(hands.r);
        b.lookAt(face("mouth"));
      }
    }
    const g = glassRef.current;
    if (g) {
      g.visible = drink > 0.05;
      if (hands.r) g.position.copy(hands.r).addScaledVector(headForward, 0.06);
      g.rotation.set(0, 0, 0);
      g.rotateX(-drink * 0.7);
    }
  };
  return (
    <ThreeCanvas width={width} height={height} camera={{ fov: FOV, position: [0, 2.6, 7.8] }}>
      <Camera t={t} />
      <SetLights t={t} palette={PAL} ambient={0.75} flashes={[BEATS.stink]} />
      <SetRoom t={t} palette={PAL} seat="bed">
        <SunWindow />
      </SetRoom>
      <SiBiru t={t} onPosed={onPosed} />
      <ASK.Askers t={t} />
      <Stink t={t} groupRef={stinkRef} />
      <Toothbrush groupRef={brushRef} />
      <Glass groupRef={glassRef} />
    </ThreeCanvas>
  );
};
