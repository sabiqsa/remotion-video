// Scene 3D "digaruk makin gatal" — si biru (comma hitam, kaos oranye) di bean bag ungu, kamar hijau tua.
// Lengan kiri bertumpu di lutut; tangan kanan menggaruk lengan bawah kiri (IK ke tulang hand_l,
// maju-mundur cepat). Bekas merah di lengan bawah kiri (menempel di antara tulang lowerarm_l & hand_l lewat
// onPosed) melebar saat makin digaruk. p1: lega sebentar. p2: senyum (serotonin). p3: gatal lagi → garuk lebih
// cepat. Tips: kantong es biru di tangan kanan ditempel ke lengan, lalu ditepuk pelan 2×. Komen: tunjuk & lambai.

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

const PAL = PALETTES.forest;
const WARDROBE: Wardrobe = { hair: "comma", outfit: "tee", accessories: [] };
const COLORS = { shirt: "#ff8a3d", hair: "#1b1b22", pants: "#2f3a4b" };
/** perkiraan titik lengan bawah kiri (untuk kata "srek" di overlay) */
const ARM: [number, number, number] = [0.15, 1.55, 0.8];

/** penanya: A di kiri (menghadap kanan), B di kanan (menghadap kiri) */
const ASK_SPEC: AskSpec = {
  a: { x: -2.05, z: 0.4, rot: 0.6, wardrobe: {"hair": "spiky", "outfit": "tee", "accessories": []}, colors: {"shirt": "#7ab8ff", "hair": "#e8c15a", "pants": "#2f3a4b"} },
  b: { x: 2.05, z: 0.5, rot: -0.6, wardrobe: {"hair": "comma", "outfit": "shirt", "accessories": ["glasses_square"]}, colors: {"shirt": "#7ef0c8", "hair": "#1b1b22", "pants": "#2f3a4b"} },
  lines: ASK_LINES,
};

const RIG = makeCameraRig(askRig(ASK_SPEC, { scenes: SCENES, shakes: SHAKES, punches: PUNCHES, closeDist: 4.2 }));
export const { Camera, toScreen } = RIG;
export const ASK = makeAsk({ script: SCRIPT, vo: VO, spec: ASK_SPEC, toScreen, baseFace: (t) => RIG.faceScreen(t), votes: [BEATS.teamA, BEATS.teamB] });
/** wajah yang disorot: si biru, atau penanya di gilirannya */
export const faceScreen = ASK.faceScreen;
export const armScreen = (t: number) => toScreen(t, ARM);

/** lengan kiri dilipat di depan dada (sepanjang konten kecuali komen) */
const foldAt = (t: number) => (t < S("komen") ? 1 : 1 - pr(t, S("komen"), 0.3, EASE.inOut));
/** menggaruk: hook, p1 sampai lega, p3 setelah gatal lagi */
export const scratchAt = (t: number) =>
  Math.max(t < S("p2") ? 1 - pr(t, BEATS.gone - 0.2, 0.25, EASE.inOut) : 0, hold(t, BEATS.again - 0.15, END("p3") - 0.1, 0.2, 0.25));
const iceAt = (t: number) => hold(t, BEATS.ice - 0.25, END("tips") - 0.15, 0.3, 0.25);
const pointAt = (t: number) => hold(t, BEATS.teamA - 0.25, BEATS.teamB - 0.1, 0.2, 0.2);
/** sapuan garuk: hook 8×, p3 10× (lebih cepat), p1 lebih pelan */
const scratchStroke = (t: number) =>
  strokes(t, 0, S("p1"), 8) + strokes(t, S("p1"), BEATS.gone, 5) + strokes(t, BEATS.again - 0.1, END("p3"), 10);
/** merah: melebar di hook, memudar saat lega, muncul lagi di p3, memudar saat es */
export const rednessAt = (t: number) =>
  Math.max(0.35 + 0.65 * pr(t, 0, BEATS.more + 0.3, EASE.out), 0) * (1 - pr(t, BEATS.gone, 0.5) * 0.6) * (t < BEATS.ice ? 1 : 1 - pr(t, BEATS.ice, 1.2) * 0.8) +
  (t >= BEATS.again ? pr(t, BEATS.again, 0.5) * 0.4 * (1 - pr(t, BEATS.ice, 1.0)) : 0);

const BLINKS = [4.1, 9.8, 13.2, 24.5];

const faceAt = (t: number): FaceState => {
  const blink = BLINKS.some((b) => Math.abs(t - b) < 0.05) ? 0.1 : 1;
  const sc = scratchAt(t);
  const relief = Math.max(hold(t, BEATS.gone, END("p2"), 0.25, 0.2), hold(t, BEATS.ice + 0.3, END("tips"), 0.3, 0.2));
  const ignite = hold(t, BEATS.ignite, END("p3"), 0.12, 0.2);
  return {
    eyeOpen: relief > 0.5 ? 0.35 : sc > 0.5 ? 0.4 : blink,
    pain: sc * 0.5 + ignite * 0.3,
    sad: sc * 0.6,
    surprise: hold(t, BEATS.ignite, BEATS.again, 0.1, 0.2) * 0.8,
    shock: hold(t, BEATS.ignite, BEATS.again, 0.1, 0.2) * 0.7,
    smile: Math.max(relief * 0.85, hold(t, BEATS.sero, END("p2"), 0.2, 0.2) * 0.6, hold(t, S("komen"), END("komen"), 0.3, 0.2) * 0.75),
    blush: 0.3,
  };
};

type Posed = NonNullable<React.ComponentProps<typeof Character3D>["onPosed"]>;

