// Scene 3D "pegal baru terasa 2 hari setelah olahraga" — si biru (ponytail pirang, kaos olahraga merah) di
// bangku, ruang hangat dengan rak dumbel. Hook: mencoba mengangkat kedua lengan (simetris) → macet setengah
// jalan & gemetar, meringis. p1: dumbel di tangan kanan, diangkat 3× (curl) lalu diam. p3: tangan kiri memijat
// bahu kanan (IK ke tulang upperarm_r). Tips: lengan direntangkan pelan sekali (peregangan ringan).

import { ThreeCanvas } from "@remotion/three";
import React, { useRef } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import type { FaceState } from "../brand/cartoonBody";
import { BoneOverride, Character3D } from "../brand/Character3D";
import type { ReachSpec } from "../brand/reachIK";
import { hold, pr, punch, strokes, wobble } from "../brand/short/anim";
import { askRig, AskSpec, makeAsk } from "../brand/short/askers";
import { FOV, makeCameraRig } from "../brand/short/camera";
import { PALETTES, SetLights, SetRoom } from "../brand/short/sets";
import type { Wardrobe } from "../brand/wardrobe";
import { EASE } from "../lib/motion";
import { BEATS, PUNCHES, SHAKES } from "./beats";
import { ASK_LINES, END, S, SCENES, SCRIPT } from "./script";
import { VO } from "./vo.generated";

const PAL = PALETTES.warm;
const WARDROBE: Wardrobe = { hair: "ponytail", outfit: "tee", accessories: [] };
const COLORS = { shirt: "#e5484d", hair: "#e8c15a", pants: "#2f3a4b" };

/** penanya: A di kiri (menghadap kanan), B di kanan (menghadap kiri) */
const ASK_SPEC: AskSpec = {
  a: { x: -2.05, z: 0.4, rot: 0.6, wardrobe: {"hair": "comma", "outfit": "hoodie", "accessories": []}, colors: {"shirt": "#8fb0ff", "hair": "#3a2418", "pants": "#2f3a4b"} },
  b: { x: 2.05, z: 0.5, rot: -0.6, wardrobe: {"hair": "spiky", "outfit": "tee", "accessories": []}, colors: {"shirt": "#ffd84d", "hair": "#1b1b22", "pants": "#2f3a4b", "skin": "#d9a07e"} },
  lines: ASK_LINES,
};

const RIG = makeCameraRig(askRig(ASK_SPEC, { scenes: SCENES, shakes: SHAKES, punches: PUNCHES }));
export const { Camera, toScreen } = RIG;
export const ASK = makeAsk({ script: SCRIPT, vo: VO, spec: ASK_SPEC, toScreen, baseFace: (t) => RIG.faceScreen(t), votes: [BEATS.teamA, BEATS.teamB] });
/** wajah yang disorot: si biru, atau penanya di gilirannya */
export const faceScreen = ASK.faceScreen;

/** hook: lengan naik lalu macet di ~45% & gemetar */
const liftAt = (t: number) => (t < S("p1") ? Math.min(pr(t, BEATS.lift, BEATS.stuck - BEATS.lift, EASE.out), 0.45) * (1 - pr(t, S("p1") - 0.3, 0.3)) : 0);
const painAt = (t: number) => Math.max(hold(t, BEATS.stuck - 0.1, S("p1") + 0.2, 0.1, 0.3), hold(t, BEATS.sore - 0.2, END("p3"), 0.2, 0.2));
const dumbAt = (t: number) => hold(t, S("p1") + 0.1, END("p1") - 0.1, 0.25, 0.25);
const curlAt = (t: number) => [0, 1, 2].reduce((m, i) => m + punch(t, BEATS.curl + i * 0.45, 0.42), 0);
const massageAt = (t: number) => hold(t, BEATS.sore - 0.4, END("p3") - 0.15, 0.3, 0.25);
const stretchAt = (t: number) => hold(t, BEATS.light - 0.2, BEATS.slow + 0.6, 0.8, 0.5);
const pointAt = (t: number) => hold(t, BEATS.teamA - 0.25, BEATS.teamB - 0.1, 0.2, 0.2);

const BLINKS = [4.6, 9.1, 13.7, 22.2];

const faceAt = (t: number): FaceState => {
  const blink = BLINKS.some((b) => Math.abs(t - b) < 0.05) ? 0.1 : 1;
  const pain = painAt(t);
  return {
    eyeOpen: pain > 0.5 ? 0.2 : blink,
    pain,
    sad: pain * 0.6,
    smile: Math.max(hold(t, S("p1"), END("p1"), 0.2, 0.2) * 0.7, stretchAt(t) * 0.7, hold(t, S("komen"), END("komen"), 0.3, 0.2) * 0.75),
    surprise: hold(t, BEATS.swell, END("p2"), 0.15, 0.2) * 0.6,
    blush: 0.35,
  };
};

