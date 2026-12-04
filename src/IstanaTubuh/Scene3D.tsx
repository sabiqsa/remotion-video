// Scene 3D "Istana Tubuh": aula tahta (pilar merah, karpet emas, undakan + tahta, lampion, jendela bulat dengan
// matahari yang terbenam di babak senja), si biru tabib di kiri, pasien di kanan, kasim di kiri belakang,
// kaisar di tahta. Semua tokoh bergerak per ketukan naskah (bicara, gestur, pingsan, jatuh dari tahta).

import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import React, { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import type { FaceState } from "../brand/cartoonBody";
import { BoneOverride, Character3D, ClipSegment } from "../brand/Character3D";
import { HandleDecal } from "../brand/HandleDecal";
import type { ReachSpec, ReachTarget } from "../brand/reachIK";
import { VO_LEAD } from "../brand/voiceover";
import { EASE } from "../lib/motion";
import { hold, pr, punch } from "../brand/short/anim";
import { FOV } from "../brand/short/camera";
import { ActorId, CAST, PATIENTS } from "./cast";
import { B, clipOf, E, Gest, LINES, stageAt, T } from "./script";
import { applyLens, beatAt, cameraAt, DAIS_H, hitTime, placeAt, rollAt, TABLE, THRONE_Z } from "./stage";

/* --------------------------------- waktu --------------------------------- */

/**
 * Waktu cerita untuk scene 3D: saat "rewind" adegan diputar mundur cepat dari akhir l32 ke awal l31, lalu l31b
 * memutar ulang l31 persis sama (penonton ikut merasakan deja vu).
 */
/** slow-mo dramatis: pusat = momen benturan (di pusat waktu cerita = waktu nyata, jadi SFX tetap pas) */
export const SLOWMO = [T("gas2") + 0.15, T("steam") + 0.5, T("l25"), T("l45") + 0.7];
const SLOW_D = 1.2;
const SLOW_K = 0.8;
/** 0..1 seberapa "lambat" saat ini (untuk vinyet overlay) */
export const slowAt = (t: number) =>
  SLOWMO.reduce((m, c) => {
    const x = (t - (c - SLOW_D / 2)) / SLOW_D;
    return x <= 0 || x >= 1 ? m : Math.max(m, (1 - Math.cos(2 * Math.PI * x)) / 2);
  }, 0);

export const sceneTime = (t: number) => {
  for (const c of SLOWMO) {
    const a = c - SLOW_D / 2;
    const x = (t - a) / SLOW_D;
    // laju = 1 + k·cos(2πx): cepat di tepi, 20% di pusat, waktu cerita kembali sama di ujung jendela
    if (x > 0 && x < 1) return a + SLOW_D * (x + (SLOW_K * Math.sin(2 * Math.PI * x)) / (2 * Math.PI));
  }
  const a = T("rewind");
  const b = E("rewind");
  if (t >= a && t < b) {
    const k = pr(t, a, b - a, EASE.inOut);
    return E("l32") - k * (E("l32") - T("l31"));
  }
  if (t >= T("l31b") - 0.12 && t < E("l31b")) return T("l31") + (t - T("l31b"));
  return t;
};

/* ------------------------------ bicara & gestur ------------------------------ */

const mine = (id: ActorId) => LINES.filter((l) => l.who === id);

/** mulut: buka-tutup per kata */
const talkAt = (id: ActorId, t: number) =>
  mine(id).reduce((m, l) => {
    const c = clipOf(l);
    if (!c || t < l.start || t > l.end) return m;
    const t0 = l.start + VO_LEAD;
    return c.words.reduce((mm, w) => (t < t0 + w.start || t > t0 + w.end ? mm : Math.max(mm, Math.sin(((t - t0 - w.start) / Math.max(0.05, w.end - w.start)) * Math.PI))), m);
  }, 0);

/** kalimat aktif tokoh ini + bobot giliran */
const turnOf = (id: ActorId, t: number) =>
  mine(id).reduce<{ l: (typeof LINES)[number] | null; k: number }>(
    (m, l) => {
      const k = hold(t, l.start - 0.08, l.end + 0.05, 0.12, 0.25);
      return k > m.k ? { l, k } : m;
    },
    { l: null, k: 0 },
  );

const chest = (rot: number, side: number): ReachTarget["to"] => {
  const fx = Math.sin(rot);
  const fz = Math.cos(rot);
  return { bone: "spine_03", offset: [fx * 0.24 + fz * side * 0.07, 0.02, fz * 0.24 - fx * side * 0.07] };
};

const gesture = (g: Gest, k: number, rot: number): { bones: BoneOverride; reach?: ReachSpec } => {
  switch (g) {
    case "cheeks":
      return { bones: { spine_01: [-k * 0.12, 0, 0] }, reach: { r: { to: "cheekR", w: k * 0.95, out: 0.12 }, l: { to: "cheekL", w: k * 0.95, out: 0.12 } } };
    case "chin":
      return { bones: { Head: [0, k * 0.12, -k * 0.12] }, reach: { r: { to: "cheekR", w: k * 0.95, out: 0.12, nudge: [0.06, -0.06, 0.06] } } };
    case "plead":
      return { bones: { spine_01: [k * 0.08, 0, 0], Head: [-k * 0.08, 0, 0] }, reach: { r: { to: chest(rot, -1), w: k * 0.9 }, l: { to: chest(rot, 1), w: k * 0.9 } } };
    case "point":
      return { bones: { upperarm_r: [k * 1.3, 0, -k * 0.2], lowerarm_r: [k * 0.1, 0, 0] } };
    case "armsUp":
      return { bones: { upperarm_l: [0, 0, k * 2.3], lowerarm_l: [-k * 0.3, 0, 0], upperarm_r: [0, 0, -k * 2.3], lowerarm_r: [-k * 0.3, 0, 0], spine_01: [-k * 0.08, 0, 0] } };
    case "bow":
      return { bones: { spine_01: [k * 0.45, 0, 0], Head: [k * 0.15, 0, 0] }, reach: { r: { to: chest(rot, -1), w: k * 0.8 }, l: { to: chest(rot, 1), w: k * 0.8 } } };
    case "cough":
      return { bones: { spine_01: [k * 0.28, 0, 0], Head: [k * 0.1, 0, 0] }, reach: { r: { to: "mouth", w: k * 0.95, out: 0.14 } } };
    case "fist":
      return { bones: { upperarm_r: [0, 0, -k * 1.75], lowerarm_r: [-k * 1.05, 0, 0] } };
    default:
      return { bones: {} };
  }
};

const addBones = (a: BoneOverride, b: BoneOverride): BoneOverride => {
  const out: BoneOverride = { ...a };
  for (const [k, v] of Object.entries(b)) {
    const p = out[k] ?? [0, 0, 0];
    out[k] = [p[0] + v![0], p[1] + v![1], p[2] + v![2]];
  }
  return out;
};

/* ------------------------------- klip animasi ------------------------------- */

const walkWindows = (id: ActorId): [number, number, string][] => {
  switch (id) {
    case "sandal":
      return [[T("walk") - 0.1, T("walk") + 0.95, "Walk_Loop"]];
    case "baja":
      return [[T("l27") + 0.2, T("l27") + 1.2, "Walk_Loop"]];
    case "kebelet":
      return [[T("l35") - 0.3, E("l35") + 0.4, "Sprint_Loop"]];
    case "kasim":
      return [[T("l47") - 0.2, T("l47") + 0.55, "Sprint_Loop"]];
    default:
      return [];
  }
};

const clipsOf = (id: ActorId): ClipSegment[] => {
  if (id === "kaisar") return [{ clip: "Sitting_Idle_Loop", at: 0 }];
  const ev: ClipSegment[] = [{ clip: "Idle_Loop", at: 0 }];
  for (const l of mine(id)) {
    ev.push({ clip: "Idle_Talking_Loop", at: l.start - 0.05, fade: 0.15 });
    ev.push({ clip: "Idle_Loop", at: l.end, fade: 0.3 });
  }
  const segs = ev.sort((p, q) => p.at - q.at);
  // jendela jalan/lari menimpa: potong segmen di dalamnya lalu sisipkan
  for (const [a, b, clip] of walkWindows(id)) {
    const before = segs.filter((s) => s.at <= a);
    const resume = before[before.length - 1];
    const inside = segs.filter((s) => s.at > a && s.at < b);
    const last = inside[inside.length - 1] ?? resume;
    const rest = segs.filter((s) => s.at >= b);
    segs.splice(0, segs.length, ...before, { clip, at: a, fade: 0.15 }, { ...last, at: b, fade: 0.25 }, ...rest);
  }
  return segs;
};
const CLIPS = Object.fromEntries((Object.keys(CAST) as ActorId[]).map((id) => [id, clipsOf(id)])) as Record<ActorId, ClipSegment[]>;

/* --------------------------------- tokoh --------------------------------- */

const BLINK = [3.1, 7.4, 12.2, 18.9, 26.3, 33.8, 41.2, 49.7, 57.3, 66.1, 74.8, 83.5, 92.2, 101.6, 110.3, 119.1];

const TEAR = "#8fd3ff";
/** si biru menangis: dengar hukuman "lari pagi" & pasrah di akhir */
const cryAt = (t: number) => Math.max(hold(t, T("l07") + 0.15, E("l07") + 0.35, 0.3, 0.3), hold(t, T("l48") + 0.1, E("l48") + 0.4, 0.3, 0.3));

/** air mata kartun menyembur ke samping, ditempel di mata lewat onPosed (simetris, ikut arah kepala) */
const TearSide: React.FC<{ t: number; side: number; groupRef: React.RefObject<THREE.Group | null> }> = ({ t, side, groupRef }) => {
  const k = cryAt(t);
  const start = t < T("l48") ? T("l07") + 0.15 : T("l48") + 0.1;
  const drops: React.ReactNode[] = [];
  if (k > 0.01) {
    for (let e = start; e < t; e += 0.07) {
      const age = t - e;
      if (age > 0.5) continue;
      drops.push(
        <mesh key={e.toFixed(2)} position={[side * 0.6 * age, 0.03 + 0.5 * age - 3.4 * age * age, 0.08 + 0.2 * age]} scale={[1, 1.3, 1]}>
          <sphereGeometry args={[0.035, 12, 10]} />
          <meshStandardMaterial color={TEAR} emissive={TEAR} emissiveIntensity={0.35} transparent opacity={k * (1 - age / 0.5)} />
        </mesh>,
      );
    }
  }
  const len = 0.32 * k;
  return (
    <group ref={groupRef}>
      {k > 0.01 && (
        <mesh position={[side * 0.01, -len / 2 - 0.04, 0.09]}>
          <capsuleGeometry args={[0.028, Math.max(0.001, len), 4, 10]} />
          <meshStandardMaterial color={TEAR} emissive={TEAR} emissiveIntensity={0.35} transparent opacity={0.9 * k} />
        </mesh>
      )}
      {drops}
    </group>
  );
};

/** detik kaisar mendarat di lantai (BRUK) */
export const LAND = () => T("l45") + 0.7;

const Actor: React.FC<{ id: ActorId; t: number }> = ({ id, t }) => {
  const tearL = useRef<THREE.Group>(null);
  const tearR = useRef<THREE.Group>(null);
  const place = placeAt(id, t);
  if (!place.on) return null;
  const look = CAST[id];
  const { l, k } = turnOf(id, t);
  const talk = talkAt(id, t);
  const hit = l ? punch(t, hitTime(l.id), 0.35) : 0;
  const st = stageAt(t);
  const blink = BLINK.some((b) => Math.abs(t - b - PATIENTS.indexOf(id) * 0.13) < 0.05) ? 0.1 : 1;

  const mood: FaceState = l?.mood ?? {};
  const face: FaceState = { eyeOpen: blink, blush: 0.35, ...Object.fromEntries(Object.entries(mood).map(([kk, v]) => [kk, (v as number) * k])) };
  face.open = Math.max(face.open ?? 0, k * (0.05 + talk * 0.75));
  const g0 = l?.gest ? gesture(l.gest, k, place.rot) : { bones: {} as BoneOverride, reach: undefined as ReachSpec | undefined };
  const reach = g0.reach;
  let bones = g0.bones;
  bones = addBones(bones, { Head: [-hit * 0.08, 0, hit * 0.05] });
  let pos = place.pos;
  let colors = look.colors;
  let wardrobe = look.wardrobe;

  // kerumunan cold open: tangan bergantian terangkat heboh; barisan senja: bersorak saat "sembuh"
  if (id !== "biru" && id !== "kaisar" && id !== "kasim") {
    const i = PATIENTS.indexOf(id);
    const cheer = st === "crowd" ? hold(t, T("l01") + 0.1 + i * 0.07, E("l01"), 0.15, 0.3) : st === "senja" ? hold(t, T("l41") + 1.0 + i * 0.05, E("l42"), 0.2, 0.3) : 0;
    if (cheer > 0) {
      const side = i % 2 ? 1 : -1;
      bones = addBones(bones, side > 0 ? { upperarm_l: [0, 0, cheer * 2.3] } : { upperarm_r: [0, 0, -cheer * 2.3] });
      face.smile = Math.max(face.smile ?? 0, cheer * (st === "senja" ? 0.9 : 0.2));
      face.surprise = Math.max(face.surprise ?? 0, cheer * 0.6);
      face.open = Math.max(face.open ?? 0, cheer * 0.45);
    }
  }

  if (id !== "kaisar") {
    const jump = punch(t, LAND() + 0.05 + (PATIENTS.indexOf(id) + 1) * 0.03, 0.42) + (id === "kasim" ? punch(t, T("l25") + 0.05, 0.42) : 0);
    if (jump > 0) {
      pos = [pos[0], pos[1] + jump * 0.35, pos[2]];
      face.surprise = Math.max(face.surprise ?? 0, jump);
      face.open = Math.max(face.open ?? 0, jump * 0.6);
    }
  }

  if (id === "biru") {
    const cry = cryAt(t);
    face.sad = Math.max(face.sad ?? 0, cry);
    face.open = Math.max(face.open ?? 0, cry * 0.35);
    // reaksi gas napas naga: tersentak, pucat; gas kedua: pingsan ke belakang
    const recoil = punch(t, T("gas") + 0.1, 0.5);
    const gasFace = hold(t, T("gas"), E("l10"), 0.1, 0.3);
    const faint = hold(t, T("gas2") + 0.3, T("l17") - 0.15, 0.35, 0.25);
    bones = addBones(bones, {
      spine_01: [-recoil * 0.25 - faint * 0.3, 0, 0],
      spine_02: [-faint * 0.2, 0, faint * 0.1],
      Head: [-faint * 0.35, 0, faint * 0.2],
      upperarm_l: [0, 0, faint * 0.7],
      upperarm_r: [0, 0, -faint * 0.7],
    });
    face.pale = Math.max(face.pale ?? 0, gasFace * 0.7, faint);
    face.shock = Math.max(face.shock ?? 0, gasFace * 0.8);
    face.pain = Math.max(face.pain ?? 0, gasFace * 0.6);
    face.eyeOpen = Math.min(face.eyeOpen ?? 1, 1 - faint * 0.95);
    // masker dipakai dari resep sampai bangun lagi
    if (t >= T("l15") - 0.05 && t < T("l17") - 0.1) wardrobe = { ...wardrobe, accessories: [...(wardrobe.accessories ?? []), "mask"] };
    // dengar "lari pagi": lemas; deja vu: bingung
    face.sweat = Math.max(face.sweat ?? 0, hold(t, T("l06"), E("l07"), 0.2, 0.3), hold(t, T("l47"), E("l48"), 0.2, 0.3));
  }

  if (id === "naga") {
    const gas = Math.max(hold(t, T("gas"), E("gas"), 0.1, 0.25), hold(t, T("gas2"), E("gas2"), 0.1, 0.25));
    face.open = Math.max(face.open ?? 0, gas * 0.9);
    face.smile = Math.max(face.smile ?? 0, gas * 0.6);
    bones = addBones(bones, { spine_01: [-gas * 0.12, 0, 0] });
  }

  if (id === "tomat") {
    // dipuji → merah padam → berasap → pingsan ke belakang sampai panggung selesai
    const red = pr(t, T("l19") + 0.2, 0.5);
    face.blush = Math.max(face.blush ?? 0, red);
    if (red > 0.3) colors = { ...colors, skin: "#ff8a78" };
    const faint = hold(t, T("steam") + 0.5, E("l23") + 2, 0.35, 0.3);
    bones = addBones(bones, { spine_01: [-faint * 0.3, 0, 0], spine_02: [-faint * 0.2, 0, -faint * 0.1], Head: [-faint * 0.35, 0, -faint * 0.2], upperarm_l: [0, 0, faint * 0.7], upperarm_r: [0, 0, -faint * 0.7] });
    face.eyeOpen = Math.min(face.eyeOpen ?? 1, 1 - faint * 0.95);
  }

  if (id === "sandal" || id === "baja") {
    // kelingking kepentok: lompat satu kaki 3×
    const at = id === "sandal" ? T("l25") : T("l28");
    const hop = [0, 0.3, 0.6].reduce((m, d) => m + punch(t, at + d, 0.28), 0);
    pos = [pos[0], pos[1] + hop * 0.22, pos[2]];
    bones = addBones(bones, { thigh_r: [-hop * 0.5, 0, 0], calf_r: [hop * 0.9, 0, 0] });
    if (t >= at && t < at + 2.2) face.pain = Math.max(face.pain ?? 0, 1 - pr(t, at + 1.4, 0.6));
  }

  if (id === "kaisar") {
    // tertidur di tahta → tersentak (hypnic jerk) → melorot jatuh ke lantai, linglung
    const doze = pr(t, T("doze") + 0.1, 1.0, EASE.inOut) * (1 - pr(t, T("l45"), 0.1));
    const jerk = punch(t, T("l45"), 0.35);
    const after = pr(t, T("l45") + 0.15, 0.2);
    bones = addBones(bones, {
      Head: [doze * 0.5, 0, doze * 0.15],
      spine_01: [doze * 0.15 - jerk * 0.5, 0, 0],
      upperarm_l: [0, 0, jerk * 1.8 + after * 0.6],
      upperarm_r: [0, 0, -jerk * 1.8 - after * 0.6],
    });
    face.eyeOpen = Math.min(face.eyeOpen ?? 1, 1 - doze * 0.92);
    face.sleepy = Math.max(face.sleepy ?? 0, doze);
    if (after > 0) {
      face.shock = Math.max(face.shock ?? 0, after * 0.9);
      face.surprise = Math.max(face.surprise ?? 0, after);
      face.eyeOpen = 1;
    }
  }

  const onPosed: React.ComponentProps<typeof Character3D>["onPosed"] =
    id === "biru"
      ? ({ eyes, headForward }) => {
          [tearL.current, tearR.current].forEach((g, i) => {
            if (!g) return;
            g.position.copy(eyes[i]);
            g.lookAt(eyes[i].clone().add(headForward));
          });
        }
      : undefined;
  return (
    <>
    {id === "biru" && (
      <>
        <TearSide t={t} side={-1} groupRef={tearL} />
        <TearSide t={t} side={1} groupRef={tearR} />
      </>
    )}
    <Character3D
      look="cartoon"
      onPosed={onPosed}
      face={face}
      wardrobe={wardrobe}
      colors={colors}
      t={t + (PATIENTS.indexOf(id) + 1) * 0.37}
      clips={CLIPS[id]}
      bones={bones}
      reach={reach}
      position={pos}
      rotationY={place.rot}
      scale={1.75}
    />
    </>
  );
};

/* ---------------------------------- set ---------------------------------- */

const RED = "#9e1b24";
const GOLD = "#e0a526";
const WOOD = "#5a2e1d";

const Pillar: React.FC<{ x: number; z: number }> = ({ x, z }) => (
  <group position={[x, 0, z]}>
    <mesh position={[0, 3.5, 0]}>
      <cylinderGeometry args={[0.32, 0.36, 7, 24]} />
      <meshStandardMaterial color={RED} roughness={0.55} />
    </mesh>
    {[0.25, 6.3].map((y) => (
      <mesh key={y} position={[0, y, 0]}>
        <cylinderGeometry args={[0.44, 0.44, 0.22, 24]} />
        <meshStandardMaterial color={GOLD} metalness={0.5} roughness={0.35} />
      </mesh>
    ))}
  </group>
);

const Lantern: React.FC<{ p: [number, number, number]; glow: number }> = ({ p, glow }) => (
  <group position={p}>
    <mesh position={[0, 1.2, 0]}>
      <cylinderGeometry args={[0.012, 0.012, 2.2, 6]} />
      <meshStandardMaterial color="#222" />
    </mesh>
    <mesh scale={[1, 1.25, 1]}>
      <sphereGeometry args={[0.32, 24, 16]} />
      <meshStandardMaterial color="#e5262f" emissive="#ff5a2a" emissiveIntensity={glow} roughness={0.6} />
    </mesh>
    {[-0.36, 0.36].map((y) => (
      <mesh key={y} position={[0, y, 0]}>
        <cylinderGeometry args={[0.14, 0.14, 0.08, 16]} />
        <meshStandardMaterial color={GOLD} metalness={0.5} roughness={0.4} />
      </mesh>
    ))}
  </group>
);

const Hall: React.FC<{ t: number; dusk: number }> = ({ t, dusk }) => {
  // matahari turun di jendela bulat selama babak senja
  const sunY = 5.3 - pr(t, T("sunset"), 2.2, EASE.inOut) * 1.3;
  const sky = new THREE.Color("#bfe3ff").lerp(new THREE.Color("#ff8a3d"), dusk);
  return (
    <group>
      {/* lantai kayu + karpet merah berbingkai emas */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -1]}>
        <planeGeometry args={[18, 16]} />
        <meshStandardMaterial color="#4a2418" roughness={0.75} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, -0.6]}>
        <planeGeometry args={[2.9, 11]} />
        <meshStandardMaterial color={GOLD} roughness={0.6} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -0.6]}>
        <planeGeometry args={[2.55, 11]} />
        <meshStandardMaterial color="#b0121f" roughness={0.9} />
      </mesh>
      {/* dinding belakang + jendela bulat */}
      <mesh position={[0, 4, -6.2]}>
        <planeGeometry args={[18, 9]} />
        <meshStandardMaterial color="#5c1418" roughness={0.9} />
      </mesh>
      <mesh position={[0, 5.1, -6.15]}>
        <circleGeometry args={[1.55, 48]} />
        <meshStandardMaterial color={sky} emissive={sky} emissiveIntensity={0.55} />
      </mesh>
      <mesh position={[0.35, sunY, -6.13]}>
        <circleGeometry args={[0.42, 32]} />
        <meshStandardMaterial color="#fff2b0" emissive={dusk > 0 ? "#ff6a1a" : "#fff7cf"} emissiveIntensity={1.2} />
      </mesh>
      {/* bingkai jendela menutupi matahari yang turun keluar lingkaran */}
      <mesh position={[0, 5.1, -6.1]}>
        <ringGeometry args={[1.55, 3.2, 48]} />
        <meshStandardMaterial color="#5c1418" roughness={0.9} />
      </mesh>
      <mesh position={[0, 5.1, -6.08]}>
        <torusGeometry args={[1.6, 0.1, 12, 48]} />
        <meshStandardMaterial color={GOLD} metalness={0.5} roughness={0.35} />
      </mesh>
      {/* panji gantung di kiri-kanan jendela + stiker handle */}
      {[-2.6, 2.6].map((x) => (
        <group key={x} position={[x, 4.6, -6.1]}>
          <mesh>
            <planeGeometry args={[1.1, 2.8]} />
            <meshStandardMaterial color="#c8102e" side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 0.6, 0.01]}>
            <circleGeometry args={[0.34, 32]} />
            <meshStandardMaterial color={GOLD} />
          </mesh>
          {x > 0 && <HandleDecal position={[0, -0.75, 0.02]} width={0.9} />}
        </group>
      ))}
      {/* undakan + tahta */}
      <mesh position={[0, DAIS_H / 2, THRONE_Z + 0.1]}>
        <boxGeometry args={[3.6, DAIS_H, 2.4]} />
        <meshStandardMaterial color={WOOD} roughness={0.6} />
      </mesh>
      <mesh position={[0, DAIS_H / 4, THRONE_Z + 1.45]}>
        <boxGeometry args={[3.0, DAIS_H / 2, 0.5]} />
        <meshStandardMaterial color={WOOD} roughness={0.6} />
      </mesh>
      <group position={[0, DAIS_H, THRONE_Z]}>
        <mesh position={[0, 0.4, -0.12]}>
          <boxGeometry args={[1.25, 0.8, 0.95]} />
          <meshStandardMaterial color={GOLD} metalness={0.45} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.81, -0.12]}>
          <boxGeometry args={[1.05, 0.06, 0.85]} />
          <meshStandardMaterial color="#b0121f" roughness={0.9} />
        </mesh>
        <mesh position={[0, 1.7, -0.62]}>
          <boxGeometry args={[1.7, 2.6, 0.18]} />
          <meshStandardMaterial color={GOLD} metalness={0.45} roughness={0.35} />
        </mesh>
        <mesh position={[0, 1.75, -0.52]}>
          <circleGeometry args={[0.5, 32]} />
          <meshStandardMaterial color="#c8102e" />
        </mesh>
        {[-0.72, 0.72].map((x) => (
          <mesh key={x} position={[x, 1.1, -0.1]}>
            <boxGeometry args={[0.16, 0.16, 0.9]} />
            <meshStandardMaterial color={GOLD} metalness={0.45} roughness={0.35} />
          </mesh>
        ))}
      </group>
      {[-3.4, 3.4].flatMap((x) => [-0.8, -3.2, -5.6].map((z) => <Pillar key={`${x}${z}`} x={x} z={z} />))}
      {/* meja obat tabib */}
      <group position={TABLE}>
        <mesh position={[0, 0.58, 0]}>
          <boxGeometry args={[1.2, 0.08, 0.6]} />
          <meshStandardMaterial color={WOOD} roughness={0.6} />
        </mesh>
        {[-0.52, 0.52].flatMap((x) =>
          [-0.24, 0.24].map((z) => (
            <mesh key={`${x}${z}`} position={[x, 0.28, z]}>
              <boxGeometry args={[0.07, 0.56, 0.07]} />
              <meshStandardMaterial color={WOOD} />
            </mesh>
          )),
        )}
        {[
          [-0.35, "#7ee081"],
          [-0.1, "#ffd84d"],
          [0.2, "#ff7eb6"],
        ].map(([x, c]) => (
          <mesh key={x as number} position={[x as number, 0.75, 0]}>
            <cylinderGeometry args={[0.07, 0.09, 0.26, 16]} />
            <meshStandardMaterial color={c as string} roughness={0.3} />
          </mesh>
        ))}
      </group>
      <Lantern p={[-2.1, 5.6, -1.2]} glow={0.6 + dusk} />
      <Lantern p={[2.1, 5.6, -1.2]} glow={0.6 + dusk} />
      <Lantern p={[-1.6, 5.9, -4.4]} glow={0.6 + dusk} />
      <Lantern p={[1.6, 5.9, -4.4]} glow={0.6 + dusk} />
    </group>
  );
};

