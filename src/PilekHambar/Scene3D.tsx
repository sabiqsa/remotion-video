// Scene 3D "kenapa pas pilek makanan jadi hambar?" — MICRODRAMA 3 babak di satu ruang makan keluarga kaya, malam:
// dinding marun, jendela kota berbokeh + hujan (petir di "HAMBAR!" & cliffhanger 2), lampu gantung, meja bundar
// bertaplak putih, sop mengepul, tempat garam, kotak tisu, cahaya rim merah.
// Dua bocil (skala 1.2) duduk berhadapan: si biru (MENANTU, seragam chef + topi chef, rambut koma) di kiri, IBU
// MERTUA (keriting abu-abu, kacamata bulat, jas ungu, HIDUNG MERAH pilek) di kanan.
// Babak 1: sop → "HAMBAR!" (banting sendok) → garam segenggam (slow-mo, nangis) → HATCHIII! (slow-mo) → "ibu lagi
//   pilek." → "ibu NGGAK pilek!" (gebrak meja) → freeze.
// Babak 2: biru menyodorkan permen → mertua menjepit hidung, mengunyah sombong → bingung "kayak makan kertas?" →
//   biru menjelaskan (sentuh hidung, mengangguk tiap rasa) → mertua BERDIRI menunjuk "terus kenapa sop kamu...?!" → freeze.
// Babak 3: sop jahe (uap tebal) disodorkan → biru menjelaskan jalur aroma → mertua menghirup (srooot, ingus hilang) →
//   seruput → "ENAK!" → pegangan tangan haru di atas meja → bisikan "tapi yang tadi tetap keasinan" → biru lemas
//   → komen: biru menoleh ke kamera.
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
import { hold, pr, punch, strokes, wobble } from "../brand/short/anim";
import { FOV, Pose, V3 } from "../brand/short/camera";
import { VO_LEAD, VoClip } from "../brand/voiceover";
import type { Wardrobe } from "../brand/wardrobe";
import { EASE } from "../lib/motion";
import { BEATS, FREEZES, SLOWMO } from "./beats";
import { DIALOG, DRAMA, END, S } from "./script";
import { VO } from "./vo.generated";

/** skala bocil (dewasa standar 1.75) */
const KID = 1.2;
const K = KID / 1.75;
const HALF_PI = Math.PI / 2;

/* ------------------------------ waktu: slow-mo + freeze ------------------------------ */