type Posed = NonNullable<React.ComponentProps<typeof Character3D>["onPosed"]>;

const SiBiru: React.FC<{ t: number; onPosed: Posed }> = ({ t, onPosed }) => {
  const lift = liftAt(t);
  const tremble = t >= BEATS.stuck && t < S("p1") ? wobble(t, BEATS.stuck, 0.06, 1.6, 45) : 0;
  const dumb = dumbAt(t);
  const curl = curlAt(t);
  const stretch = stretchAt(t);
  const point = pointAt(t);
  const wave = hold(t, BEATS.teamB, END("komen") - 0.1, 0.3, 0.3);
  const land = SCENES.slice(1).reduce((m, sc) => m + punch(t, sc.start + 0.05, 0.3), 0);
  const pain = painAt(t);
  const bones: BoneOverride = {
    spine_01: [land * 0.05 + pain * 0.08, 0, 0],
    Head: [pain * 0.08, -point * 0.2 + massageAt(t) * 0.25, 0],
    // hook & tips: kedua lengan naik ke samping (simetris); p1: lengan kanan curl dumbel
    upperarm_r: [point * 0.95 + dumb * 0.35, 0, -(lift + tremble) * 2.0 - stretch * 1.3 - point * 0.55],
    lowerarm_r: [point * 0.15 + dumb * (0.6 + curl * 1.1), 0, 0],
    upperarm_l: [0, 0, (lift + tremble) * 2.0 + stretch * 1.3 + wave * 1.75],
    lowerarm_l: [-wave * 1.05, 0, 0],
  };
  // p3: tangan kiri memijat bahu kanan (IK ke tulang lengan atas kanan, maju-mundur)
  const reach: ReachSpec | undefined =
    massageAt(t) > 0.01 ? { l: { to: { bone: "upperarm_r", offset: [0.04, 0.06 + strokes(t, BEATS.sore - 0.2, END("p3") - 0.3, 3) * 0.04, 0.08] }, w: massageAt(t) } } : undefined;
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

const Dumbbell: React.FC<{ groupRef: React.RefObject<THREE.Group | null> }> = ({ groupRef }) => (
  <group ref={groupRef}>
    <mesh rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.02, 0.02, 0.3, 8]} />
      <meshStandardMaterial color="#9aa4b2" metalness={0.5} />
    </mesh>
    {[-0.15, 0.15].map((x, i) => (
      <mesh key={i} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.07, 0.07, 0.08, 16]} />
        <meshStandardMaterial color="#1c1a26" />
      </mesh>
    ))}
  </group>
);

/** rak dumbel di kiri + kalender dinding */
const Decor: React.FC = () => (
  <group>
    <group position={[-2.2, 0, -0.8]}>
      <mesh position={[0, 0.4, 0]}>
        <boxGeometry args={[0.9, 0.08, 0.45]} />
        <meshStandardMaterial color="#3a3550" />
      </mesh>
      {[-0.25, 0.25].map((x, i) => (
        <mesh key={i} position={[x, 0.2, 0]}>
          <boxGeometry args={[0.06, 0.4, 0.4]} />
          <meshStandardMaterial color="#3a3550" />
        </mesh>
      ))}
      {[-0.25, 0, 0.25].map((x, i) => (
        <mesh key={`d${i}`} position={[x, 0.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.35, 14]} />
          <meshStandardMaterial color={["#e5484d", "#3e7bfa", "#ffd84d"][i]} />
        </mesh>
      ))}
    </group>
    <group position={[-1.6, 3.2, -1.72]}>
      <mesh>
        <boxGeometry args={[0.8, 0.9, 0.03]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0, 0.33, 0.02]}>
        <planeGeometry args={[0.8, 0.22]} />
        <meshStandardMaterial color="#e5484d" />
      </mesh>
    </group>
  </group>
);

export const Scene3D: React.FC<{ width: number; height: number }> = ({ width, height }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const dbRef = useRef<THREE.Group>(null);
  const dumb = dumbAt(t);
  const onPosed: Posed = ({ hands }) => {
    const d = dbRef.current;
    if (!d) return;
    d.visible = dumb > 0.05;
    d.scale.setScalar(Math.max(0.001, dumb));
    if (hands.r) d.position.copy(hands.r).add(new THREE.Vector3(0, 0, 0.05));
  };
  return (
    <ThreeCanvas width={width} height={height} camera={{ fov: FOV, position: [0, 2.6, 7.8] }}>
      <Camera t={t} />
      <SetLights t={t} palette={PAL} flashes={[BEATS.stuck, BEATS.swell]} />
      <SetRoom t={t} palette={PAL} seat="stool" flashes={[BEATS.stuck]}>
        <Decor />
      </SetRoom>
      <SiBiru t={t} onPosed={onPosed} />
      <ASK.Askers t={t} />
      <Dumbbell groupRef={dbRef} />
    </ThreeCanvas>
  );
};