/* -------------------------------- kamera -------------------------------- */

const Camera: React.FC<{ t: number }> = ({ t }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const p = cameraAt(t);
  const roll = rollAt(t);
  useLayoutEffect(() => {
    applyLens(camera, p.fov);
    camera.position.set(p.x, p.y, p.z);
    camera.lookAt(p.lx, p.ly, p.lz);
    camera.rotateZ(roll);
  }, [camera, p.x, p.y, p.z, p.lx, p.ly, p.lz, p.fov, roll]);
  return null;
};

/** petir di titah "lari pagi": kilat ganda */
export const lightningAt = (t: number) => {
  const h = hitTime("l06");
  return punch(t, h, 0.14) + punch(t, h + 0.2, 0.22) * 0.8;
};

/** debu mengepul sekali saat kaisar mendarat */
const Dust: React.FC<{ t: number }> = ({ t }) => {
  const age = t - LAND();
  if (age < 0 || age > 1.2) return null;
  const k = pr(age, 0, 1.2, EASE.out);
  return (
    <group position={[0, 0.15, THRONE_Z + 1.55]}>
      {Array.from({ length: 10 }).map((_, i) => {
        const a = (i / 10) * Math.PI * 2;
        const r = 0.3 + k * 1.1;
        return (
          <mesh key={i} position={[Math.cos(a) * r, 0.1 + k * 0.35 + (i % 3) * 0.06, Math.sin(a) * r * 0.6]} scale={0.18 + k * 0.32}>
            <sphereGeometry args={[1, 10, 8]} />
            <meshStandardMaterial color="#d8c4a0" transparent opacity={0.75 * (1 - k)} roughness={1} />
          </mesh>
        );
      })}
    </group>
  );
};