const SLOW_K = 0.8;
/** detik video → detik scene 3D. Slow-mo ber-ramp (cepat → ±5× lambat → menyusul), lalu beku di tiap cliffhanger. */
export const warp = (t: number) => {
  for (const [a, b] of FREEZES) if (t >= a && t < b) return a;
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
const MERTUA_SEAT: V3 = [0.68, 0, 0.6];
/** mertua berdiri di samping kursinya (cliffhanger 2) */
const MERTUA_STAND: V3 = [0.86, 0, 0.92];
/** wajah duduk (lokal, skala bocil) */
const FACE_LOCAL = { side: 0.12 * K, up: 2.32 * K, fwd: 0.42 * K };
const BIRU_FACE_HOOK: V3 = [BIRU_SEAT[0] + FACE_LOCAL.fwd, FACE_LOCAL.up, BIRU_SEAT[2] - FACE_LOCAL.side];
const MERTUA_FACE: V3 = [MERTUA_SEAT[0] - FACE_LOCAL.fwd, FACE_LOCAL.up, MERTUA_SEAT[2] + FACE_LOCAL.side];
/** hidung mertua (titik semprotan bersin) */
const MERTUA_NOSE: V3 = [MERTUA_FACE[0] - 0.05, MERTUA_FACE[1] - 0.04, MERTUA_FACE[2]];
/** mangkuk sop: mulai di sisi biru, disodorkan ke depan mertua (sekali di babak 1, sekali lagi sop jahe di babak 3) */
const BOWL_FROM: V3 = [-0.2, TABLE_TOP, 0.7];
const BOWL: V3 = [0.08, TABLE_TOP, 0.7];
/** tempat garam (diam di meja sebelum & sesudah dituang) */
const SALT_REST: V3 = [-0.2, TABLE_TOP, 0.86];
/** tangan biru saat menuang: di atas mangkuk */
const SALT_POUR: V3 = [0.0, TABLE_TOP + 0.36, 0.74];
const TISSUE_BOX: V3 = [0.27, TABLE_TOP, 0.86];
/** tangan kiri mertua (sisi kamera): sendok di atas mangkuk ↔ mulut */
const SPOON_BOWL: V3 = [0.16, TABLE_TOP + 0.13, 0.76];
/** tangan berhenti di bawah-depan mulut (tidak menutupi wajah); sendok yang menjangkau bibir (lihat onMertua) */
const SPOON_MOUTH: V3 = [MERTUA_FACE[0] - 0.1, 1.38, MERTUA_FACE[2] + 0.21];
const SLAM_UP: V3 = [0.26, TABLE_TOP + 0.5, 0.84];
const SLAM_DOWN: V3 = [0.2, TABLE_TOP + 0.05, 0.86];
/** permen disodorkan biru di atas tengah meja */
const CANDY_OFFER: V3 = [-0.12, TABLE_TOP + 0.22, 0.8];
/** pegangan tangan haru: titik temu di atas meja */
const CLASP: V3 = [0, TABLE_TOP + 0.38, 0.66];
/** mertua berdiri menunjuk biru */
const POINT_AT: V3 = [0.25, 1.55, 0.95];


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

/** dua tokoh terlihat utuh dari depan (lebar) */
const WIDE = shot([0, 1.6, 5.2], [0, 1.15, 0.6]);
/** pembuka: dari dalam uap sop (mangkuk masih di sisi biru) */
const INTRO_FROM = shot([BOWL_FROM[0] + 0.05, TABLE_TOP + 0.22, BOWL_FROM[2] + 0.45], [BOWL_FROM[0], TABLE_TOP + 0.12, BOWL_FROM[2] - 1]);
/** setengah badan dari depan, meja di tengah */
const TWO_SHOT = shot([0.05, 1.55, 4.0], [0.05, 1.3, 0.6]);
/** dari balik bahu biru → wajah mertua */
const AT_MERTUA = shot([-1.45, 1.72, 1.45], [0.36, 1.42, 0.66]);
/** dari balik bahu mertua → wajah biru */
const AT_BIRU = shot([1.45, 1.72, 1.45], [-0.36, 1.42, 0.54]);
const BIRU_TIGHT = shot([1.05, 1.64, 1.15], [-0.4, 1.5, 0.52]);
const MERTUA_TIGHT = shot([-1.05, 1.64, 1.2], [0.4, 1.5, 0.66]);
/** garam: rendah dari depan, mangkuk + tangan + wajah menangis biru */
const SALT_SHOT = shot([-0.3, 1.5, 2.95], [-0.26, 1.25, 0.68]);
/** bersin: semprotan melintas dari kanan ke kiri layar */
const SNEEZE_SHOT = shot([0.0, 1.55, 4.1], [0.0, 1.3, 0.62]);
/** cliffhanger 2: sudut rendah ke mertua yang berdiri */
const MERTUA_LOW = shot([-0.45, 1.0, 2.2], [0.75, 1.5, 0.85]);
/** sop jahe: dekat mangkuk, uap memenuhi layar */
const GINGER_SHOT = shot([0.0, 1.32, 1.75], [0.06, 1.05, 0.7]);
/** komen: biru menoleh ke kamera */
const KOMEN_SHOT = shot([-0.5, 1.6, 2.7], [-0.5, 1.38, 0.6]);

type Shot = { a: number; b: number; pose: (u: number) => Pose; roll?: number };
/** dorongan kecil kamera di tiap "ha..." */
const haPush = (t: number) => BEATS.ha.reduce((m, at, i) => m + pr(t, at, 0.18, EASE.out) * (0.1 + i * 0.08), 0);

const SHOTS: Shot[] = [
  // babak 1
  { a: DRAMA.INTRO, b: BEATS.taste - 0.05, pose: (u) => pushed(WIDE, 0.06 * u) },
  { a: BEATS.taste - 0.05, b: BEATS.sip + 0.1, pose: (u) => pushed(TWO_SHOT, 0.12 * u), roll: -0.03 },
  { a: BEATS.sip + 0.1, b: DRAMA.D1_END + 0.2, pose: (u) => pushed(AT_MERTUA, 0.32 * EASE.inOut(u)), roll: -0.09 },
  { a: DRAMA.D1_END + 0.2, b: BEATS.salt + 1.1, pose: (u) => pushed(SALT_SHOT, 0.12 * u), roll: 0.05 },
  { a: BEATS.salt + 1.1, b: DRAMA.D2_END + 0.1, pose: (u) => pushed(AT_BIRU, 0.3 * EASE.inOut(u)), roll: 0.09 },
  { a: DRAMA.D2_END + 0.1, b: BEATS.sneeze - 0.04, pose: (u) => pushed(MERTUA_TIGHT, 0.05 * u), roll: -0.06 },
  { a: BEATS.sneeze - 0.04, b: BEATS.scratch, pose: (u) => pushed(SNEEZE_SHOT, 0.08 * u) },
  // deadpan: diam total, tanpa miring
  { a: BEATS.scratch, b: DRAMA.D3_END + 0.1, pose: () => BIRU_TIGHT },
  { a: DRAMA.D3_END + 0.1, b: S("p1"), pose: (u) => pushed(MERTUA_TIGHT, 0.2 + 0.25 * EASE.out(u)), roll: 0.1 },
  // babak 2
  { a: S("p1"), b: BEATS.eat - 0.5, pose: (u) => pushed(TWO_SHOT, 0.15 * u), roll: 0.02 },
  { a: BEATS.eat - 0.5, b: DRAMA.D6_END + 0.2, pose: (u) => pushed(MERTUA_TIGHT, 0.1 + 0.3 * EASE.inOut(u)), roll: -0.05 },
  { a: DRAMA.D6_END + 0.2, b: S("p2"), pose: (u) => pushed(AT_BIRU, 0.15 + 0.15 * u), roll: 0.06 },
  { a: S("p2"), b: BEATS.rest - 0.1, pose: (u) => pushed(AT_BIRU, 0.25 * u), roll: -0.04 },
  { a: BEATS.rest - 0.1, b: DRAMA.D9 - 0.05, pose: (u) => pushed(AT_MERTUA, 0.2 * u), roll: 0.05 },
  { a: DRAMA.D9 - 0.05, b: S("p3"), pose: (u) => pushed(MERTUA_LOW, 0.3 * EASE.in(u)), roll: -0.1 },
  // babak 3
  { a: S("p3"), b: BEATS.throat - 0.1, pose: (u) => pushed(TWO_SHOT, 0.05 + 0.12 * u), roll: 0.02 },
  { a: BEATS.throat - 0.1, b: S("tips"), pose: (u) => pushed(AT_BIRU, 0.1 + 0.2 * u), roll: 0.04 },
  { a: S("tips"), b: BEATS.warm + 0.4, pose: (u) => pushed(GINGER_SHOT, 0.1 * u) },
  { a: BEATS.warm + 0.4, b: BEATS.sniff - 0.1, pose: (u) => pushed(AT_BIRU, 0.3 + 0.1 * u), roll: -0.03 },
  { a: BEATS.sniff - 0.1, b: DRAMA.D12_END + 0.1, pose: (u) => pushed(MERTUA_TIGHT, 0.3 * EASE.inOut(u)), roll: -0.05 },
  { a: DRAMA.D12_END + 0.1, b: BEATS.whisper - 0.1, pose: (u) => pushed(TWO_SHOT, 0.1 + 0.12 * u) },
  { a: BEATS.whisper - 0.1, b: BEATS.slump, pose: (u) => pushed(MERTUA_TIGHT, 0.3 + 0.1 * u), roll: 0.06 },
  { a: BEATS.slump, b: S("komen"), pose: (u) => pushed(AT_BIRU, 0.05 * u), roll: 0.04 },
  { a: S("komen"), b: END("komen") + 2, pose: (u) => pushed(KOMEN_SHOT, 0.08 * u) },
];

const PATTERN = [1, -0.8, 0.6, -0.4, 0.2];
const SHAKES = [
  { at: BEATS.slam, amp: 0.045 },
  { at: BEATS.sneeze, amp: 0.05 },
  { at: BEATS.deny, amp: 0.035 },
  { at: BEATS.cliff, amp: 0.05 },
];
const shakeAt = (t: number) =>
  SHAKES.reduce((acc, s) => {
    const dt = t - s.at;
    return dt < 0 || dt >= 0.3 ? acc : acc + s.amp * (1 - dt / 0.3) * PATTERN[Math.floor(dt / 0.06)];
  }, 0);

/** pose kamera + roll pada waktu scene `tw` */
const camAt = (tw: number): { pose: Pose; roll: number } => {
  let pose = WIDE;
  let roll = 0;
  if (tw < DRAMA.INTRO) pose = lerpPose(INTRO_FROM, WIDE, EASE.inOut(Math.min(1, tw / DRAMA.INTRO)));
  for (const s of SHOTS) {
    if (tw >= s.a && tw < s.b) {
      pose = s.pose((tw - s.a) / (s.b - s.a));
      roll = s.roll ?? 0;
    }
  }
  if (tw >= DRAMA.D2_END + 0.1 && tw < BEATS.sneeze - 0.04) pose = pushed(pose, haPush(tw));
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

/** titik zoom dracin: mertua saat mencicipi & membentak, lalu biru */
export const faceScreen = (t: number) => toScreen(t, t < DRAMA.D1_END + 0.2 ? MERTUA_FACE : BIRU_FACE_HOOK);
export const mertuaScreen = (t: number) => toScreen(t, t >= BEATS.cliff - 0.6 && t < S("p3") ? [MERTUA_STAND[0] - 0.1, 1.95, MERTUA_STAND[2]] : MERTUA_FACE);
export const mertuaNoseScreen = (t: number) => toScreen(t, MERTUA_NOSE);
export const biruScreen = (t: number) => toScreen(t, BIRU_FACE_HOOK);
export const bowlScreen = (t: number) => toScreen(t, [BOWL[0], TABLE_TOP + 0.1, BOWL[2]]);
export const spoonScreen = (t: number) => toScreen(t, SLAM_DOWN);
export const claspScreen = (t: number) => toScreen(t, CLASP);

/* ------------------------------ bicara ------------------------------ */

/** mulut buka-tutup per kata klip (diam di jeda) */
const talk = (clip: VoClip | undefined, t0: number, t: number) =>
  clip
    ? clip.words.reduce(
        (m, w) => (t < t0 + w.start || t > t0 + w.end ? m : Math.max(m, Math.sin(((t - t0 - w.start) / Math.max(0.05, w.end - w.start)) * Math.PI))),
        0,
      )
    : 0;
const dialogTalk = (who: "mertua" | "biru", t: number) =>
  DIALOG.filter((d) => d.who === who).reduce((m, d) => Math.max(m, talk(VO[d.id], d.at + VO_LEAD, t)), 0);

/* ------------------------------ ketukan tubuh (semua dalam waktu scene) ------------------------------ */

const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

/** babak 3: sop jahe menggantikan sop lama */
const isGinger = (t: number) => t >= S("tips");
/** mangkuk disodorkan biru (babak 1 & babak 3) */
const bowlAt = (t: number): V3 => lerp3(BOWL_FROM, BOWL, pr(t, (isGinger(t) ? BEATS.serve2 : BEATS.serve) + 0.1, 0.55, EASE.inOut));
const serveAt = (t: number) =>
  Math.max(hold(t, BEATS.serve - 0.15, BEATS.serve + 0.55, 0.2, 0.3), hold(t, BEATS.serve2 - 0.05, BEATS.serve2 + 0.6, 0.1, 0.3));
/** garam: biru mengangkat tempat garam ke atas mangkuk, membaliknya, lalu menaruh kembali */
const saltHoldAt = (t: number) => hold(t, BEATS.salt - 0.35, DRAMA.D2 + 0.3, 0.3, 0.3);
const pourAt = (t: number) => hold(t, BEATS.salt - 0.05, BEATS.salt + 1.0, 0.15, 0.2);
const POUR_A = BEATS.salt + 0.05;
const POUR_B = BEATS.salt + 0.95;
/** tumpukan garam di sop 0..1 */
const moundAt = (t: number) => pr(t, POUR_A + 0.1, POUR_B - POUR_A, (x) => x);
/** tangis sedih (babak 1) + air mata haru (babak 3, "ENAK!") */
const cryAt = (t: number) => Math.max(hold(t, BEATS.salt - 0.1, BEATS.taste2 + 0.2, 0.3, 0.15), 0.7 * hold(t, BEATS.enak + 0.2, BEATS.whisper, 0.3, 0.2));
const CRY_STARTS = [BEATS.salt, BEATS.enak + 0.2];
const sobAt = (t: number) =>
  t < BEATS.taste2 ? [0, 1, 2, 3, 4, 5].reduce((m, k) => m + punch(t, BEATS.cry + 0.2 + k * 0.4, 0.28), 0) : 0;
/** bersin: "ha..." (kepala menengadah makin tinggi) → HATCHIII (sentak ke depan) */
const windupAt = (t: number) =>
  t >= BEATS.sneeze ? 0 : Math.max(pr(t, BEATS.ha[0] - 0.05, 0.3) * 0.55, pr(t, BEATS.ha[1] - 0.05, 0.3)) * (1 - pr(t, BEATS.sneeze - 0.06, 0.06, EASE.in));
const sneezeAt = (t: number) => punch(t, BEATS.sneeze, 0.45);
const wetAt = (t: number) => hold(t, BEATS.sneeze + 0.14, S("p1"), 0.05, 0.1);
const deadpanAt = (t: number) => hold(t, BEATS.scratch, DRAMA.D3_END + 0.1, 0.06, 0.2);
/** ingus menjuntai sesudah bersin, tersedot hilang saat srooot */
const snotAt = (t: number) => pr(t, BEATS.sneeze + 0.2, 1.4, EASE.out) * (1 - pr(t, BEATS.sniff + 0.1, 0.3, EASE.in));
const lightningAt = (t: number) =>
  punch(t, BEATS.slam, 0.3) + 0.7 * punch(t, BEATS.slam + 0.2, 0.35) + punch(t, BEATS.cliff, 0.3) + 0.7 * punch(t, BEATS.cliff + 0.2, 0.35);

/** babak 2 */
const offerAt = (t: number) => hold(t, BEATS.offer - 0.1, BEATS.eat - 0.3, 0.35, 0.3);
const pinchAt = (t: number) => hold(t, BEATS.pinch, DRAMA.D7 + 0.6, 0.3, 0.35);
const chewAt = (t: number) => (t >= BEATS.eat + 0.1 && t < DRAMA.D6 ? Math.abs(strokes(t, BEATS.eat + 0.1, DRAMA.D6, 4)) : 0);
const smugAt = (t: number) => hold(t, BEATS.eat, DRAMA.D6 - 0.25, 0.2, 0.2);
const puzzledAt = (t: number) => hold(t, DRAMA.D6 - 0.25, S("p2") + 0.5, 0.2, 0.4);
const standAt = (t: number) => (t >= DRAMA.D9 - 0.3 && t < S("p3") ? 1 : 0);
const pointAt = (t: number) => hold(t, BEATS.cliff - 0.35, S("p3"), 0.2, 0.1);
/** babak 3 */
const sniffAt = (t: number) => hold(t, BEATS.sniff - 0.1, BEATS.sniff + 0.7, 0.25, 0.3);
const enakAt = (t: number) => hold(t, BEATS.enak - 0.05, BEATS.whisper, 0.12, 0.3);
const claspAt = (t: number) => hold(t, BEATS.hug, BEATS.whisper - 0.15, 0.35, 0.3);
const whisperAt = (t: number) => hold(t, BEATS.whisper - 0.15, BEATS.slump + 0.3, 0.25, 0.3);
const slumpAt = (t: number) => hold(t, BEATS.slump, S("komen"), 0.15, 0.25);
/** biru menyentuh hidungnya sendiri saat menjelaskan */
const biruNoseAt = (t: number) =>
  Math.max(hold(t, BEATS.nose - 0.25, BEATS.nose + 0.9, 0.2, 0.25), hold(t, BEATS.rest - 0.2, BEATS.rest + 0.9, 0.2, 0.25), hold(t, BEATS.aroma - 0.1, BEATS.throat + 0.4, 0.25, 0.25));

const BLINKS = [0.9, 3.2, 8.4, 19.6, 24.1, 29.5, 33.8, 40.2, 46.5, 52.9, 58.3, 63.7];
const blinkAt = (t: number) => (BLINKS.some((b) => Math.abs(t - b) < 0.05) ? 0.1 : 1);

/** angka semu deterministik 0..1 */
const rnd = (i: number, s = 1) => {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/* ------------------------------ air mata air terjun & tetes wajah (onPosed) ------------------------------ */

const TEAR = "#6fbfff";
const SOUP = "#e08a2c";
const SNOT = "#c9e59a";

const TearSide: React.FC<{ t: number; side: number; groupRef: React.RefObject<THREE.Group | null> }> = ({ t, side, groupRef }) => {
  const k = cryAt(t);
  const drops: React.ReactNode[] = [];
  if (k > 0.01) {
    // semburan ala anime: tetes menyembur ke samping-depan lalu jatuh
    for (let e = CRY_STARTS.filter((c) => c <= t).pop() ?? t; e < t; e += 0.035) {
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

/** kuah sop menetes dari dagu biru setelah kena semprot bersin */
const ChinDrips: React.FC<{ t: number; groupRef: React.RefObject<THREE.Group | null> }> = ({ t, groupRef }) => {
  const k = wetAt(t);
  const drops: React.ReactNode[] = [];
  if (k > 0.01) {
    for (let e = BEATS.sneeze + 0.3; e < t; e += 0.16) {
      const age = t - e;
      if (age > 0.4) continue;
      drops.push(
        <mesh key={e.toFixed(2)} position={[(rnd(e * 10) - 0.5) * 0.05, -4.9 * age * age, 0.02]} scale={[1, 1.4, 1]}>
          <sphereGeometry args={[0.012, 8, 8]} />
          <meshStandardMaterial color={SOUP} transparent opacity={0.85 * k} />
        </mesh>,
      );
    }
  }
  return (
    <group ref={groupRef}>
      {/* noda kuah di pipi & dagu */}
      {k > 0.01 && (
        <>
          {[
            [-0.07, 0.05, 0.03, 0.022],
            [0.06, 0.09, 0.03, 0.016],
            [0.0, 0.0, 0.035, 0.026],
          ].map(([x, y, z, r], i) => (
            <mesh key={i} position={[x, y, z]} scale={[1.3 * k, 0.9 * k, 0.4]}>
              <sphereGeometry args={[r, 10, 8]} />
              <meshStandardMaterial color={SOUP} roughness={0.3} />
            </mesh>
          ))}
        </>
      )}
      {drops}
    </group>
  );
};

/** hidung merah mertua + ingus menjuntai setelah bersin (diposisikan ke hidung lewat onPosed) */
const RedNose: React.FC<{ t: number; groupRef: React.RefObject<THREE.Group | null> }> = ({ t, groupRef }) => {
  const snot = snotAt(t);
  const len = 0.13 * snot;
  return (
    <group ref={groupRef}>
      <mesh scale={1 + punch(t, BEATS.sneeze, 0.3) * 0.25}>
        <sphereGeometry args={[0.045, 18, 14]} />
        <meshStandardMaterial color="#e8343c" emissive="#a0141c" emissiveIntensity={0.35} roughness={0.35} />
      </mesh>
      {snot > 0.01 && (
        <group position={[0.012, -0.03, 0.02]}>
          <mesh position={[0, -len / 2, 0]}>
            <capsuleGeometry args={[0.011, Math.max(0.001, len), 4, 10]} />
            <meshStandardMaterial color={SNOT} transparent opacity={0.85} roughness={0.15} />
          </mesh>
          <mesh position={[0, -len - 0.008, 0]} scale={0.6 + 0.6 * snot}>
            <sphereGeometry args={[0.018, 12, 10]} />
            <meshStandardMaterial color={SNOT} transparent opacity={0.85} roughness={0.15} />
          </mesh>
        </group>
      )}
    </group>
  );
};

/* ------------------------------ efek lebay ------------------------------ */

/** uap sop: gumpalan tipis naik dari mangkuk (berhenti saat freeze karena ikut waktu scene) */
const Steam: React.FC<{ t: number }> = ({ t }) => {
  const b = bowlAt(t);
  const g = isGinger(t) ? 1.25 : 1;
  const puffs: React.ReactNode[] = [];
  for (let k = 0; k < (isGinger(t) ? 18 : 14); k++) {
    const age = (t + k * 0.13) % 1.8;
    const e = t - age;
    if (e < -0.5) continue;
    const u = age / 1.8;
    puffs.push(
      <mesh key={k} position={[b[0] + (rnd(k, 21) - 0.5) * 0.06 + u * 0.03, TABLE_TOP + 0.1 + u * 0.3 * g, b[2] + (rnd(k, 22) - 0.5) * 0.06]} scale={(0.012 + u * 0.025) * g}>
        <sphereGeometry args={[1, 10, 8]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.2 * Math.sin(Math.PI * u)} depthWrite={false} />
      </mesh>,
    );
  }
  return <>{puffs}</>;
};

/** butiran garam mengucur dari tempat garam ke mangkuk (slow-mo membuatnya terlihat butir per butir) */
const SaltStream: React.FC<{ t: number }> = ({ t }) => {
  if (t < POUR_A || t > POUR_B + 0.4) return null;
  const from: V3 = [SALT_POUR[0] + 0.05, SALT_POUR[1] - 0.12, SALT_POUR[2]];
  const fall = from[1] - (TABLE_TOP + 0.07);
  const tf = Math.sqrt((2 * fall) / 9.8);
  const grains: React.ReactNode[] = [];
  for (let e = POUR_A; e < Math.min(t, POUR_B); e += 0.006) {
    const age = t - e;
    if (age > tf) continue;
    const i = Math.round(e * 1000);
    grains.push(
      <mesh key={i} position={[from[0] + (rnd(i, 23) - 0.5) * 0.025 + age * 0.06, from[1] - 4.9 * age * age, from[2] + (rnd(i, 24) - 0.5) * 0.025]}>
        <boxGeometry args={[0.008, 0.008, 0.008]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>,
    );
  }
  return <>{grains}</>;
};

/** HATCHIII: semprotan dari hidung ke wajah biru + kuah sop muncrat dari mangkuk (waktu scene → slow-mo) */
const SneezeSpray: React.FC<{ t: number }> = ({ t }) => {
  const s = BEATS.sneeze;
  if (t < s || t > s + 1.2) return null;
  const from = new THREE.Vector3(...MERTUA_NOSE);
  const to = new THREE.Vector3(BIRU_FACE_HOOK[0] + 0.1, BIRU_FACE_HOOK[1], BIRU_FACE_HOOK[2] + 0.04);
  const out: React.ReactNode[] = [];
  // semprotan (kabut bintik)
  for (let i = 0; i < 46; i++) {
    const e = s + rnd(i, 30) * 0.06;
    const u = (t - e) / 0.16;
    if (u < 0) continue;
    const j = [rnd(i, 31) - 0.5, rnd(i, 32) - 0.5, rnd(i, 33) - 0.5];
    let p: THREE.Vector3;
    let op = 0.8;
    if (u < 1) {
      p = from.clone().lerp(to, u).add(new THREE.Vector3(0, j[1] * 0.12 * u, j[2] * 0.2 * u));
    } else {
      const dt = t - e - 0.16;
      p = to.clone().add(new THREE.Vector3(-0.2 * dt + j[0] * 0.3 * dt, j[1] * 0.12 - 4.9 * dt * dt, j[2] * 0.3));
      op = 0.8 * Math.max(0, 1 - dt / 0.5);
    }
    out.push(
      <mesh key={`m${i}`} position={p} scale={0.5 + rnd(i, 34)}>
        <sphereGeometry args={[0.011, 8, 6]} />
        <meshBasicMaterial color={i % 4 ? "#e9f4ff" : SNOT} transparent opacity={op} />
      </mesh>,
    );
  }
  // kuah sop melompat dari mangkuk
  for (let i = 0; i < 40; i++) {
    const dt = t - s - 0.04;
    if (dt < 0) continue;
    const ang = rnd(i, 35) * Math.PI * 2;
    const vh = 0.25 + rnd(i, 36) * 0.5;
    const vy = 1.2 + rnd(i, 37) * 1.1;
    // condong ke arah biru (−x)
    const vx = Math.cos(ang) * vh - 0.35;
    const y = TABLE_TOP + 0.08 + vy * dt - 4.9 * dt * dt;
    if (y < TABLE_TOP + 0.01) continue;
    out.push(
      <mesh key={`s${i}`} position={[BOWL[0] + vx * dt, y, BOWL[2] + Math.sin(ang) * vh * dt]} scale={0.6 + rnd(i, 38) * 0.9}>
        <sphereGeometry args={[0.017, 10, 8]} />
        <meshBasicMaterial color={SOUP} transparent opacity={0.85} />
      </mesh>,
    );
  }
  return <>{out}</>;
};

/** tisu beterbangan dari kotak saat bersin, melayang jatuh ke meja/lantai lalu diam */
const Tissues: React.FC<{ t: number }> = ({ t }) => {
  if (t < BEATS.sneeze) return null;
  const y0 = TABLE_TOP + 0.14;
  const G = 1.3;
  return (
    <>
      {Array.from({ length: 12 }).map((_, i) => {
        const ang = Math.PI * (0.55 + rnd(i, 40) * 0.9);
        const vh = 0.2 + rnd(i, 41) * 0.35;
        const vy = 1.4 + rnd(i, 42) * 0.8;
        const land = (g: number) => (vy + Math.sqrt(vy * vy + 2 * G * (y0 - g))) / G;
        const tTable = land(TABLE_TOP + 0.01);
        const xAt = (s: number) => TISSUE_BOX[0] + Math.cos(ang) * vh * s;
        const zAt = (s: number) => TISSUE_BOX[2] + Math.sin(ang) * vh * s * 0.6;
        const onTable = Math.hypot(xAt(tTable) - TABLE[0], zAt(tTable) - TABLE[2]) < TABLE_R;
        const tl = onTable ? tTable : land(0.01);
        const dt = Math.min(t - BEATS.sneeze, tl);
        const landed = t - BEATS.sneeze >= tl;
        const flutter = Math.sin(dt * 8 + i) * 0.06 * Math.min(1, dt * 3);
        const spin = (rnd(i, 43) - 0.5) * 10;
        const rot: V3 = landed ? [-HALF_PI, 0, ang + spin * tl * 0.2] : [spin * dt, ang + dt * 2.5, spin * 0.5 * dt];
        return (
          <mesh key={i} position={[xAt(dt) + flutter, y0 + vy * dt - G * dt * dt, zAt(dt)]} rotation={rot}>
            <planeGeometry args={[0.15, 0.15]} />
            <meshStandardMaterial color="#fbfbff" side={THREE.DoubleSide} roughness={0.9} />
          </mesh>
        );
      })}
    </>
  );
};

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

const BIRU_WARDROBE: Wardrobe = { hair: "comma", outfit: "chef", accessories: ["chef_hat"] };
const BIRU_COLORS = { hair: "#3b2416", pants: "#2b2b30", shoes: "#141414" };
const MERTUA_WARDROBE: Wardrobe = { hair: "curly", outfit: "jacket", accessories: ["glasses_round"] };
const MERTUA_COLORS = { shirt: "#6b3fa0", hair: "#b8b2ad", pants: "#3a2850", shoes: "#2a1a2e" };

const biruFace = (t: number): FaceState => {
  const cry = cryAt(t);
  const wet = wetAt(t);
  const hit = hold(t, BEATS.sneeze + 0.14, BEATS.sneeze + 0.8, 0.03, 0.15);
  const dead = deadpanAt(t);
  const nervous = hold(t, BEATS.serve, BEATS.slam, 0.3, 0.1);
  const tense = hold(t, BEATS.sip + 0.1, BEATS.slam + 0.1, 0.2, 0.1);
  const shock = Math.max(punch(t, BEATS.slam, 0.6), punch(t, BEATS.deny, 0.6), punch(t, BEATS.cliff, 0.7));
  const cliff = hold(t, BEATS.cliff, S("p3"), 0.1, 0.1);
  const confident = Math.max(hold(t, BEATS.offer, S("p3") - 1.5, 0.3, 0.3), hold(t, S("p3"), BEATS.whisper, 0.3, 0.2));
  const joy = enakAt(t);
  const slump = slumpAt(t);
  const komen = hold(t, S("komen"), END("komen"), 0.3, 0.2);
  const sadK = Math.max(cry * (joy > 0.1 ? 0.3 : 1), tense * 0.5, t >= BEATS.taste2 && t < BEATS.sneeze ? 0.45 : 0, slump);
  const base: FaceState = {
    eyeOpen: hit > 0.5 ? 0.05 : dead > 0.5 ? 0.5 : slump > 0.5 ? 0.3 : joy > 0.5 ? 0.35 : blinkAt(t),
    sleepy: Math.max(dead * 0.8, slump * 0.5),
    sad: sadK,
    frown: Math.max(cry * (joy > 0.1 ? 0 : 0.8), dead * 0.15 + wet * 0.1, slump * 0.6),
    pain: hit * 0.6,
    surprise: Math.max(shock * 0.8, tense * 0.3, cliff * 0.6),
    shock: Math.max(shock * 0.7, cliff * 0.5),
    sweat: Math.max(tense, nervous * 0.5, cliff),
    blush: Math.max(0.3, cry * 0.7),
    smile: dead > 0.01 || slump > 0.1 || (cry > 0.01 && joy < 0.1) || cliff > 0.1 ? 0 : Math.max(nervous * 0.6, confident * 0.55, joy, komen * 0.8),
    open: Math.max(cry * (joy > 0.1 ? 0 : 0.35), shock * 0.5, cliff * 0.4),
  };
  return { ...base, open: Math.max(base.open ?? 0, dialogTalk("biru", t) * (dead > 0.5 ? 0.35 : 0.55)) };
};

const SiBiru: React.FC<{ t: number; onPosed: Posed }> = ({ t, onPosed }) => {
  const sob = sobAt(t);
  const knock = punch(t, BEATS.sneeze + 0.14, 0.55);
  const flinch = Math.max(punch(t, BEATS.slam, 0.4), punch(t, BEATS.deny, 0.4), punch(t, BEATS.cliff, 0.5));
  const tastesNod = BEATS.tastes.reduce((m, at) => m + punch(t, at, 0.22), 0);
  const slump = slumpAt(t);
  const clasp = claspAt(t);
  const komen = hold(t, S("komen"), END("komen") + 2, 0.35, 0.1);
  const wave = hold(t, BEATS.teamB, END("komen") - 0.1, 0.3, 0.3);
  const point = hold(t, BEATS.teamA - 0.25, BEATS.teamB - 0.1, 0.2, 0.2);

  const bones: BoneOverride = {
    spine_01: [-knock * 0.14 - flinch * 0.1 + sob * 0.04 + slump * 0.35 + clasp * 0.18, 0, 0],
    // sesenggukan: dada & bahu tersentak
    spine_02: [sob * 0.08 + slump * 0.15, 0, 0],
    clavicle_l: [0, 0, sob * 0.12 - slump * 0.15],
    clavicle_r: [0, 0, -sob * 0.12 + slump * 0.15],
    // kena semprot: kepala terlempar; menjelaskan: mengangguk tiap rasa; lemas: tertunduk; komen: menoleh ke kamera
    Head: [sob * 0.06 - knock * 0.4 - flinch * 0.12 + tastesNod * 0.12 + slump * 0.35, knock * 0.2 - komen * 0.55 - point * 0.15, 0],
    upperarm_l: [0, 0, wave * 1.75],
    lowerarm_l: [-wave * 1.05, 0, 0],
    ...(point > 0.01 ? { upperarm_r: [point * 0.95, 0, -point * 0.55], lowerarm_r: [point * 0.15, 0, 0] } : {}),
  };
  // tangan kanan (sisi kamera): sodorkan mangkuk → tuang garam → sodorkan permen → sentuh hidung → pegangan tangan
  let reach: ReachSpec | undefined;
  const serve = serveAt(t);
  const salt = saltHoldAt(t);
  const offer = offerAt(t);
  const nose = biruNoseAt(t);
  if (clasp > 0.01) {
    reach = { r: { to: [CLASP[0] - 0.05, CLASP[1], CLASP[2] + 0.06], w: clasp }, l: { to: [CLASP[0] - 0.05, CLASP[1], CLASP[2] - 0.06], w: clasp } };
  } else if (salt > 0.01) {
    const lift = pr(t, BEATS.salt - 0.35, 0.3, EASE.inOut);
    reach = { r: { to: lerp3([SALT_REST[0], TABLE_TOP + 0.1, SALT_REST[2]], SALT_POUR, lift), w: salt } };
  } else if (offer > 0.01) {
    reach = { r: { to: CANDY_OFFER, w: offer } };
  } else if (serve > 0.01) {
    const b = bowlAt(t);
    reach = { r: { to: [Math.min(b[0], -0.08) - 0.06, TABLE_TOP + 0.08, b[2] + 0.04], w: serve } };
  } else if (nose > 0.01) {
    reach = { r: { to: "nose", w: nose } };
  }
  return (
    <Character3D
      look="cartoon"
      face={biruFace(t)}
      wardrobe={BIRU_WARDROBE}
      colors={BIRU_COLORS}
      t={t}
      clips={[{ clip: "Sitting_Idle_Loop", at: 0 }]}
      bones={bones}
      reach={reach}
      position={BIRU_SEAT}
      rotationY={HALF_PI}
      scale={KID}
      onPosed={onPosed}
    />
  );
};

/** target tangan kiri mertua (sendok / permen / gebrak / tunjuk) */
const leftTarget = (t: number): V3 => {
  if (t >= BEATS.sip2 - 0.6) {
    const up = pr(t, BEATS.sip2 - 0.3, 0.4, EASE.inOut) - pr(t, BEATS.enak - 0.1, 0.3, EASE.inOut);
    return lerp3(SPOON_BOWL, SPOON_MOUTH, up);
  }
  if (t >= BEATS.cliff - 0.6) return POINT_AT;
  if (t >= BEATS.eat - 0.6) {
    const take = lerp3([0.3, TABLE_TOP + 0.15, 0.85], [0.02, CANDY_OFFER[1], CANDY_OFFER[2]], pr(t, BEATS.eat - 0.6, 0.25, EASE.out));
    return lerp3(take, SPOON_MOUTH, pr(t, BEATS.eat - 0.3, 0.3, EASE.inOut));
  }
  if (t >= BEATS.deny - 0.45 && t < S("p1")) {
    const raise = lerp3(SPOON_BOWL, SLAM_UP, pr(t, BEATS.deny - 0.45, 0.25, EASE.out));
    return lerp3(raise, SLAM_DOWN, pr(t, BEATS.deny - 0.12, 0.12, EASE.in));
  }
  if (t >= BEATS.taste2 - 0.3) {
    const up = pr(t, BEATS.taste2 + 0.05, 0.4, EASE.inOut) - pr(t, BEATS.ha[0] - 0.15, 0.25, EASE.inOut);
    return lerp3(SPOON_BOWL, SPOON_MOUTH, up);
  }
  if (t >= BEATS.slam - 0.45) {
    const raise = lerp3(SPOON_MOUTH, SLAM_UP, pr(t, BEATS.slam - 0.45, 0.28, EASE.out));
    return lerp3(raise, SLAM_DOWN, pr(t, BEATS.slam - 0.12, 0.12, EASE.in));
  }
  const up = pr(t, BEATS.taste + 0.15, BEATS.sip - BEATS.taste - 0.15, EASE.inOut);
  return lerp3(SPOON_BOWL, SPOON_MOUTH, up);
};
const leftHoldAt = (t: number) =>
  Math.max(
    hold(t, BEATS.taste - 0.3, BEATS.slam + 0.45, 0.25, 0.35),
    hold(t, BEATS.taste2 - 0.3, BEATS.ha[0] + 0.1, 0.25, 0.3),
    hold(t, BEATS.deny - 0.5, BEATS.deny + 0.45, 0.2, 0.35),
    hold(t, BEATS.eat - 0.65, BEATS.eat + 0.35, 0.2, 0.3),
    pointAt(t),
    hold(t, BEATS.sip2 - 0.6, BEATS.enak + 0.25, 0.25, 0.3),
  );
/** sendok di tangan: cicip 1, cicip 2, seruput sop jahe */
const spoonInHand = (t: number) =>
  (t >= BEATS.taste - 0.3 && t < BEATS.sneeze + 0.02) || (t >= BEATS.sip2 - 0.5 && t < BEATS.enak + 0.3);

const Mertua: React.FC<{ t: number; onPosed: Posed }> = ({ t, onPosed }) => {
  const savor = hold(t, BEATS.sip - 0.05, BEATS.sip + 0.55, 0.15, 0.2);
  const fume = hold(t, BEATS.sip + 0.55, DRAMA.D1_END + 0.2, 0.3, 0.4);
  const slam = Math.max(punch(t, BEATS.slam, 0.5), punch(t, BEATS.deny, 0.5));
  const blank = hold(t, BEATS.taste2 + 0.4, BEATS.ha[0], 0.2, 0.1);
  const wind = windupAt(t);
  const sneeze = sneezeAt(t);
  const stun = hold(t, DRAMA.D3_END - 0.1, BEATS.deny - 0.3, 0.12, 0.15);
  const proud = hold(t, BEATS.tajam - 0.2, S("p1") + 0.3, 0.2, 0.3);
  const smug = smugAt(t);
  const puzzled = puzzledAt(t);
  const listen = hold(t, S("p2") + 0.4, DRAMA.D9 - 0.2, 0.3, 0.2);
  const cliff = hold(t, DRAMA.D9 - 0.2, S("p3"), 0.2, 0.1);
  const sniff = sniffAt(t);
  const enak = enakAt(t);
  const clasp = claspAt(t);
  const whisper = whisperAt(t);
  const face: FaceState = {
    eyeOpen:
      sneeze > 0.2
        ? 0.05
        : wind > 0.2
          ? 0.45 - wind * 0.3
          : savor > 0.5 || smug > 0.5 || sniff > 0.5
            ? 0.15
            : proud > 0.5
              ? 0.4
              : stun > 0.5 || puzzled > 0.5 || enak > 0.5
                ? 1
                : whisper > 0.5
                  ? 0.55
                  : blink2(t),
    angry: Math.max(fume * 0.6, slam, hold(t, DRAMA.D2, BEATS.taste2, 0.3, 0.3) * 0.35, proud * 0.4, cliff),
    smile: Math.max(savor * 0.2, smug * 0.7, proud * 0.3, enak, clasp * 0.8),
    sleepy: Math.max(blank * 0.5, whisper * 0.5),
    sad: puzzled * 0.6,
    frown: puzzled * 0.5,
    surprise: Math.max(wind * 0.8, stun, puzzled * 0.7, listen * 0.5, enak * 0.6),
    shock: Math.max(stun, punch(t, BEATS.block, 0.6) * 0.7),
    open: Math.max(stun * 0.9, wind * 0.6, sneeze, chewAt(t) * 0.45, dialogTalk("mertua", t) * 0.6),
    blush: 0.55 + enak * 0.3,
    pupil: enak > 0.5 ? 1.35 : 1 - stun * 0.35,
  };
  const shake = wobble(t, BEATS.deny, 0.25, 0.6, 12);
  const bones: BoneOverride = {
    spine_01: [slam * 0.14 - wind * 0.12 + sneeze * 0.3 - stun * 0.06 - proud * 0.08 + sniff * 0.3 + clasp * 0.18 + whisper * 0.2, 0, 0],
    // ha... menengadah, HATCHIII menyentak; sombong: dagu naik; bingung: kepala miring; srooot: menunduk ke mangkuk
    Head: [slam * 0.1 - wind * 0.32 + sneeze * 0.55 - stun * 0.05 - proud * 0.2 + sniff * 0.25, shake, puzzled * 0.22 - smug * 0.08],
  };
  const w = leftHoldAt(t);
  const pinch = pinchAt(t);
  let reach: ReachSpec | undefined;
  if (clasp > 0.01) {
    reach = { l: { to: [CLASP[0] + 0.05, CLASP[1], CLASP[2] + 0.06], w: clasp }, r: { to: [CLASP[0] + 0.05, CLASP[1], CLASP[2] - 0.06], w: clasp } };
  } else {
    reach = {
      ...(w > 0.01 ? { l: { to: leftTarget(t), w } } : {}),
      // tangan kanan: jepit hidung (ujian permen) / tutup mulut saat berbisik
      ...(pinch > 0.01 ? { r: { to: "nose" as const, w: pinch } } : whisper > 0.01 ? { r: { to: "cheekR" as const, w: whisper } } : {}),
    };
  }
  const standing = standAt(t) > 0;
  return (
    <Character3D
      look="cartoon"
      face={face}
      wardrobe={MERTUA_WARDROBE}
      colors={MERTUA_COLORS}
      t={t + 0.6}
      clips={[
        { clip: "Sitting_Idle_Loop", at: 0 },
        { clip: "Sitting_Talking_Loop", at: DRAMA.D1, fade: 0.25 },
        { clip: "Sitting_Idle_Loop", at: DRAMA.D1_END, fade: 0.3 },
        { clip: "Idle_Loop", at: DRAMA.D9 - 0.3, fade: 0.2 },
        { clip: "Sitting_Idle_Loop", at: S("p3"), fade: 0 },
      ]}
      bones={bones}
      reach={reach}
      position={standing ? MERTUA_STAND : MERTUA_SEAT}
      rotationY={-HALF_PI}
      scale={KID}
      onPosed={onPosed}
    />
  );
};
const blink2 = (t: number) => blinkAt(t + 0.4);

/** permen bungkus merah muda: di tangan biru saat disodorkan, lalu di tangan mertua sampai masuk mulut */
const Candy: React.FC<{ t: number; groupRef: React.RefObject<THREE.Group | null> }> = ({ t, groupRef }) => (
  <group ref={groupRef} visible={t >= BEATS.offer && t < BEATS.eat - 0.08}>
    <group position={[0, 0.05, 0]} rotation={[0, 0, 0.4]}>
      <mesh scale={[1.4, 1, 1]}>
        <sphereGeometry args={[0.03, 14, 10]} />
        <meshStandardMaterial color="#ff7eb6" roughness={0.3} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.058, 0, 0]} rotation={[0, 0, s * HALF_PI]}>
          <coneGeometry args={[0.022, 0.04, 10]} />
          <meshStandardMaterial color="#ffd0e6" roughness={0.4} />
        </mesh>
      ))}
    </group>
  </group>
);

/** sendok di tangan kiri mertua (diposisikan ke tangan lewat onPosed); setelah bersin terlempar ke meja */
const HandSpoon: React.FC<{ t: number; groupRef: React.RefObject<THREE.Group | null> }> = ({ t, groupRef }) => {
  return (
    <group ref={groupRef} visible={spoonInHand(t)}>
      {/* sendok sepanjang +Z lokal (diarahkan lookAt di onMertua): gagang di genggaman, cekungan keluar dari kepalan */}
      <mesh position={[0, 0, 0.1]} rotation={[HALF_PI, 0, 0]}>
        <cylinderGeometry args={[0.011, 0.011, 0.24, 8]} />
        <meshStandardMaterial color="#d8dde3" metalness={0.8} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.008, 0.24]} scale={[1, 0.4, 1.35]}>
        <sphereGeometry args={[0.04, 14, 10]} />
        <meshStandardMaterial color="#d8dde3" metalness={0.8} roughness={0.25} />
      </mesh>
    </group>
  );
};

