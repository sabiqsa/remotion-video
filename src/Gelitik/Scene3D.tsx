// Scene 3D "gak bisa gelitikin diri sendiri" — si biru (spiky pirang, kaos hijau) di bean bag oranye.
// Hook: bulu pink di tangan kanan menyapu hidung 3× (IK ke hidung), muka tetap datar. p1: mengangkat tangan
// & menatapnya. p2: bulu di pipi (IK), datar. p3: angkat bahu. Tips: teman (comma cokelat, kaos oranye) masuk
// dan menggelitik ketiak kiri si biru dengan bulu (IK teman ke titik dunia) → si biru NGAKAK (badan terguncang
// 3×, mata terpejam); lalu coba sendiri → datar lagi. Komen: tunjuk & lambai.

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

const PAL = PALETTES.mint;
const WARDROBE: Wardrobe = { hair: "spiky", outfit: "tee", accessories: [] };
const COLORS = { shirt: "#3ecf6e", hair: "#e8c15a", pants: "#2f3a4b" };
const FRIEND_WARDROBE: Wardrobe = { hair: "comma", outfit: "tee", accessories: [] };
const FRIEND_COLORS = { shirt: "#ff9f43", hair: "#6b3f22", pants: "#2b3a55", skin: "#e0a98a" };
const FRIEND_X = 1.35;
/** titik ketiak kiri si biru (sisi kanan layar) yang digelitik teman */
const ARMPIT: [number, number, number] = [0.55, 1.72, 0.3];

/** penanya: A di kiri (menghadap kanan), B di kanan (menghadap kiri) */
const ASK_SPEC: AskSpec = {
  a: { x: -2.05, z: 0.4, rot: 0.6, wardrobe: {"hair": "ponytail", "outfit": "hoodie", "accessories": []}, colors: {"shirt": "#ff7eb6", "hair": "#e8c15a", "pants": "#2f3a4b"} },
  b: { x: 2.05, z: 0.5, rot: -0.6, wardrobe: {"hair": "side", "outfit": "doctor", "accessories": ["stethoscope"]}, colors: {"shirt": "#ffffff", "hair": "#1b1b22", "pants": "#2f3a4b"} },
  lines: ASK_LINES,
};

const RIG = makeCameraRig(askRig(ASK_SPEC, {
  scenes: SCENES,
  shakes: SHAKES,
  punches: PUNCHES,
  // tips: mundur sedikit supaya teman ikut masuk bingkai
  poses: { tips: P(0.65, 2.5, 6.1, 2.0, 0.65) },
}));
export const { Camera, toScreen } = RIG;
export const ASK = makeAsk({ script: SCRIPT, vo: VO, spec: ASK_SPEC, toScreen, baseFace: (t) => RIG.faceScreen(t), votes: [BEATS.teamA, BEATS.teamB] });
/** wajah yang disorot: si biru, atau penanya di gilirannya */
export const faceScreen = ASK.faceScreen;
export const friendFaceScreen = (t: number) => toScreen(t, [FRIEND_X - 0.1, 3.05, 0.6]);

/* ------------------------------ ketukan tubuh ------------------------------ */

/** hook: bulu di hidung sejak frame 0 */
const noseAt = (t: number) => (t < S("p1") ? 1 - pr(t, S("p1") - 0.35, 0.3, EASE.inOut) : 0);
const lookHandAt = (t: number) => hold(t, BEATS.know - 0.2, END("p1") - 0.15, 0.3, 0.25);
const cheekAt = (t: number) => hold(t, S("p2") + 0.3, END("p2") - 0.2, 0.35, 0.3);
const shrugAt = (t: number) => hold(t, BEATS.shrug, END("p3") - 0.1, 0.2, 0.25);
const laughAt = (t: number) => hold(t, BEATS.laugh - 0.1, BEATS.self - 0.1, 0.12, 0.25);
const selfAt = (t: number) => hold(t, BEATS.self, END("tips") - 0.1, 0.3, 0.2);
const pointAt = (t: number) => hold(t, BEATS.teamA - 0.25, BEATS.teamB - 0.1, 0.2, 0.2);
/** guncangan tawa 0..1 (3 hentakan) */
const shakeLaugh = (t: number) => [0, 0.3, 0.6].reduce((m, d) => m + punch(t, BEATS.laugh + d, 0.25), 0);

const BLINKS = [4.0, 8.5, 13.6, 25.2];

