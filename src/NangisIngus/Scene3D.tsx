// Scene 3D "nangis bikin hidung meler" — si biru (comma cokelat, kaos kuning) di bean bag oranye, menonton film
// sedih (TV kecil di kiri, layar hati retak). Hook & p3: menangis — aliran air mata turun dari KEDUA mata
// (posisi mata asli lewat onPosed, simetris) + tetes ingus dari hidung yang memanjang. Tips: tisu di tangan
// kanan mengelap hidung (IK ke hidung, 2 usapan) → ingus hilang. Komen: tunjuk & lambai.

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

const PAL = PALETTES.mint;
const WARDROBE: Wardrobe = { hair: "comma", outfit: "tee", accessories: [] };
const COLORS = { shirt: "#ffd84d", hair: "#6b3f22", pants: "#2f3a4b" };

/** penanya: A di kiri (menghadap kanan), B di kanan (menghadap kiri) */
const ASK_SPEC: AskSpec = {
  a: { x: -2.05, z: 0.4, rot: 0.6, wardrobe: {"hair": "side", "outfit": "hoodie", "accessories": []}, colors: {"shirt": "#ff9fc3", "hair": "#3a2418", "pants": "#2f3a4b"} },
  b: { x: 2.05, z: 0.5, rot: -0.6, wardrobe: {"hair": "spiky", "outfit": "jacket", "accessories": []}, colors: {"shirt": "#5b6472", "hair": "#1b1b22", "pants": "#2f3a4b"} },
  lines: ASK_LINES,
};

const RIG = makeCameraRig(askRig(ASK_SPEC, { scenes: SCENES, shakes: SHAKES, punches: PUNCHES }));
export const { Camera, toScreen } = RIG;
export const ASK = makeAsk({ script: SCRIPT, vo: VO, spec: ASK_SPEC, toScreen, baseFace: (t) => RIG.faceScreen(t), votes: [BEATS.teamA, BEATS.teamB] });
/** wajah yang disorot: si biru, atau penanya di gilirannya */
export const faceScreen = ASK.faceScreen;

/** menangis: hook (sejak frame 0) & p3 */
export const cryAt = (t: number) => Math.max(1 - pr(t, S("p1") + 0.2, 0.4, EASE.inOut), hold(t, BEATS.lots - 0.2, END("p3") - 0.1, 0.3, 0.3));
/** ingus memanjang di hook & p3, hilang saat dilap */
const snotAt = (t: number) =>
  Math.max(pr(t, BEATS.runny - 0.3, 0.6, EASE.out) * (1 - pr(t, S("p1") + 0.1, 0.3)), pr(t, BEATS.flow, 0.7, EASE.out) * (1 - pr(t, BEATS.wipe + 0.2, 0.25)));
const tissueAt = (t: number) => hold(t, BEATS.tissue - 0.2, END("tips") - 0.15, 0.3, 0.25);
const wipeAt = (t: number) => hold(t, BEATS.tissue, END("tips") - 0.2, 0.3, 0.25);
const pointAt = (t: number) => hold(t, BEATS.teamA - 0.25, BEATS.teamB - 0.1, 0.2, 0.2);
const sob = (t: number) => [0.3, 0.9, 1.6, BEATS.lots, BEATS.lots + 0.7].reduce((m, a) => m + punch(t, a, 0.3), 0);

const BLINKS = [4.3, 8.7, 22.4];

const faceAt = (t: number): FaceState => {
  const blink = BLINKS.some((b) => Math.abs(t - b) < 0.05) ? 0.1 : 1;
  const cry = cryAt(t);
  return {
    eyeOpen: cry > 0.5 ? 0.25 : blink,
    sad: cry,
    frown: cry * 0.8,
    open: cry * 0.3 + sob(t) * 0.2,
    blush: 0.3 + cry * 0.5,
    smile: Math.max(hold(t, BEATS.wipe + 0.3, END("tips"), 0.2, 0.2) * 0.7, hold(t, S("komen"), END("komen"), 0.3, 0.2) * 0.75),
    surprise: hold(t, BEATS.two, END("p2"), 0.2, 0.2) * 0.4,
  };
};

type Posed = NonNullable<React.ComponentProps<typeof Character3D>["onPosed"]>;