/** tempat garam di tangan kanan biru saat dituang (onPosed), terbalik di atas mangkuk */
const HandSalt: React.FC<{ t: number; groupRef: React.RefObject<THREE.Group | null> }> = ({ t, groupRef }) => {
  const held = saltHoldAt(t) > 0.5;
  const tilt = pourAt(t) * 2.5;
  return (
    <group ref={groupRef} visible={held}>
      <group rotation={[0, 0, -tilt]} position={[0, 0.05, 0]}>
        <SaltShaker empty={t > POUR_B} />
      </group>
    </group>
  );
};

const SaltShaker: React.FC<{ empty?: boolean }> = ({ empty }) => (
  <group>
    <mesh position={[0, 0.045, 0]}>
      <cylinderGeometry args={[0.03, 0.034, 0.09, 16]} />
      <meshStandardMaterial color="#e8f2ff" transparent opacity={0.55} roughness={0.1} />
    </mesh>
    {!empty && (
      <mesh position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.027, 0.03, 0.055, 16]} />
        <meshStandardMaterial color="#ffffff" roughness={0.9} />
      </mesh>
    )}
    <mesh position={[0, 0.1, 0]}>
      <sphereGeometry args={[0.031, 16, 8, 0, Math.PI * 2, 0, HALF_PI]} />
      <meshStandardMaterial color="#c9ced6" metalness={0.8} roughness={0.25} />
    </mesh>
  </group>
);

