// Scene 3D "kenapa gugup bikin mules?" — cold open gaya makjang lebay. Restoran mewah malam: dinding marun, jendela
// kota berbokeh + hujan (petir di "tinggalkan"), lampu gantung, meja bundar bertaplak putih + lilin, cahaya rim merah.
// Dua bocil (skala 1.2) duduk berhadapan: si biru (belah samping, jas navy + dasi kupu-kupu) di kiri, NYONYA BESAR
// (keriting, jas krem, kalung mutiara) di kanan.
// Cold open: kamera mundur dari nyala lilin → nyonya MENGGEBRAK meja, uang beterbangan → amplop didorong ("ambil
// ini... dan tinggalkan anakku", petir + zoom dung ×3) → biru menangis air terjun sambil sesenggukan ("aku tidak
// butuh uangmu...") → nyonya MENYIRAM air segelas (slow-mo) → KRUUUK: lilin padam, lampu berkedip, gelas bergetar,
// vertigo ke biru, tiga potongan cepat ke wajah kaget nyonya → "tapi aku butuh toilet." → kabur slow-mo (debu, kursi
// terguling), pintu dibanting → kalung mutiara nyonya putus berhamburan → gambar membeku (sepia di Overlay).
// p1–komen: meja & nyonya hilang (cut), biru duduk menghadap kamera di restoran yang sama; kamera sedikit miring.
// Semua waktu 3D lewat `warp()` (slow-mo + freeze) supaya gerak, kamera, dan proyeksi overlay tetap sinkron.

import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import React, { useLayoutEffect, useRef } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import type { FaceState } from "../brand/cartoonBody";
import { BoneOverride, Character3D } from "../brand/Character3D";
import { HandleDecal } from "../brand/HandleDecal";
import type { ReachSpec } from "../brand/reachIK";
import { hold, pr, punch, wobble } from "../brand/short/anim";
import { FOV, makeCameraRig, Pose, STANDARD_POSES, V3 } from "../brand/short/camera";
import { VO_LEAD, VoClip } from "../brand/voiceover";
import type { Wardrobe } from "../brand/wardrobe";
import { EASE } from "../lib/motion";
import { BEATS, PUNCHES, SHAKES, SLOWMO } from "./beats";
import { DIALOG, DRAMA, END, S, SCENES } from "./script";
import { VO } from "./vo.generated";

/** skala bocil (dewasa standar 1.75) */
const KID = 1.2;
const K = KID / 1.75;
const HALF_PI = Math.PI / 2;

/* ------------------------------ waktu: slow-mo + freeze ------------------------------ */

const SLOW_K = 0.8;
/** detik video → detik scene 3D. Slow-mo ber-ramp (cepat → ±5× lambat → menyusul), lalu beku di FREEZE. */
export const warp = (t: number) => {
  if (t >= DRAMA.FREEZE && t < S("p1")) return DRAMA.FREEZE;
  for (const { center, dur } of SLOWMO) {
    const a = center - dur / 2;
    const x = (t - a) / dur;
    if (x > 0 && x < 1) return a + dur * (x + (SLOW_K * Math.sin(2 * Math.PI * x)) / (2 * Math.PI));
  }
  return t;
};
/** 0..1 seberapa dalam slow-mo sedang berlangsung (untuk efek overlay) */
export const slowAt = (t: number) =>
  SLOWMO.reduce((m, { center, dur }) => {
    const x = (t - (center - dur / 2)) / dur;
    return x > 0 && x < 1 ? Math.max(m, Math.sin(Math.PI * x)) : m;
  }, 0);

/* ------------------------------ tata letak ------------------------------ */

const TABLE: V3 = [0, 0, 0.6];
const TABLE_TOP = 0.85;
const TABLE_R = 0.4;
const BIRU_SEAT: V3 = [-0.68, 0, 0.6];
const NYONYA_SEAT: V3 = [0.68, 0, 0.6];
/** wajah duduk (lokal, skala bocil) */
const FACE_LOCAL = { side: 0.12 * K, up: 2.32 * K, fwd: 0.42 * K };
const BIRU_FACE_HOOK: V3 = [BIRU_SEAT[0] + FACE_LOCAL.fwd, FACE_LOCAL.up, BIRU_SEAT[2] - FACE_LOCAL.side];
const NYONYA_FACE: V3 = [NYONYA_SEAT[0] - FACE_LOCAL.fwd, FACE_LOCAL.up, NYONYA_SEAT[2] + FACE_LOCAL.side];
const BIRU_FACE: V3 = [FACE_LOCAL.side, FACE_LOCAL.up, FACE_LOCAL.fwd];
/** gelas nyonya (sisi dekat kamera) & titik lempar air */
const GLASS: V3 = [0.24, TABLE_TOP + 0.08, TABLE[2] + 0.2];
const THROW: V3 = [0.14, 1.42, 0.64];
const ENVELOPE_START = 0.22;
const NECK: V3 = [NYONYA_SEAT[0] - 0.08, 1.22, NYONYA_SEAT[2]];
const CANDLE: V3 = [0, TABLE_TOP + 0.21, TABLE[2] - 0.12];

const inHook = (t: number) => t < S("p1");

/* ------------------------------ kamera ------------------------------ */

const shot = (pos: V3, look: V3, fov = FOV): Pose => ({ x: pos[0], y: pos[1], z: pos[2], lx: look[0], ly: look[1], lz: look[2], fov });
const lerpPose = (a: Pose, b: Pose, k: number): Pose => ({
  x: a.x + (b.x - a.x) * k,
  y: a.y + (b.y - a.y) * k,
  z: a.z + (b.z - a.z) * k,
  lx: a.lx + (b.lx - a.lx) * k,
  ly: a.ly + (b.ly - a.ly) * k,
  lz: a.lz + (b.lz - a.lz) * k,
  fov: a.fov + (b.fov - a.fov) * k,
});
/** dorong kamera mendekati titik bidiknya sebesar fraksi k */
const pushed = (p: Pose, k: number): Pose => ({ ...p, x: p.x + (p.lx - p.x) * k, y: p.y + (p.ly - p.y) * k, z: p.z + (p.lz - p.z) * k });
const scalePose = (p: Pose): Pose => ({ ...p, x: p.x * K, y: p.y * K, z: p.z * K, lx: p.lx * K, ly: p.ly * K, lz: p.lz * K });
/** kamera di jarak d dari titik f, searah (f → toward) */
const orbit = (f: V3, toward: V3, d: number, fov = FOV): Pose => {
  const v = new THREE.Vector3(...toward).sub(new THREE.Vector3(...f)).normalize().multiplyScalar(d);
  return shot([f[0] + v.x, f[1] + v.y, f[2] + v.z], f, fov);
};