const SiBiru: React.FC<{ t: number; onPosed: Posed }> = ({ t, onPosed }) => {
  const cry = cryAt(t);
  const s = sob(t);
  const point = pointAt(t);
  const wave = hold(t, BEATS.teamB, END("komen") - 0.1, 0.3, 0.3);
  const land = SCENES.slice(1).reduce((m, sc) => m + punch(t, sc.start + 0.05, 0.3), 0);
  const bones: BoneOverride = {
    spine_01: [land * 0.05 + cry * 0.1 + s * 0.06, 0, 0],
    clavicle_l: [0, 0, s * 0.12],
    clavicle_r: [0, 0, -s * 0.12],
    Head: [cry * 0.15 - s * 0.05, -point * 0.2 - cry * 0.15, 0],
    upperarm_r: [point * 0.95, 0, -point * 0.55],
    lowerarm_r: [point * 0.15, 0, 0],
    upperarm_l: [0, 0, wave * 1.75],
    lowerarm_l: [-wave * 1.05, 0, 0],
  };
  const reach: ReachSpec = { r: { to: "nose", w: wipeAt(t), nudge: [strokes(t, BEATS.wipe - 0.1, END("tips") - 0.3, 2) * 0.12, -0.08, 0], out: 0.14 } };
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

/** aliran air mata: kapsul biru dari bawah mata turun ke pipi (ujung atas di mata) */
const Tear: React.FC<{ t: number; groupRef: React.RefObject<THREE.Group | null> }> = ({ t, groupRef }) => {
  const k = cryAt(t);
  const len = 0.04 + 0.15 * k;
  return (
    <group ref={groupRef} visible={k > 0.05}>
      <mesh position={[0, -len / 2, 0]}>
        <capsuleGeometry args={[0.022, len, 4, 10]} />
        <meshStandardMaterial color="#7fd4ff" transparent opacity={0.85} roughness={0.05} />
      </mesh>
    </group>
  );
};

const Snot: React.FC<{ t: number; groupRef: React.RefObject<THREE.Group | null> }> = ({ t, groupRef }) => {
  const k = snotAt(t);
  const len = 0.03 + 0.18 * k;
  return (
    <group ref={groupRef} visible={k > 0.03}>
      <mesh position={[0, -len / 2, 0]}>
        <cylinderGeometry args={[0.015, 0.024, len, 10]} />
        <meshStandardMaterial color="#c8f0d8" transparent opacity={0.85} roughness={0.1} />
      </mesh>
      <mesh position={[0, -len, 0]}>
        <sphereGeometry args={[0.03, 12, 10]} />
        <meshStandardMaterial color="#c8f0d8" transparent opacity={0.9} roughness={0.1} />
      </mesh>
    </group>
  );
};

const Tissue: React.FC<{ groupRef: React.RefObject<THREE.Group | null> }> = ({ groupRef }) => (
  <group ref={groupRef}>
    <mesh rotation={[0.3, 0.2, 0.4]}>
      <boxGeometry args={[0.2, 0.2, 0.02]} />
      <meshStandardMaterial color="#ffffff" roughness={1} />
    </mesh>
  </group>
);

/** TV kecil di kiri: layar hati retak (film sedih) */
const SadTV: React.FC = () => (
  <group position={[-2.1, 0, -0.6]}>
    <mesh position={[0, 0.35, 0]}>
      <boxGeometry args={[0.9, 0.7, 0.5]} />
      <meshStandardMaterial color="#6b4a33" />
    </mesh>
    <mesh position={[0, 1.15, 0]} rotation={[0, 0.5, 0]}>
      <boxGeometry args={[1.1, 0.75, 0.08]} />
      <meshStandardMaterial color="#1c1a26" />
    </mesh>
    <mesh position={[0.02, 1.15, 0.045]} rotation={[0, 0.5, 0]}>
      <planeGeometry args={[0.95, 0.6]} />
      <meshStandardMaterial color="#3a4a8a" emissive="#3a4a8a" emissiveIntensity={0.6} />
    </mesh>
    <group position={[0.03, 1.15, 0.06]} rotation={[0, 0.5, 0]}>
      <mesh position={[-0.05, 0.03, 0]}>
        <circleGeometry args={[0.08, 16]} />
        <meshBasicMaterial color="#ff4d6d" />
      </mesh>
      <mesh position={[0.07, 0.03, 0]}>
        <circleGeometry args={[0.08, 16]} />
        <meshBasicMaterial color="#ff4d6d" />
      </mesh>
      <mesh position={[0.01, -0.06, 0]} rotation={[0, 0, Math.PI / 4]}>
        <planeGeometry args={[0.15, 0.15]} />
        <meshBasicMaterial color="#ff4d6d" />
      </mesh>
    </group>
  </group>
);

export const Scene3D: React.FC<{ width: number; height: number }> = ({ width, height }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const tearL = useRef<THREE.Group>(null);
  const tearR = useRef<THREE.Group>(null);
  const snotRef = useRef<THREE.Group>(null);
  const tissueRef = useRef<THREE.Group>(null);
  const tissue = tissueAt(t);
  const onPosed: Posed = ({ eyes, face, headForward, hands }) => {
    // aliran air mata tepat di bawah tiap mata (simetris), sedikit di depan permukaan
    [tearL.current, tearR.current].forEach((g, i) => {
      if (g && eyes[i]) g.position.copy(eyes[i]).addScaledVector(headForward, 0.04).add(new THREE.Vector3(0, -0.06, 0));
    });
    if (snotRef.current) snotRef.current.position.copy(face("nose")).add(new THREE.Vector3(0.02, -0.05, 0));
    const ts = tissueRef.current;
    if (ts) {
      ts.visible = tissue > 0.05;
      if (hands.r) ts.position.copy(hands.r).addScaledVector(headForward, 0.06);
    }
  };
  return (
    <ThreeCanvas width={width} height={height} camera={{ fov: FOV, position: [0, 2.6, 7.8] }}>
      <Camera t={t} />
      <SetLights t={t} palette={PAL} flashes={[BEATS.runny]} />
      <SetRoom t={t} palette={PAL} seat="beanbag">
        <SadTV />
      </SetRoom>
      <SiBiru t={t} onPosed={onPosed} />
      <ASK.Askers t={t} />
      <Tear t={t} groupRef={tearL} />
      <Tear t={t} groupRef={tearR} />
      <Snot t={t} groupRef={snotRef} />
      <Tissue groupRef={tissueRef} />
    </ThreeCanvas>
  );
};