export const duskAt = (t: number) => pr(t, T("sunset"), 1.8, EASE.inOut);

export const Scene3D: React.FC<{ width: number; height: number; t: number }> = ({ width, height, t: real }) => {
  const t = sceneTime(real);
  const dusk = duskAt(t);
  const warm = new THREE.Color("#fff1dc").lerp(new THREE.Color("#ff9a4d"), dusk);
  // kilat di benturan & sentakan
  const flash = punch(t, T("l25"), 0.3) + punch(t, T("l28"), 0.3) + punch(t, T("l45"), 0.4);
  const bolt = lightningAt(t);
  const shot = beatAt(t).shot;
  return (
    <ThreeCanvas width={width} height={height} camera={{ fov: FOV, position: [0, 3, 9] }}>
      <Camera t={t} />
      <ambientLight intensity={0.55 - dusk * 0.12} color={warm} />
      <directionalLight position={[-3, 6, 5]} intensity={0.9 - dusk * 0.25} color={warm} />
      <directionalLight position={[3, 4, 3]} intensity={0.35 + dusk * 0.4} color={dusk > 0 ? "#ff7a2a" : "#ffd9a8"} />
      <pointLight position={[0, 4.2, 2.6]} intensity={1.6 + flash * 2.5} distance={10} color="#ffd39a" />
      <pointLight position={[0, 4.5, THRONE_Z + 1]} intensity={1.4 + dusk * 1.2} distance={7} color="#ffb35a" />
      {/* petir: cahaya biru-putih dari jendela */}
      <directionalLight position={[0, 6, -6]} intensity={bolt * 4} color="#cfe3ff" />
      <ambientLight intensity={bolt * 0.8} color="#cfe3ff" />
      {/* rim merah di belakang tahta: aura ancaman kaisar */}
      <pointLight position={[0, DAIS_H + 3.2, THRONE_Z - 0.9]} intensity={shot === "kaisarLow" ? 6 : 1.2} distance={4.5} color="#ff2a2a" />
      <Hall t={t} dusk={dusk} />
      <Dust t={t} />
      {(Object.keys(CAST) as ActorId[]).map((id) => (
        <Actor key={id} id={id} t={t} />
      ))}
    </ThreeCanvas>
  );
};

/** bantu: beat id aktif dipakai overlay */
export { B };