/** dua tokoh terlihat utuh dari depan (lebar) */
const WIDE = shot([0, 1.6, 5.2], [0, 1.15, 0.6]);
const INTRO_FROM = shot([0.06, CANDLE[1] + 0.02, CANDLE[2] + 0.55], [0, CANDLE[1] - 0.02, CANDLE[2] - 1]);
const OVER_NYONYA = shot([-1.45, 1.72, 1.45], [0.36, 1.42, 0.66]);
const OVER_BIRU = shot([1.45, 1.72, 1.45], [-0.36, 1.42, 0.54]);
const BIRU_TIGHT = shot([1.05, 1.64, 1.15], [-0.4, 1.5, 0.52]);
/** uang beterbangan: setengah badan dari depan, meja di tengah */
const MONEY = shot([0.08, 1.45, 2.5], [0.12, 1.25, 0.6]);
/** siraman: 3/4 depan wajah biru, air datang dari kanan layar */
const SPLASH_SHOT = shot([0.4, 1.62, 1.95], [-0.42, 1.42, 0.55]);

type Shot = { a: number; b: number; pose: (u: number) => Pose; roll?: number };
const VERTIGO_D0 = 1.35;
const vertigo = (u: number) => {
  const d = VERTIGO_D0 * (1 + 1.1 * EASE.inOut(u));
  const fov = (2 * Math.atan((Math.tan((FOV * Math.PI) / 360) * VERTIGO_D0) / d) * 180) / Math.PI;
  return orbit(BIRU_FACE_HOOK, [1.0, 1.62, 1.35], d, fov);
};
const TRIPLE_D = [1.5, 1.0, 0.62];
const TRIPLE_TOWARD: V3[] = [
  [-1.45, 1.6, 1.6],
  [-1.5, 1.9, 1.1],
  [-1.3, 1.7, 1.45],
];
const TRIPLE_ROLL = [0.07, -0.09, 0.13];

const HOOK_SHOTS: Shot[] = [
  { a: DRAMA.INTRO, b: BEATS.slam + 0.25, pose: (u) => pushed(WIDE, 0.06 * u) },
  { a: BEATS.slam + 0.25, b: DRAMA.D1 + 0.55, pose: (u) => pushed(MONEY, 0.12 * u), roll: -0.04 },
  { a: DRAMA.D1 + 0.55, b: DRAMA.D1_END + 0.3, pose: (u) => pushed(OVER_NYONYA, 0.32 * EASE.inOut(u)), roll: -0.09 },
  { a: DRAMA.D1_END + 0.3, b: BEATS.splash - 0.4, pose: (u) => pushed(OVER_BIRU, 0.3 * EASE.inOut(u)), roll: 0.09 },
  { a: BEATS.splash - 0.4, b: BEATS.splash + 0.75, pose: (u) => pushed(SPLASH_SHOT, 0.1 * u), roll: 0.05 },
  { a: BEATS.splash + 0.75, b: BEATS.growl, pose: (u) => pushed(OVER_BIRU, 0.2 + 0.1 * u), roll: 0.06 },
  { a: BEATS.growl, b: BEATS.triple[0], pose: vertigo, roll: 0.04 },
  ...BEATS.triple.map(
    (at, i): Shot => ({ a: at, b: at + 0.3, pose: (u) => pushed(orbit(NYONYA_FACE, TRIPLE_TOWARD[i], TRIPLE_D[i]), 0.05 * u), roll: TRIPLE_ROLL[i] }),
  ),
  { a: DRAMA.D3 - 0.05, b: BEATS.run, pose: (u) => pushed(BIRU_TIGHT, 0.25 * EASE.inOut(u)), roll: 0.11 },
  { a: BEATS.run, b: S("p1"), pose: (u) => pushed(WIDE, 0.05 * u) },
];

const PATTERN = [1, -0.8, 0.6, -0.4, 0.2];
const HOOK_SHAKES = [
  { at: BEATS.slam, amp: 0.045 },
  { at: BEATS.leave, amp: 0.025 },
  { at: BEATS.splash, amp: 0.025 },
  { at: BEATS.growl, amp: 0.05 },
  { at: BEATS.door, amp: 0.03 },
];
const shakeAt = (t: number) =>
  HOOK_SHAKES.reduce((acc, s) => {
    const dt = t - s.at;
    return dt < 0 || dt >= 0.3 ? acc : acc + s.amp * (1 - dt / 0.3) * PATTERN[Math.floor(dt / 0.06)];
  }, 0);

const RIG = makeCameraRig({
  scenes: SCENES,
  shakes: SHAKES,
  punches: PUNCHES,
  closeUp: false,
  face: BIRU_FACE,
  poses: {
    hook: WIDE,
    p1: scalePose(STANDARD_POSES.p1),
    p2: scalePose(STANDARD_POSES.p2),
    p3: scalePose(STANDARD_POSES.p3),
    tips: scalePose(STANDARD_POSES.tips),
    komen: scalePose(STANDARD_POSES.komen),
  },
});

/** kemiringan kamera kecil di adegan fakta (berganti arah tiap scene) */
const FACT_ROLL: Partial<Record<string, number>> = { p1: 0.03, p2: -0.03, p3: 0.035, tips: -0.02, komen: 0.025 };

/** pose kamera + roll pada waktu scene `tw` */
const camAt = (tw: number): { pose: Pose; roll: number } => {
  if (!inHook(tw)) {
    const roll = SCENES.reduce((r, s) => (FACT_ROLL[s.id] !== undefined ? r + ((FACT_ROLL[s.id] ?? 0) - r) * pr(tw, s.start, 0.35, EASE.inOut) : r), 0);
    return { pose: RIG.cameraAt(tw), roll };
  }
  let pose = WIDE;
  let roll = 0;
  if (tw < DRAMA.INTRO) pose = lerpPose(INTRO_FROM, WIDE, EASE.inOut(Math.min(1, tw / DRAMA.INTRO)));
  for (const s of HOOK_SHOTS) {
    if (tw >= s.a && tw < s.b) {
      pose = s.pose((tw - s.a) / (s.b - s.a));
      roll = s.roll ?? 0;
    }
  }
  const sh = shakeAt(tw);
  return { pose: { ...pose, x: pose.x + sh, y: pose.y - sh * 0.6 }, roll };
};

const FULL_H = 2520;
const placeCam = (cam: THREE.PerspectiveCamera, tw: number) => {
  const { pose, roll } = camAt(tw);
  cam.fov = pose.fov;
  cam.near = 0.03;
  cam.far = 60;
  cam.setViewOffset(1080, FULL_H, 0, 0, 1080, 1920);
  cam.updateProjectionMatrix();
  cam.position.set(pose.x, pose.y, pose.z);
  cam.lookAt(pose.lx, pose.ly, pose.lz);
  cam.rotateZ(roll);
  cam.updateMatrixWorld(true);
};