/* ------------------------------ set ruang makan ------------------------------ */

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

const Chair: React.FC<{ seat: V3; rot: number }> = ({ seat, rot }) => (
  <group position={seat} rotation={[0, rot, 0]}>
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
);

const DiningTable: React.FC<{ t: number }> = ({ t }) => {
  const b = bowlAt(t);
  // banting sendok & bersin: piring/mangkuk melonjak
  const rattle = wobble(t, BEATS.slam, 0.02, 0.5, 30) + wobble(t, BEATS.sneeze, 0.016, 0.6, 30);
  const hop = punch(t, BEATS.slam, 0.25) * 0.05 + punch(t, BEATS.sneeze, 0.3) * 0.04;
  const mound = moundAt(t);
  const saltOnTable = saltHoldAt(t) <= 0.5;
  const ginger = isGinger(t);
  const soupLevel = ginger ? 1 : 1 - punch(t, BEATS.sneeze + 0.05, 0.5) * 0.4 - (t > BEATS.sneeze + 0.3 ? 0.35 : 0);
  return (
    <group>
      <group position={TABLE}>
        {/* taplak putih jatuh sampai lantai */}
        <mesh position={[0, TABLE_TOP / 2, 0]}>
          <cylinderGeometry args={[TABLE_R, TABLE_R + 0.06, TABLE_TOP, 40]} />
          <meshStandardMaterial color="#f4efe6" roughness={0.9} />
        </mesh>
        {/* stiker handle di taplak depan (anti re-upload) */}
        <HandleDecal position={[0, 0.42, TABLE_R + 0.045]} rotation={[-0.07, 0, 0]} width={0.42} />
        {/* piring biru (jauh) */}
        <mesh position={[-0.22, TABLE_TOP + 0.01, -0.08]}>
          <cylinderGeometry args={[0.09, 0.075, 0.02, 28]} />
          <meshStandardMaterial color="#ffffff" roughness={0.3} />
        </mesh>
        {/* kotak tisu mertua */}
        <group position={[TISSUE_BOX[0], TABLE_TOP + 0.05 + punch(t, BEATS.sneeze, 0.3) * 0.06, TISSUE_BOX[2] - TABLE[2]]} rotation={[0, -0.3, 0]}>
          <mesh>
            <boxGeometry args={[0.16, 0.1, 0.1]} />
            <meshStandardMaterial color="#8fd0c8" roughness={0.6} />
          </mesh>
          <HandleDecal position={[0, 0, 0.052]} width={0.14} />
          <mesh position={[0, 0.07, 0]} rotation={[0, 0, 0.2]} visible={t < BEATS.sneeze}>
            <planeGeometry args={[0.07, 0.07]} />
            <meshStandardMaterial color="#ffffff" side={THREE.DoubleSide} />
          </mesh>
        </group>
      </group>
      {/* mangkuk sop (disodorkan) + kuah + tumpukan garam */}
      <group position={[b[0] + rattle, TABLE_TOP + hop, b[2]]}>
        <mesh position={[0, 0.05, 0]}>
          <cylinderGeometry args={[0.1, 0.06, 0.1, 28, 1, true]} />
          <meshStandardMaterial color="#ffffff" roughness={0.3} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.005, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 0.01, 24]} />
          <meshStandardMaterial color="#ffffff" roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.06 + 0.025 * soupLevel, 0]} rotation={[-HALF_PI, 0, 0]}>
          <circleGeometry args={[0.083 + 0.012 * soupLevel, 28]} />
          <meshStandardMaterial color={ginger ? "#e9b949" : SOUP} roughness={0.25} />
        </mesh>
        {/* irisan jahe & daun bawang di sop jahe */}
        {ginger &&
          [0, 1, 2, 3, 4].map((i) => (
            <mesh key={i} position={[Math.cos(i * 1.3) * 0.045, 0.088, Math.sin(i * 1.3) * 0.045]} rotation={[-HALF_PI, 0, i]}>
              <circleGeometry args={[i % 2 ? 0.012 : 0.018, 12]} />
              <meshStandardMaterial color={i % 2 ? "#4caf50" : "#f3d88a"} roughness={0.5} />
            </mesh>
          ))}
        {!ginger && mound > 0.01 && (
          <mesh position={[0.0, 0.085, 0]} scale={[1, 0.6, 1]}>
            <sphereGeometry args={[0.055 * mound, 16, 10, 0, Math.PI * 2, 0, HALF_PI]} />
            <meshStandardMaterial color="#ffffff" roughness={1} />
          </mesh>
        )}
      </group>
      {/* tempat garam di meja (kosong sesudah dituang) */}
      <group position={[SALT_REST[0], TABLE_TOP + punch(t, BEATS.slam, 0.3) * 0.06, SALT_REST[2]]} visible={saltOnTable}>
        <SaltShaker empty={t > POUR_B} />
      </group>
      {/* sendok tergeletak sesudah bersin */}
      {t >= BEATS.sneeze + 0.02 && !spoonInHand(t) && (
        <group position={[0.24, TABLE_TOP + 0.01, 0.9]} rotation={[0, 0.6, 0]}>
          <mesh rotation={[0, 0, HALF_PI]}>
            <cylinderGeometry args={[0.007, 0.007, 0.13, 8]} />
            <meshStandardMaterial color="#d8dde3" metalness={0.8} roughness={0.25} />
          </mesh>
        </group>
      )}
      <Steam t={t} />
      <SaltStream t={t} />
      <SneezeSpray t={t} />
      <Tissues t={t} />
    </group>
  );
};