const faceAt = (t: number): FaceState => {
  const blink = BLINKS.some((b) => Math.abs(t - b) < 0.05) ? 0.1 : 1;
  const laugh = laughAt(t);
  const flat = Math.max(noseAt(t), cheekAt(t), selfAt(t), shrugAt(t));
  return {
    eyeOpen: laugh > 0.4 ? 0.08 : flat > 0.5 ? 0.55 : blink,
    sleepy: flat * 0.6,
    smile: Math.max(laugh, hold(t, S("komen"), END("komen"), 0.3, 0.2) * 0.75),
    open: laugh * 0.9,
    surprise: Math.max(hold(t, BEATS.know, BEATS.move + 0.6, 0.15, 0.2) * 0.7, hold(t, BEATS.surprise, BEATS.predicted, 0.15, 0.2) * 0.6),
    blush: 0.3 + laugh * 0.6,
  };
};

type Posed = NonNullable<React.ComponentProps<typeof Character3D>["onPosed"]>;

const SiBiru: React.FC<{ t: number; onPosed: Posed }> = ({ t, onPosed }) => {
  const look = lookHandAt(t);
  const shrug = shrugAt(t);
  const laugh = laughAt(t);
  const jig = shakeLaugh(t);
  const point = pointAt(t);
  const wave = hold(t, BEATS.teamB, END("komen") - 0.1, 0.3, 0.3);
  const land = SCENES.slice(1).reduce((m, sc) => m + punch(t, sc.start + 0.05, 0.3), 0);

  const bones: BoneOverride = {
    spine_01: [land * 0.05 + laugh * 0.12 + jig * 0.1, laugh * 0.15, 0],
    spine_02: [jig * 0.06, 0, 0],
    clavicle_l: [0, 0, shrug * 0.3 + jig * 0.1],
    clavicle_r: [0, 0, -shrug * 0.3 - jig * 0.1],
    Head: [-look * 0.05 + jig * 0.12 - laugh * 0.15, look * 0.35 - point * 0.2 - laugh * 0.25, 0],
    // p1: tangan kiri diangkat ke depan wajah, ditatap; p3: telapak terbuka (angkat bahu)
    upperarm_r: [point * 0.95, 0, -point * 0.55 - shrug * 0.5],
    lowerarm_r: [point * 0.15, 0, -shrug * 0.6],
    upperarm_l: [look * 1.0 + laugh * 0.3, 0, look * 0.2 + shrug * 0.5 + wave * 1.75 + laugh * 0.3],
    lowerarm_l: [look * 0.9 - wave * 1.05, 0, shrug * 0.6],
  };

  // bulu di tangan kanan: hidung (hook, sapuan 3×), pipi (p2), hidung lagi (tips: coba sendiri)
  const sw = strokes(t, BEATS.tickle, S("p1") - 0.4, 3) * 0.1 + strokes(t, S("p2") + 0.6, END("p2") - 0.4, 3) * 0.08 + strokes(t, BEATS.self + 0.2, END("tips") - 0.2, 2) * 0.1;
  const reach: ReachSpec | undefined =
    t < S("p1")
      ? { r: { to: "nose", w: noseAt(t), nudge: [-0.26 + sw, -0.16, 0.05], out: 0.3 } }
      : t >= S("p2") && t < S("p3")
        ? { r: { to: "cheekR", w: cheekAt(t), nudge: [-0.15, -0.22 + sw, 0], out: 0.3 } }
        : t >= S("tips") && t < S("komen")
          ? { r: { to: "nose", w: selfAt(t), nudge: [-0.26 + sw, -0.16, 0.05], out: 0.3 } }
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
        { clip: "Sitting_Talking_Loop", at: S("p3"), fade: 0.3 },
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

/* ------------------------------ teman ------------------------------ */

const Friend: React.FC<{ t: number; onPosed: Posed }> = ({ t, onPosed }) => {
  const enter = pr(t, BEATS.friend - 0.45, 0.55, EASE.out);
  if (enter <= 0 || t > END("tips")) return null;
  const leave = pr(t, BEATS.self - 0.2, 0.4, EASE.in);
  const x = FRIEND_X + (1 - enter) * 2.2 + leave * 2.4;
  const walking = enter < 1 || leave > 0;
  const tickle = hold(t, BEATS.friend + 0.1, BEATS.self - 0.25, 0.3, 0.2);
  const sw = strokes(t, BEATS.friend + 0.3, BEATS.self - 0.3, 5) * 0.08;
  return (
    <Character3D
      look="cartoon"
      face={{ smile: 0.9, eyeOpen: 0.8, blush: 0.4 }}
      wardrobe={FRIEND_WARDROBE}
      colors={FRIEND_COLORS}
      t={t + 0.6}
      clips={[
        { clip: "Walk_Loop", at: 0 },
        { clip: "Idle_Loop", at: BEATS.friend, fade: 0.2 },
        { clip: "Walk_Loop", at: BEATS.self - 0.2, fade: 0.15 },
      ]}
      bones={{ spine_01: [tickle * 0.25, 0, 0], Head: [tickle * 0.15, 0, 0] }}
      reach={walking ? undefined : { l: { to: [ARMPIT[0] + 0.25, ARMPIT[1] + sw, ARMPIT[2]], w: tickle } }}
      position={[x, -0.02, 0.35]}
      rotationY={walking && leave <= 0 ? -Math.PI / 2 : walking ? Math.PI / 2 : -1.25}
      scale={1.75 * 0.95}
      onPosed={onPosed}
    />
  );
};

/* ------------------------------ bulu ------------------------------ */

const Feather: React.FC<{ groupRef: React.RefObject<THREE.Group | null>; color?: string }> = ({ groupRef, color = "#ff8fc8" }) => (
  <group ref={groupRef}>
    {/* bulu memanjang di sumbu +Z (diarahkan ke titik lewat lookAt) */}
    <mesh position={[0, 0, 0.27]} scale={[0.07, 0.02, 0.3]}>
      <sphereGeometry args={[1, 16, 10]} />
      <meshStandardMaterial color={color} roughness={0.9} />
    </mesh>
    <mesh position={[0, 0, 0.14]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.006, 0.006, 0.42, 6]} />
      <meshStandardMaterial color="#ffffff" />
    </mesh>
  </group>
);