const Camera: React.FC<{ tw: number }> = ({ tw }) => {
  const camera = useThree((st) => st.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => placeCam(camera, tw), [camera, tw]);
  return null;
};

const projCam = new THREE.PerspectiveCamera(FOV, 1080 / FULL_H, 0.03, 60);
/** titik 3D → piksel layar pada detik VIDEO t (slow-mo/freeze ikut dihitung) */
export const toScreen = (t: number, p: V3) => {
  placeCam(projCam, warp(t));
  const v = new THREE.Vector3(...p).project(projCam);
  return { x: ((v.x + 1) / 2) * 1080, y: ((1 - v.y) / 2) * 1920 };
};

/** titik zoom dracin: nyonya saat "tinggalkan anakku", lalu biru */
export const faceScreen = (t: number) => toScreen(t, inHook(t) ? (t < DRAMA.D1_END + 0.3 ? NYONYA_FACE : BIRU_FACE_HOOK) : BIRU_FACE);
export const nyonyaScreen = (t: number) => toScreen(t, NYONYA_FACE);
export const biruScreen = (t: number) => toScreen(t, inHook(t) ? BIRU_FACE_HOOK : BIRU_FACE);
export const bellyScreen = (t: number) => toScreen(t, inHook(t) ? [BIRU_SEAT[0] + 0.2, 0.75, BIRU_SEAT[2]] : [0, 0.75, 0.25]);
export const tableScreen = (t: number) => toScreen(t, [ENVELOPE_START, TABLE_TOP + 0.1, TABLE[2] + 0.1]);
export const neckScreen = (t: number) => toScreen(t, NECK);

/* ------------------------------ bicara ------------------------------ */

/** mulut buka-tutup per kata klip (diam di jeda) */
const talk = (clip: VoClip | undefined, t0: number, t: number) =>
  clip
    ? clip.words.reduce(
        (m, w) => (t < t0 + w.start || t > t0 + w.end ? m : Math.max(m, Math.sin(((t - t0 - w.start) / Math.max(0.05, w.end - w.start)) * Math.PI))),
        0,
      )
    : 0;
const dialogTalk = (who: "nyonya" | "biru", t: number) =>
  DIALOG.filter((d) => d.who === who).reduce((m, d) => Math.max(m, talk(VO[d.id], d.at + VO_LEAD, t)), 0);
const narrTalk = (t: number) => SCENES.filter((s) => s.id !== "hook").reduce((m, s) => Math.max(m, talk(VO[s.id], s.start + VO_LEAD, t)), 0);

/* ------------------------------ ketukan tubuh (semua dalam waktu scene) ------------------------------ */

const envX = (t: number) => ENVELOPE_START - 0.38 * pr(t, BEATS.push, 0.55, EASE.out);
const pushAt = (t: number) => hold(t, BEATS.push - 0.25, DRAMA.D1_END + 0.1, 0.25, 0.35);
const slamAt = (t: number) => hold(t, BEATS.slam - 0.35, BEATS.slam + 0.35, 0.15, 0.3);
/** tangan nyonya: ambil gelas → ayun → siram → tarik */
const grabAt = (t: number) => hold(t, BEATS.splash - 0.75, BEATS.splash + 0.6, 0.3, 0.35);
const swingAt = (t: number) => pr(t, BEATS.splash - 0.42, 0.32, EASE.in);
const cryAt = (t: number) => hold(t, BEATS.cry, BEATS.splash, 0.3, 0.08);
const sobAt = (t: number) => (t < BEATS.splash ? [0, 1, 2, 3, 4, 5].reduce((m, k) => m + punch(t, BEATS.cry + 0.35 + k * 0.42, 0.28), 0) : 0);
const wetAt = (t: number) => hold(t, BEATS.splash, BEATS.run, 0.05, 0.2);
const growlAt = (t: number) => hold(t, BEATS.growl - 0.05, BEATS.run, 0.15, 0.1);
const runX = (t: number) => Math.max(0, t - BEATS.run - 0.15) * 2.3;
const stunAt = (t: number) => hold(t, BEATS.run + 0.05, S("p1"), 0.12, 0.05);
const cheeksAt = (t: number) => hold(t, BEATS.run + 0.3, S("p1"), 0.3, 0.05);
const flickerAt = (t: number) =>
  [
    [0.05, 0.12],
    [0.2, 0.26],
    [0.34, 0.38],
  ].some(([a, b]) => t >= BEATS.growl + a && t < BEATS.growl + b)
    ? 0.12
    : 1;
const flameAt = (t: number) => 1 - pr(t, BEATS.growl + 0.03, 0.12, EASE.in);
const lightningAt = (t: number) => punch(t, BEATS.leave, 0.3) + 0.7 * punch(t, BEATS.leave + 0.2, 0.35);

const bellyAt = (t: number) =>
  Math.max(growlAt(t), hold(t, BEATS.mess - 0.2, END("p2") - 0.1, 0.25, 0.25), hold(t, BEATS.gut - 0.25, END("p3") - 0.1, 0.25, 0.25));
const alarmAt = (t: number) => hold(t, BEATS.alarm - 0.05, BEATS.fight - 0.1, 0.1, 0.3);
const panicAt = (t: number) => hold(t, BEATS.panic - 0.05, END("p3") - 0.1, 0.1, 0.3);
/** tips: dada mengembang 4 dtk → kempis */
const breathAt = (t: number) => Math.min(pr(t, BEATS.inhale - 0.1, 0.9, EASE.inOut), 1 - pr(t, BEATS.exhale - 0.1, 1.0, EASE.inOut));
const calmAt = (t: number) => hold(t, BEATS.exhale, END("tips") - 0.1, 0.4, 0.2);

/** kedua telapak di perut, di depan tulang spine_01 (arah hadap `rot`) */
const bellyReach = (w: number, rot: number): ReachSpec => {
  const f = [Math.sin(rot), Math.cos(rot)];
  const side = [-Math.cos(rot), Math.sin(rot)]; // sisi kanan karakter
  const at = (s: number): [number, number, number] => [f[0] * 0.15 + side[0] * 0.07 * s, -0.02, f[1] * 0.15 + side[1] * 0.07 * s];
  return { r: { to: { bone: "spine_01", offset: at(1) }, w }, l: { to: { bone: "spine_01", offset: at(-1) }, w } };
};

const BLINKS = [0.9, 4.0, 9.6, 15.2, 19.4, 24.0, 28.5];
const blinkAt = (t: number) => (BLINKS.some((b) => Math.abs(t - b) < 0.05) ? 0.1 : 1);