const DiningRoom: React.FC<{ t: number; children?: React.ReactNode }> = ({ t, children }) => {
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
      {/* bufet kayu + stiker handle (anti re-upload) */}
      <group position={[1.15, 0.5, -1.6]}>
        <mesh>
          <boxGeometry args={[1.1, 0.7, 0.3]} />
          <meshStandardMaterial color="#2a1810" roughness={0.6} />
        </mesh>
        <HandleDecal position={[0, 0.05, 0.16]} width={0.6} />
      </group>
      {/* lampu gantung di atas meja (hanya di cold open; sesudahnya meja hilang & biru duduk di bawahnya) */}
      <group>
        <mesh position={[0, 3.05, 0.6]}>
          <cylinderGeometry args={[0.01, 0.01, 0.7, 6]} />
          <meshStandardMaterial color="#222" />
        </mesh>
        <mesh position={[0, 2.65, 0.6]}>
          <coneGeometry args={[0.22, 0.18, 28, 1, true]} />
          <meshStandardMaterial color={GOLD} metalness={0.6} roughness={0.35} side={THREE.DoubleSide} emissive="#7a4a10" emissiveIntensity={0.4} />
        </mesh>
      </group>
      <pointLight position={[0, 1.9, 0.6]} intensity={2.4} distance={5} color="#ffcf8a" />
      {/* petir dari jendela + cahaya rim merah di belakang para tokoh (cold open) */}
      <directionalLight position={[0, 3, -4]} intensity={flash * 3.2} color="#cfd8ff" />
      {<pointLight position={[0, 1.55, -0.55]} intensity={2.4} distance={3.2} color="#ff2a3a" />}
      {children}
    </group>
  );
};