/** foto bingkai + tanaman di dinding kiri */
const Decor: React.FC = () => (
  <group>
    <group position={[-1.9, 3.1, -1.72]}>
      <mesh>
        <boxGeometry args={[1.2, 0.9, 0.04]} />
        <meshStandardMaterial color="#f6e7c8" />
      </mesh>
      <mesh position={[0, 0, 0.025]}>
        <planeGeometry args={[1.0, 0.7]} />
        <meshStandardMaterial color="#7ec8ff" />
      </mesh>
      <mesh position={[0.15, -0.12, 0.03]}>
        <circleGeometry args={[0.18, 3]} />
        <meshStandardMaterial color="#3ecf6e" />
      </mesh>
    </group>
    <group position={[-2.4, 0, -0.9]}>
      <mesh position={[0, 0.3, 0]}>
        <cylinderGeometry args={[0.25, 0.2, 0.6, 16]} />
        <meshStandardMaterial color="#e0a526" />
      </mesh>
      {[-0.2, 0, 0.2].map((x, i) => (
        <mesh key={i} position={[x, 0.9 + (i === 1 ? 0.2 : 0), 0]} scale={[0.25, 0.5, 0.25]}>
          <sphereGeometry args={[1, 12, 10]} />
          <meshStandardMaterial color="#2e9e57" />
        </mesh>
      ))}
    </group>
  </group>
);

/* ------------------------------ scene ------------------------------ */

export const Scene3D: React.FC<{ width: number; height: number }> = ({ width, height }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const myFeather = useRef<THREE.Group>(null);
  const friendFeather = useRef<THREE.Group>(null);
  const own = Math.max(noseAt(t), cheekAt(t), selfAt(t));
  const onPosed: Posed = ({ hands, face }) => {
    const f = myFeather.current;
    if (!f) return;
    f.visible = own > 0.05;
    if (hands.r) {
      f.position.copy(hands.r);
      f.lookAt(t >= S("p2") && t < S("p3") ? face("cheekR") : face("nose"));
    }
  };
  const friendPosed: Posed = ({ hands }) => {
    const f = friendFeather.current;
    if (!f) return;
    const on = t >= BEATS.friend - 0.2 && t < BEATS.self - 0.1;
    f.visible = on;
    if (hands.l) {
      f.position.copy(hands.l);
      f.lookAt(new THREE.Vector3(...ARMPIT));
    }
  };
  return (
    <ThreeCanvas width={width} height={height} camera={{ fov: FOV, position: [0, 2.6, 7.8] }}>
      <Camera t={t} />
      <SetLights t={t} palette={PAL} flashes={[BEATS.laugh]} />
      <SetRoom t={t} palette={PAL} seat="beanbag" flashes={[BEATS.laugh]}>
        <Decor />
      </SetRoom>
      <SiBiru t={t} onPosed={onPosed} />
      <ASK.Askers t={t} />
      <Friend t={t} onPosed={friendPosed} />
      <Feather groupRef={myFeather} />
      <Feather groupRef={friendFeather} color="#8fd3ff" />
    </ThreeCanvas>
  );
};