/** angka semu deterministik 0..1 */
const rnd = (i: number, s = 1) => {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/* ------------------------------ air mata air terjun (onPosed) ------------------------------ */

const TEAR = "#6fbfff";
const TearSide: React.FC<{ t: number; side: number; groupRef: React.RefObject<THREE.Group | null> }> = ({ t, side, groupRef }) => {
  const k = cryAt(t);
  const drops: React.ReactNode[] = [];
  if (k > 0.01) {
    // semburan ala anime: tetes menyembur ke samping-depan lalu jatuh
    for (let e = BEATS.cry + 0.15; e < t; e += 0.035) {
      const age = t - e;
      if (age > 0.45) continue;
      const j = rnd(Math.round(e * 100), side);
      drops.push(
        <mesh key={e.toFixed(3)} position={[side * (0.55 + 0.3 * j) * age, 0.02 + (0.55 + 0.2 * j) * age - 3.2 * age * age, 0.05 + 0.25 * age]} scale={[1, 1.3, 1]}>
          <sphereGeometry args={[0.012 + 0.008 * j, 10, 8]} />
          <meshStandardMaterial color={TEAR} emissive={TEAR} emissiveIntensity={0.4} transparent opacity={k * (1 - age / 0.45)} />
        </mesh>,
      );
    }
  }
  const len = 0.24 * k;
  return (
    <group ref={groupRef}>
      {k > 0.01 && (
        <mesh position={[side * 0.006, -len / 2 - 0.03, 0.06]}>
          <capsuleGeometry args={[0.016, Math.max(0.001, len), 4, 10]} />
          <meshStandardMaterial color={TEAR} emissive={TEAR} emissiveIntensity={0.4} transparent opacity={0.9 * k} />
        </mesh>
      )}
      {drops}
    </group>
  );
};

/** tetes air dari dagu setelah disiram (diposisikan ke dagu lewat onPosed) */
const ChinDrips: React.FC<{ t: number; groupRef: React.RefObject<THREE.Group | null> }> = ({ t, groupRef }) => {
  const k = wetAt(t);
  const drops: React.ReactNode[] = [];
  if (k > 0.01) {
    for (let e = BEATS.splash + 0.15; e < t; e += 0.13) {
      const age = t - e;
      if (age > 0.4) continue;
      drops.push(
        <mesh key={e.toFixed(2)} position={[(rnd(e * 10) - 0.5) * 0.05, -4.9 * age * age, 0.02]} scale={[1, 1.4, 1]}>
          <sphereGeometry args={[0.012, 8, 8]} />
          <meshStandardMaterial color={TEAR} transparent opacity={0.85 * k} />
        </mesh>,
      );
    }
  }
  return <group ref={groupRef}>{drops}</group>;
};

/* ------------------------------ efek lebay ------------------------------ */

/** air segelas: semburan blob dari gelas ke wajah biru, lalu pecah ke segala arah (waktu scene → otomatis slow-mo) */
const WaterSplash: React.FC<{ t: number }> = ({ t }) => {
  const start = BEATS.splash - 0.14;
  if (t < start || t > BEATS.splash + 0.9) return null;
  const from = new THREE.Vector3(THROW[0] - 0.05, THROW[1] + 0.1, THROW[2]);
  const to = new THREE.Vector3(BIRU_FACE_HOOK[0] + 0.08, BIRU_FACE_HOOK[1], BIRU_FACE_HOOK[2]);
  const blobs: React.ReactNode[] = [];
  for (let i = 0; i < 60; i++) {
    const e = start + i * 0.0028;
    const u = (t - e) / 0.14;
    if (u < 0) continue;
    const j = [rnd(i, 1) - 0.5, rnd(i, 2) - 0.5, rnd(i, 3) - 0.5];
    let p: THREE.Vector3;
    let op = 0.75;
    if (u < 1) {
      p = from.clone().lerp(to, u).add(new THREE.Vector3(j[0] * 0.05, Math.sin(Math.PI * u) * 0.1 + j[1] * 0.05, j[2] * 0.05));
    } else {
      const dt = t - e - 0.14;
      const dir = new THREE.Vector3(0.3 + j[0] * 1.6, 0.6 + j[1] * 1.4, j[2] * 2.4).normalize().multiplyScalar(0.8 + rnd(i, 4) * 0.8);
      p = to.clone().addScaledVector(dir, dt).add(new THREE.Vector3(0, -4.9 * dt * dt, 0));
      op = 0.75 * Math.max(0, 1 - dt / 0.6);
    }
    const sz = 0.6 + rnd(i, 5) * 0.8;
    blobs.push(
      <mesh key={i} position={p} scale={sz}>
        <sphereGeometry args={[0.017, 10, 8]} />
        <meshBasicMaterial color="#5fb4ff" transparent opacity={op * 0.8} />
      </mesh>,
    );
  }
  return <>{blobs}</>;
};

/** uang beterbangan dari amplop saat meja digebrak, lalu melayang jatuh ke meja/lantai dan diam */
const Money: React.FC<{ t: number }> = ({ t }) => {
  if (t < BEATS.slam) return null;
  const y0 = TABLE_TOP + 0.03;
  /** gravitasi kecil: kertas melayang pelan */
  const G = 1.6;
  return (
    <>
      {Array.from({ length: 26 }).map((_, i) => {
        const ang = rnd(i, 7) * Math.PI * 2;
        const vh = 0.15 + rnd(i, 8) * 0.35;
        const vy = 1.5 + rnd(i, 9) * 0.7;
        const land = (g: number) => (vy + Math.sqrt(vy * vy + 2 * G * (y0 - g))) / G;
        const tTable = land(TABLE_TOP + 0.01);
        const atTable = Math.hypot(ENVELOPE_START + Math.cos(ang) * vh * tTable, Math.sin(ang) * vh * tTable + 0.1) < TABLE_R;
        const tl = atTable ? tTable : land(0.01);
        const dt = Math.min(t - BEATS.slam, tl);
        const landed = t - BEATS.slam >= tl;
        const flutter = Math.sin(dt * 9 + i) * 0.05 * Math.min(1, dt * 3);
        const pos: V3 = [ENVELOPE_START + Math.cos(ang) * vh * dt + flutter, y0 + vy * dt - G * dt * dt, TABLE[2] + 0.1 + Math.sin(ang) * vh * dt];
        const spin = (rnd(i, 10) - 0.5) * 14;
        const rot: V3 = landed ? [-HALF_PI, 0, ang + spin * tl * 0.2] : [spin * dt, ang + dt * 3, spin * 0.6 * dt];
        return (
          <mesh key={i} position={pos} rotation={rot}>
            <planeGeometry args={[0.19, 0.095]} />
            <meshStandardMaterial color={i % 3 ? "#e87a86" : "#4f9fd8"} side={THREE.DoubleSide} roughness={0.8} />
          </mesh>
        );
      })}
    </>
  );
};

/** kalung mutiara putus: butiran berhamburan dari leher nyonya, mendarat di meja/lantai lalu diam */
const PearlBurst: React.FC<{ t: number }> = ({ t }) => {
  if (t < BEATS.pearls) return null;
  const G = 4.9;
  return (
    <>
      {Array.from({ length: 22 }).map((_, i) => {
        const ang = (i / 22) * Math.PI * 2 + rnd(i, 11) * 0.3;
        const vh = 0.45 + rnd(i, 12) * 0.5;
        const vy = 0.7 + rnd(i, 13) * 0.8;
        const land = (g: number) => (vy + Math.sqrt(vy * vy + 2 * G * (NECK[1] - g))) / G;
        const tTable = land(TABLE_TOP + 0.016);
        const xAt = (s: number) => NECK[0] + Math.cos(ang) * vh * s;
        const zAt = (s: number) => NECK[2] + Math.sin(ang) * vh * s;
        const onTable = Math.hypot(xAt(tTable) - TABLE[0], zAt(tTable) - TABLE[2]) < TABLE_R;
        const tl = onTable ? tTable : land(0.016);
        const dt = Math.min(t - BEATS.pearls, tl);
        return (
          <mesh key={i} position={[xAt(dt), NECK[1] + vy * dt - G * dt * dt, zAt(dt)]}>
            <sphereGeometry args={[0.024, 12, 10]} />
            <meshStandardMaterial color="#fbf7ee" roughness={0.15} metalness={0.2} />
          </mesh>
        );
      })}
    </>
  );
};

/** debu di belakang kaki biru saat kabur (sekali tiap langkah, lalu pudar) */
const Dust: React.FC<{ t: number }> = ({ t }) => (
  <>
    {Array.from({ length: 9 }).map((_, k) => {
      const e = BEATS.run + 0.2 + k * 0.1;
      const age = t - e;
      if (age < 0 || age > 0.7) return null;
      const u = age / 0.7;
      return (
        <mesh key={k} position={[BIRU_SEAT[0] - runX(e) + 0.18, 0.06 + u * 0.1, BIRU_SEAT[2] + (rnd(k, 14) - 0.5) * 0.25]} scale={0.05 + 0.16 * EASE.out(u)}>
          <sphereGeometry args={[1, 12, 10]} />
          <meshStandardMaterial color="#cdbfa8" transparent opacity={0.55 * (1 - u)} />
        </mesh>
      );
    })}
  </>
);

/** asap tipis dari sumbu lilin setelah padam */
const Smoke: React.FC<{ t: number }> = ({ t }) => (
  <>
    {Array.from({ length: 7 }).map((_, k) => {
      const e = BEATS.growl + 0.1 + k * 0.12;
      const age = t - e;
      if (age < 0 || age > 1.0) return null;
      return (
        <mesh key={k} position={[CANDLE[0] + Math.sin(age * 4 + k) * 0.02, CANDLE[1] - 0.04 + age * 0.35, CANDLE[2]]} scale={0.015 + age * 0.04}>
          <sphereGeometry args={[1, 10, 8]} />
          <meshStandardMaterial color="#9a9aa0" transparent opacity={0.4 * (1 - age)} />
        </mesh>
      );
    })}
  </>
);

/** hujan di kaca jendela (gores tipis turun) */
const Rain: React.FC<{ t: number }> = ({ t }) => (
  <>
    {Array.from({ length: 70 }).map((_, i) => {
      const x = -3.1 + rnd(i, 15) * 6.2;
      const speed = 1.6 + rnd(i, 16) * 0.8;
      const y = 3.45 - ((t * speed + rnd(i, 17) * 2.2) % 2.2);
      return (
        <mesh key={i} position={[x, y, -1.755]}>
          <planeGeometry args={[0.008, 0.1 + rnd(i, 18) * 0.08]} />
          <meshBasicMaterial color="#b9c8ff" transparent opacity={0.35} />
        </mesh>
      );
    })}
  </>
);

/* ------------------------------ tokoh ------------------------------ */

type Posed = NonNullable<React.ComponentProps<typeof Character3D>["onPosed"]>;

const BIRU_WARDROBE: Wardrobe = { hair: "side", outfit: "bowtie", accessories: [] };
const BIRU_COLORS = { shirt: "#1f2a44", hair: "#3b2416", pants: "#1f2a44", shoes: "#141414" };
const NYONYA_WARDROBE: Wardrobe = { hair: "curly", outfit: "jacket", accessories: ["pearls"] };
const NYONYA_BROKEN: Wardrobe = { hair: "curly", outfit: "jacket", accessories: [] };
const NYONYA_COLORS = { shirt: "#efe4d2", hair: "#4a2618", pants: "#5a3a4a", shoes: "#7a1f2b" };

const biruFace = (t: number): FaceState => {
  const hook = inHook(t);
  const cry = cryAt(t);
  const wet = wetAt(t);
  const hit = hold(t, BEATS.splash, BEATS.splash + 0.75, 0.03, 0.15);
  const growl = growlAt(t);
  const belly = bellyAt(t);
  const alarm = alarmAt(t);
  const panic = panicAt(t);
  const calm = calmAt(t);
  const run = hook ? hold(t, BEATS.run, S("p1"), 0.08, 0.05) : 0;
  const pain = Math.max(growl * 0.5, (hook ? 0 : belly) * 0.4, panic * 0.6, hit * 0.7);
  const base: FaceState = {
    eyeOpen: hit > 0.5 ? 0.05 : pain > 0.55 ? 0.2 : blinkAt(t),
    sad: Math.max(hook ? 0.55 : 0, cry, belly * 0.4),
    frown: Math.max(cry * 0.8, hook && t < BEATS.growl ? 0.25 : 0),
    pain,
    surprise: Math.max(growl * 0.7, alarm * 0.8, run, wet * 0.5),
    shock: Math.max(alarm * 0.8, punch(t, BEATS.growl, 0.6) * 0.9, wet * (1 - hit) * 0.4),
    sweat: Math.max(growl, panic, belly * 0.7, run),
    pale: Math.max(growl * 0.6, panic * 0.4),
    blush: Math.max(0.3, cry * 0.7),
    smile: Math.max(calm * 0.85, hold(t, S("komen"), END("komen"), 0.3, 0.2) * 0.8),
    open: Math.max(run * 0.8, alarm * 0.4, cry * 0.35, wet * (1 - hit) * 0.3),
  };
  const talkK = hook ? dialogTalk("biru", t) : narrTalk(t);
  return { ...base, open: Math.max(base.open ?? 0, talkK * 0.55) };
};

const SiBiru: React.FC<{ t: number; onPosed: Posed }> = ({ t, onPosed }) => {
  const hook = inHook(t);
  const running = hook && t >= BEATS.run + 0.1;
  const belly = bellyAt(t);
  const jolt = punch(t, BEATS.growl, 0.3);
  const sob = sobAt(t);
  const knock = punch(t, BEATS.splash, 0.55);
  const refuse = wobble(t, BEATS.refuse, 0.22, 0.7, 9);
  const alarm = alarmAt(t);
  const breath = breathAt(t);
  const land = SCENES.slice(1).reduce((m, sc) => m + punch(t, sc.start + 0.05, 0.3), 0);
  const wave = hold(t, BEATS.teamB, END("komen") - 0.1, 0.3, 0.3);
  const point = hold(t, BEATS.teamA - 0.25, BEATS.teamB - 0.1, 0.2, 0.2);
  const rot = running ? -HALF_PI : hook ? HALF_PI : 0;

  const bones: BoneOverride = running
    ? { spine_01: [0.3, 0, 0], Head: [-0.12, 0, 0] }
    : {
        spine_01: [land * 0.05 - jolt * 0.14 + belly * 0.1 - breath * 0.08 - alarm * 0.06 - knock * 0.12, 0, 0],
        // sesenggukan: dada & bahu tersentak
        spine_02: [-breath * 0.06 + sob * 0.08, 0, 0],
        clavicle_l: [0, 0, breath * 0.12 + alarm * 0.1 + sob * 0.12],
        clavicle_r: [0, 0, -breath * 0.12 - alarm * 0.1 - sob * 0.12],
        // menolak: geleng; disiram: kepala terlempar ke belakang; KRUUUK: tunduk lihat perut
        Head: [belly * 0.22 - jolt * 0.1 - breath * 0.1 + sob * 0.06 - knock * 0.4, refuse - point * 0.2 + knock * 0.25, 0],
        upperarm_r: [point * 0.95, 0, -point * 0.55],
        lowerarm_r: [point * 0.15, 0, 0],
        upperarm_l: [0, 0, wave * 1.75],
        lowerarm_l: [-wave * 1.05, 0, 0],
      };
  const reach = belly > 0.01 && !running ? bellyReach(belly, rot) : undefined;
  const pos: V3 = running ? [BIRU_SEAT[0] - runX(t), punch(t, BEATS.run + 0.12, 0.5) * 0.32, BIRU_SEAT[2]] : hook ? BIRU_SEAT : [0, 0, 0];
  return (
    <Character3D
      look="cartoon"
      face={biruFace(t)}
      wardrobe={BIRU_WARDROBE}
      colors={BIRU_COLORS}
      t={t}
      clips={[
        { clip: "Sitting_Idle_Loop", at: 0 },
        { clip: "Sprint_Loop", at: BEATS.run + 0.1, fade: 0.1 },
        { clip: "Sitting_Talking_Loop", at: S("p1"), fade: 0 },
      ]}
      bones={bones}
      reach={reach}
      position={pos}
      rotationY={rot}
      scale={KID}
      onPosed={onPosed}
    />
  );
};

const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

const Nyonya: React.FC<{ t: number; onPosed: Posed }> = ({ t, onPosed }) => {
  if (!inHook(t)) return null;
  const push = pushAt(t);
  const slam = slamAt(t);
  const grab = grabAt(t);
  const growl = growlAt(t);
  const stun = stunAt(t);
  const cheeks = cheeksAt(t);
  const triple = hold(t, BEATS.growl + 0.45, DRAMA.D3 + 0.4, 0.1, 0.3);
  const leave = punch(t, BEATS.leave, 0.4);
  const face: FaceState = {
    eyeOpen: stun > 0.5 || triple > 0.5 ? 1 : blinkAt(t + 0.4),
    angry: Math.max(slam * 0.7, hold(t, BEATS.push, BEATS.refuse, 0.3, 0.4) * 0.4, grab * 0.8),
    smile: hold(t, 0, BEATS.slam - 0.3, 0.01, 0.2) * 0.25,
    surprise: Math.max(growl * 0.8, punch(t, BEATS.refuse, 0.6) * 0.4, stun, triple),
    shock: Math.max(stun, triple * 0.9),
    open: Math.max(stun, triple * 0.85, slam * 0.3, dialogTalk("nyonya", t) * 0.55),
    blush: 0.35 + slam * 0.3,
    pupil: 1 - Math.max(stun, triple) * 0.35,
  };
  const bones: BoneOverride = {
    spine_01: [-leave * 0.1 + slam * 0.12 - growl * 0.08 - stun * 0.12, 0, 0],
    // kepala menoleh mengikuti biru yang kabur
    Head: [leave * 0.08 + slam * 0.1 - triple * 0.1, -stun * 0.55, 0],
  };
  // tangan kiri (dekat kamera): gebrak meja → dorong amplop → ambil gelas & siram; sesudah biru kabur kedua tangan di pipi
  const slamTarget: V3 = [ENVELOPE_START + 0.1, TABLE_TOP + 0.04 + 0.4 * (1 - pr(t, BEATS.slam - 0.16, 0.16, EASE.in)), TABLE[2] + 0.18];
  const throwTarget = lerp3(GLASS, THROW, swingAt(t));
  const handL = Math.max(slam, push, grab);
  const targetL: V3 = grab > 0.01 ? throwTarget : slam > push ? slamTarget : [envX(t) + 0.06, TABLE_TOP + 0.05, TABLE[2] + 0.06];
  const reach: ReachSpec | undefined =
    cheeks > 0.01 ? { r: { to: "cheekR", w: cheeks }, l: { to: "cheekL", w: cheeks } } : handL > 0.01 ? { l: { to: targetL, w: handL } } : undefined;
  return (
    <Character3D
      look="cartoon"
      face={face}
      wardrobe={t >= BEATS.pearls ? NYONYA_BROKEN : NYONYA_WARDROBE}
      colors={NYONYA_COLORS}
      t={t + 0.6}
      clips={[
        { clip: "Sitting_Idle_Loop", at: 0 },
        { clip: "Sitting_Talking_Loop", at: DRAMA.D1, fade: 0.25 },
        { clip: "Sitting_Idle_Loop", at: DRAMA.D1_END, fade: 0.3 },
      ]}
      bones={bones}
      reach={reach}
      position={NYONYA_SEAT}
      rotationY={-HALF_PI}
      scale={KID}
      onPosed={onPosed}
    />
  );
};

/** gelas di tangan kiri nyonya (diposisikan ke tangan lewat onPosed), miring saat menyiram */
const HandGlass: React.FC<{ t: number; groupRef: React.RefObject<THREE.Group | null> }> = ({ t, groupRef }) => {
  const on = t >= BEATS.splash - 0.45 && t < BEATS.splash + 0.75;
  const tilt = pr(t, BEATS.splash - 0.2, 0.2, EASE.in) * 1.9;
  const full = t < BEATS.splash - 0.1;
  return (
    <group ref={groupRef} visible={on}>
      <group rotation={[0, 0, tilt]} position={[0, 0.06, 0]}>
        <mesh>
          <cylinderGeometry args={[0.035, 0.025, 0.16, 16]} />
          <meshStandardMaterial color="#cfe8ff" transparent opacity={0.5} roughness={0.1} />
        </mesh>
        {full && (
          <mesh position={[0, -0.02, 0]}>
            <cylinderGeometry args={[0.03, 0.024, 0.1, 16]} />
            <meshStandardMaterial color="#7fc4ff" transparent opacity={0.7} />
          </mesh>
        )}
      </group>
    </group>
  );
};

/* ------------------------------ set restoran ------------------------------ */

const WALL = "#3a1622";
const GOLD = "#d9a441";
const WOOD = "#3a2418";
const NIGHT = new THREE.Color("#0b1230");
const FLASH = new THREE.Color("#cfd8ff");

/** bokeh lampu kota (posisi tetap, deterministik) */
const BOKEH: [number, number, number, string][] = [
  [-2.6, 2.6, 0.16, "#ffd27a"],
  [-2.1, 1.7, 0.1, "#ff9f6b"],
  [-1.5, 2.9, 0.12, "#8fb0ff"],
  [-0.9, 2.1, 0.18, "#ffd27a"],
  [-0.3, 2.75, 0.09, "#ff7eb6"],
  [0.4, 1.85, 0.14, "#ffe9b0"],
  [1.0, 2.55, 0.11, "#8fb0ff"],
  [1.6, 2.05, 0.17, "#ffd27a"],
  [2.2, 2.85, 0.1, "#ff9f6b"],
  [2.7, 1.75, 0.13, "#ffe9b0"],
  [-2.9, 1.55, 0.09, "#8fb0ff"],
  [0.0, 3.2, 0.1, "#ffd27a"],
  [-1.8, 3.25, 0.08, "#ffe9b0"],
  [1.3, 3.25, 0.09, "#ff7eb6"],
  [2.9, 2.35, 0.08, "#8fb0ff"],
  [-0.6, 1.5, 0.08, "#ff9f6b"],
];

const Chair: React.FC<{ seat: V3; rot: number; tip?: number }> = ({ seat, rot, tip = 0 }) => (
  <group position={seat} rotation={[0, rot, 0]}>
    {/* terguling ke belakang (poros di kaki belakang) */}
    <group position={[0, 0, -0.26]} rotation={[-tip * 1.45, 0, 0]}>
      <group position={[0, 0, 0.26]}>
        <mesh position={[0, 0.55, -0.04]}>
          <boxGeometry args={[0.5, 0.07, 0.46]} />
          <meshStandardMaterial color="#7a1f2b" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.95, -0.27]}>
          <boxGeometry args={[0.5, 0.75, 0.06]} />
          <meshStandardMaterial color="#7a1f2b" roughness={0.6} />
        </mesh>
        {[
          [0.21, 0.15],
          [-0.21, 0.15],
          [0.21, -0.23],
          [-0.21, -0.23],
        ].map(([x, z], i) => (
          <mesh key={i} position={[x, 0.26, z]}>
            <cylinderGeometry args={[0.025, 0.025, 0.52, 8]} />
            <meshStandardMaterial color={GOLD} metalness={0.6} roughness={0.35} />
          </mesh>
        ))}
      </group>
    </group>
  </group>
);