/* ------------------------------ scene ------------------------------ */

export const Scene3D: React.FC<{ width: number; height: number }> = ({ width, height }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tw = warp(frame / fps);
  const tearL = useRef<THREE.Group>(null);
  const tearR = useRef<THREE.Group>(null);
  const chin = useRef<THREE.Group>(null);
  const salt = useRef<THREE.Group>(null);
  const spoon = useRef<THREE.Group>(null);
  const nose = useRef<THREE.Group>(null);
  const candy = useRef<THREE.Group>(null);
  const candyWithBiru = tw < BEATS.eat - 0.35;
  const onBiru: Posed = ({ eyes, headForward, face, hands }) => {
    [tearL.current, tearR.current].forEach((g, i) => {
      if (!g) return;
      g.position.copy(eyes[i]);
      g.lookAt(eyes[i].clone().add(headForward));
    });
    if (chin.current) {
      chin.current.position.copy(face("chin"));
      chin.current.lookAt(face("chin").add(headForward));
    }
    if (salt.current && hands.r) salt.current.position.copy(hands.r);
    if (candyWithBiru && candy.current && hands.r) candy.current.position.copy(hands.r);
  };
  const onMertua: Posed = ({ hands, face, headForward }) => {
    if (spoon.current && hands.l) {
      // sendok menunjuk ke bibir saat tangan terangkat, menunduk ke mangkuk saat di bawah
      // bibir = tepat di bawah hidung merah (anchor "mouth" terlalu ke dalam kepala besar)
      const mouth = face("nose").add(new THREE.Vector3(0, -0.075, 0));
      const near = 1 - Math.min(1, Math.max(0, (hands.l.distanceTo(mouth) - 0.4) / 0.3));
      const toMouth = mouth.clone().sub(hands.l).normalize();
      const down = new THREE.Vector3(-0.35, -1, 0.1).normalize();
      const dir = down.lerp(toMouth, near).normalize();
      spoon.current.position.copy(hands.l);
      spoon.current.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
    }
    if (!candyWithBiru && candy.current && hands.l) candy.current.position.copy(hands.l);
    if (nose.current) {
      nose.current.position.copy(face("nose"));
      nose.current.lookAt(face("nose").add(headForward));
    }
  };
  return (
    <ThreeCanvas width={width} height={height} camera={{ fov: FOV, position: [0, 1.6, 3.4] }}>
      <Camera tw={tw} />
      <ambientLight intensity={0.36} color="#ffe6d0" />
      <directionalLight position={[-2.5, 4, 4]} intensity={0.55} color="#fff2e0" />
      <pointLight position={[-2.2, 1.8, 2.2]} intensity={0.8} distance={6} color="#8fb0ff" />
      <DiningRoom t={tw}>
        <DiningTable t={tw} />
        <Chair seat={BIRU_SEAT} rot={HALF_PI} />
        <Chair seat={MERTUA_SEAT} rot={-HALF_PI} />
        <HandleDecal position={[-1.25, 1.25, -1.7]} width={0.55} />
      </DiningRoom>
      <TearSide t={tw} side={-1} groupRef={tearL} />
      <TearSide t={tw} side={1} groupRef={tearR} />
      <ChinDrips t={tw} groupRef={chin} />
      <HandSalt t={tw} groupRef={salt} />
      <HandSpoon t={tw} groupRef={spoon} />
      <Candy t={tw} groupRef={candy} />
      <RedNose t={tw} groupRef={nose} />
      <SiBiru t={tw} onPosed={onBiru} />
      <Mertua t={tw} onPosed={onMertua} />
    </ThreeCanvas>
  );
};