const SiBiru: React.FC<{ t: number; onPosed: Posed }> = ({ t, onPosed }) => {
  const fold = foldAt(t);
  const sc = scratchAt(t);
  const ice = iceAt(t);
  const point = pointAt(t);
  const wave = hold(t, BEATS.teamB, END("komen") - 0.1, 0.3, 0.3);
  const land = SCENES.slice(1).reduce((m, sc2) => m + punch(t, sc2.start + 0.05, 0.3), 0);
  const pat = [0, 1].reduce((m, i) => m + punch(t, BEATS.pat + i * 0.3, 0.28), 0);

  const bones: BoneOverride = {
    spine_01: [land * 0.05 + sc * 0.12, 0, 0],
    Head: [sc * 0.25 + ice * 0.15, -point * 0.2, sc * 0.08],
    // lengan kiri bertumpu di lutut (pose klip); diangkat sedikit supaya lengan bawahnya terlihat
    upperarm_l: [fold * 0.15, 0, wave * 1.75],
    lowerarm_l: [fold * 0.2 - wave * 1.05, 0, 0],
    upperarm_r: [point * 0.95, 0, -point * 0.55],
    lowerarm_r: [point * 0.15, 0, 0],
  };

  const reach: ReachSpec | undefined =
    sc > 0.01
      ? { r: { to: { bone: "hand_l", offset: [0.02, 0.08, -0.12 + scratchStroke(t) * 0.07] }, w: sc } }
      : ice > 0.01
        ? { r: { to: { bone: "hand_l", offset: [0.02, 0.12 + pat * 0.1, -0.12] }, w: ice } }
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

/** bekas merah di lengan bawah kiri (diposisikan di onPosed) */
const Redness: React.FC<{ t: number; groupRef: React.RefObject<THREE.Group | null> }> = ({ t, groupRef }) => {
  const r = rednessAt(t);
  return (
    <group ref={groupRef} visible={r > 0.03 && t < S("komen")}>
      <mesh scale={[0.05 + 0.07 * r, 0.05 + 0.07 * r, 0.05 + 0.07 * r]}>
        <sphereGeometry args={[1, 16, 12]} />
        <meshBasicMaterial color="#ff3b4e" transparent opacity={0.35 + 0.45 * r} />
      </mesh>
    </group>
  );
};

/** kantong es biru di tangan kanan saat tips */
const IcePack: React.FC<{ groupRef: React.RefObject<THREE.Group | null> }> = ({ groupRef }) => (
  <group ref={groupRef}>
    <mesh>
      <boxGeometry args={[0.24, 0.08, 0.16]} />
      <meshStandardMaterial color="#7fd4ff" roughness={0.3} transparent opacity={0.9} />
    </mesh>
    <mesh position={[0, 0.05, 0]}>
      <boxGeometry args={[0.06, 0.04, 0.06]} />
      <meshStandardMaterial color="#ffffff" />
    </mesh>
  </group>
);

/** jendela siang + pot kaktus (lucu: kaktus = gatal) */
const Decor: React.FC = () => (
  <group>
    <group position={[-1.9, 3.1, -1.72]}>
      <mesh>
        <boxGeometry args={[1.4, 1.2, 0.04]} />
        <meshStandardMaterial color="#f6e7c8" />
      </mesh>
      <mesh position={[0, 0, 0.025]}>
        <planeGeometry args={[1.25, 1.05]} />
        <meshStandardMaterial color="#9fe3ff" />
      </mesh>
    </group>
    <group position={[-2.3, 0, -0.8]}>
      <mesh position={[0, 0.22, 0]}>
        <cylinderGeometry args={[0.24, 0.18, 0.44, 16]} />
        <meshStandardMaterial color="#e5484d" />
      </mesh>
      <mesh position={[0, 0.75, 0]} scale={[0.22, 0.42, 0.22]}>
        <sphereGeometry args={[1, 16, 12]} />
        <meshStandardMaterial color="#2e9e57" />
      </mesh>
      <mesh position={[0.25, 0.8, 0]} scale={[0.1, 0.18, 0.1]}>
        <sphereGeometry args={[1, 12, 10]} />
        <meshStandardMaterial color="#2e9e57" />
      </mesh>
    </group>
  </group>
);

export const Scene3D: React.FC<{ width: number; height: number }> = ({ width, height }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const redRef = useRef<THREE.Group>(null);
  const iceRef = useRef<THREE.Group>(null);
  const ice = iceAt(t);
  const onPosed: Posed = ({ bone, hands }) => {
    const a = bone("lowerarm_l");
    const b = bone("hand_l");
    if (a && b && redRef.current) redRef.current.position.copy(a.lerp(b, 0.65)).add(new THREE.Vector3(0, 0.04, 0.05));
    const ip = iceRef.current;
    if (ip) {
      ip.visible = ice > 0.05;
      ip.scale.setScalar(Math.max(0.001, ice));
      if (hands.r) ip.position.copy(hands.r).add(new THREE.Vector3(0.04, -0.04, 0.05));
    }
  };
  return (
    <ThreeCanvas width={width} height={height} camera={{ fov: FOV, position: [0, 2.6, 7.8] }}>
      <Camera t={t} />
      <SetLights t={t} palette={PAL} flashes={[BEATS.ignite]} />
      <SetRoom t={t} palette={PAL} seat="beanbag" flashes={[BEATS.ignite]}>
        <Decor />
      </SetRoom>
      <SiBiru t={t} onPosed={onPosed} />
      <ASK.Askers t={t} />
      <Redness t={t} groupRef={redRef} />
      <IcePack groupRef={iceRef} />
    </ThreeCanvas>
  );
};