const DinnerTable: React.FC<{ t: number }> = ({ t }) => {
  const env = envX(t);
  const flame = flameAt(t);
  const glow = (1 + punch(t, BEATS.leave, 0.5) * 0.6) * flame;
  // KRUUUK & gebrakan: piring & gelas bergetar
  const rattle = wobble(t, BEATS.growl, 0.014, 0.7, 30) + wobble(t, BEATS.slam, 0.02, 0.5, 30);
  const hop = punch(t, BEATS.slam, 0.25) * 0.05;
  const glassTaken = t >= BEATS.splash - 0.45 && t < BEATS.splash + 0.75;
  return (
    <group>
      <group position={TABLE}>
        {/* taplak putih jatuh sampai lantai */}
        <mesh position={[0, TABLE_TOP / 2, 0]}>
          <cylinderGeometry args={[TABLE_R, TABLE_R + 0.06, TABLE_TOP, 40]} />
          <meshStandardMaterial color="#f4efe6" roughness={0.9} />
        </mesh>
        <group position={[rattle, hop, 0]}>
          {/* piring */}
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.22, TABLE_TOP + 0.01, 0.1]}>
              <cylinderGeometry args={[0.09, 0.075, 0.02, 28]} />
              <meshStandardMaterial color="#ffffff" roughness={0.3} />
            </mesh>
          ))}
          {/* gelas biru (jauh) & gelas nyonya (dekat kamera; diambil untuk menyiram) */}
          <mesh position={[-0.18, TABLE_TOP + 0.08, -0.17]}>
            <cylinderGeometry args={[0.035, 0.025, 0.16, 16]} />
            <meshStandardMaterial color="#cfe8ff" transparent opacity={0.55} roughness={0.1} />
          </mesh>
          <mesh position={[GLASS[0], GLASS[1], GLASS[2] - TABLE[2]]} visible={!glassTaken}>
            <cylinderGeometry args={[0.035, 0.025, 0.16, 16]} />
            <meshStandardMaterial color="#cfe8ff" transparent opacity={0.55} roughness={0.1} />
          </mesh>
          {/* lilin + nyala (padam saat KRUUUK) */}
          <mesh position={[0, TABLE_TOP + 0.09, -0.12]}>
            <cylinderGeometry args={[0.025, 0.025, 0.18, 14]} />
            <meshStandardMaterial color="#fff6e0" />
          </mesh>
          <mesh position={[0, TABLE_TOP + 0.21, -0.12]} scale={[flame, 1.7 * flame, flame]} visible={flame > 0.01}>
            <sphereGeometry args={[0.022, 12, 10]} />
            <meshBasicMaterial color="#ffcf6b" />
          </mesh>
        </group>
        <pointLight position={[0, TABLE_TOP + 0.3, -0.12]} intensity={1.4 * glow} distance={2.4} color="#ffb85c" />
      </group>
      {/* amplop: terlonjak saat meja digebrak, lalu didorong ke sisi biru */}
      <group position={[env, TABLE_TOP + 0.012 + punch(t, BEATS.slam, 0.3) * 0.12, TABLE[2] + 0.1]} rotation={[0, 0.25 - pr(t, BEATS.push, 0.55) * 0.25, 0]}>
        <mesh>
          <boxGeometry args={[0.24, 0.018, 0.15]} />
          <meshStandardMaterial color="#c9a06a" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.011, -0.02]} rotation={[-HALF_PI, 0, 0]}>
          <circleGeometry args={[0.022, 16]} />
          <meshStandardMaterial color="#9e1b24" />
        </mesh>
      </group>
      <Money t={t} />
      <Smoke t={t} />
    </group>
  );
};

const Restaurant: React.FC<{ t: number; children?: React.ReactNode }> = ({ t, children }) => {
  const hook = inHook(t);
  const flash = Math.min(1, lightningAt(t));
  return (
    <group>
      {/* lantai kayu gelap + karpet marun */}
      <mesh position={[0, 0, 1]} rotation={[-HALF_PI, 0, 0]}>
        <planeGeometry args={[14, 10]} />
        <meshStandardMaterial color={WOOD} roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.005, 0.5]} rotation={[-HALF_PI, 0, 0]}>
        <circleGeometry args={[1.7, 48]} />
        <meshStandardMaterial color="#5a1a26" roughness={1} />
      </mesh>
      {/* dinding marun dengan jendela kaca besar ke kota malam (berkilat saat petir) */}
      <mesh position={[0, 3, -1.8]}>
        <planeGeometry args={[14, 8]} />
        <meshStandardMaterial color={WALL} roughness={0.95} />
      </mesh>
      <mesh position={[0, 2.35, -1.78]}>
        <planeGeometry args={[6.4, 2.3]} />
        <meshBasicMaterial color={NIGHT.clone().lerp(FLASH, flash)} />
      </mesh>
      {BOKEH.map(([x, y, r, c], i) => (
        <mesh key={i} position={[x, y, -1.77]}>
          <circleGeometry args={[r, 24]} />
          <meshBasicMaterial color={c} transparent opacity={0.55 * (1 - flash * 0.7)} />
        </mesh>
      ))}
      <Rain t={t} />
      {/* bingkai jendela emas */}
      {[-3.2, -1.07, 1.07, 3.2].map((x, i) => (
        <mesh key={i} position={[x, 2.35, -1.74]}>
          <boxGeometry args={[0.06, 2.3, 0.03]} />
          <meshStandardMaterial color={GOLD} metalness={0.5} roughness={0.4} />
        </mesh>
      ))}
      {[1.2, 3.5].map((y, i) => (
        <mesh key={i} position={[0, y, -1.74]}>
          <boxGeometry args={[6.46, 0.06, 0.03]} />
          <meshStandardMaterial color={GOLD} metalness={0.5} roughness={0.4} />
        </mesh>
      ))}
      {/* papan nama restoran + stiker handle (anti re-upload) */}
      <group position={[1.15, 0.72, -1.74]}>
        <mesh>
          <boxGeometry args={[0.8, 0.34, 0.03]} />
          <meshStandardMaterial color="#1c0d12" />
        </mesh>
        <HandleDecal position={[0, 0, 0.02]} width={0.6} />
      </group>
      {/* lampu gantung di atas meja (hanya di cold open; sesudahnya meja hilang & biru duduk di bawahnya) */}
      <group visible={hook}>
        <mesh position={[0, 2.75, 0.6]}>
          <cylinderGeometry args={[0.01, 0.01, 1.3, 6]} />
          <meshStandardMaterial color="#222" />
        </mesh>
        <mesh position={[0, 2.05, 0.6]}>
          <coneGeometry args={[0.28, 0.22, 28, 1, true]} />
          <meshStandardMaterial
            color={GOLD}
            metalness={0.6}
            roughness={0.35}
            side={THREE.DoubleSide}
            emissive="#7a4a10"
            emissiveIntensity={0.4 * flickerAt(t)}
          />
        </mesh>
      </group>
      <pointLight position={[0, 1.9, 0.6]} intensity={2.4 * flickerAt(t)} distance={5} color="#ffcf8a" />
      {/* petir dari jendela + cahaya rim merah di belakang para tokoh (cold open) */}
      <directionalLight position={[0, 3, -4]} intensity={flash * 3.2} color="#cfd8ff" />
      {hook && <pointLight position={[0, 1.55, -0.55]} intensity={2.4} distance={3.2} color="#ff2a3a" />}
      {children}
    </group>
  );
};

/* ------------------------------ scene ------------------------------ */

export const Scene3D: React.FC<{ width: number; height: number }> = ({ width, height }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tw = warp(frame / fps);
  const hook = inHook(tw);
  const tearL = useRef<THREE.Group>(null);
  const tearR = useRef<THREE.Group>(null);
  const chin = useRef<THREE.Group>(null);
  const glass = useRef<THREE.Group>(null);
  const onBiru: Posed = ({ eyes, headForward, face }) => {
    [tearL.current, tearR.current].forEach((g, i) => {
      if (!g) return;
      g.position.copy(eyes[i]);
      g.lookAt(eyes[i].clone().add(headForward));
    });
    if (chin.current) chin.current.position.copy(face("chin"));
  };
  const onNyonya: Posed = ({ hands }) => {
    if (glass.current && hands.l) glass.current.position.copy(hands.l);
  };
  const tip = pr(tw, BEATS.run + 0.02, 0.35, EASE.in);
  return (
    <ThreeCanvas width={width} height={height} camera={{ fov: FOV, position: [0, 1.6, 3.4] }}>
      <Camera tw={tw} />
      <ambientLight intensity={hook ? 0.36 : 0.42} color="#ffe6d0" />
      <directionalLight position={[-2.5, 4, 4]} intensity={0.55} color="#fff2e0" />
      <pointLight position={[-2.2, 1.8, 2.2]} intensity={0.8} distance={6} color="#8fb0ff" />
      <Restaurant t={tw}>
        {hook ? (
          <>
            <DinnerTable t={tw} />
            <Chair seat={BIRU_SEAT} rot={HALF_PI} tip={tip} />
            <Chair seat={NYONYA_SEAT} rot={-HALF_PI} />
            <WaterSplash t={tw} />
            <PearlBurst t={tw} />
            <Dust t={tw} />
          </>
        ) : (
          <Chair seat={[0, 0, 0]} rot={0} />
        )}
      </Restaurant>
      <TearSide t={tw} side={-1} groupRef={tearL} />
      <TearSide t={tw} side={1} groupRef={tearR} />
      <ChinDrips t={tw} groupRef={chin} />
      <HandGlass t={tw} groupRef={glass} />
      <SiBiru t={tw} onPosed={onBiru} />
      <Nyonya t={tw} onPosed={onNyonya} />
    </ThreeCanvas>
  );
};
