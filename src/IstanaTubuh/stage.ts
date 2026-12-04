// Blocking "Istana Tubuh": posisi tiap tokoh per panggung, titik wajah, dan kamera per bidikan (cut tegas antar
// kalimat ala drama; dorongan pelan selama kalimat; tiga sudut di reaksi "aduhhh"). Semua fungsi waktu SCENE
// (waktu cerita — bisa diputar mundur saat rewind deja vu).

import * as THREE from "three";
import { EASE } from "../lib/motion";
import { pr, punch } from "../brand/short/anim";
import { FOV, P, Pose, V3 } from "../brand/short/camera";
import type { ActorId } from "./cast";
import { PATIENTS } from "./cast";
import { B, Beat, BEATS, E, LINES, Stage, stageAt, T, W } from "./script";

/* ------------------------------- tanda lantai ------------------------------- */

export const STAND_FACE_Y = 3.05;
export const DAIS_H = 0.55;
export const THRONE_Z = -4.3;
const BIRU_M: V3 = [-0.95, 0, 0.9];
const P1: V3 = [0.95, 0, 0.9];
const P2: V3 = [2.15, 0, 0.0];
const KASIM_M: V3 = [-2.35, 0, -0.35];
const KAISAR_M: V3 = [0, DAIS_H, THRONE_Z];
export const TABLE: V3 = [0.15, 0, 1.75];

const face2 = (from: V3, to: V3) => Math.atan2(to[0] - from[0], to[2] - from[2]);

/** pasien per panggung: [di P1, di P2] */
const PAIR: Partial<Record<Stage, [ActorId, ActorId]>> = {
  naga: ["naga", "mangap"],
  tomat: ["tomat", "datar"],
  sandal: ["sandal", "baja"],
};

/** kerumunan cold open: setengah lingkaran di belakang/samping si biru, semua menghadap si biru */
const crowdSpot = (i: number): V3 => {
  const a = (-120 + (i * 240) / (PATIENTS.length - 1)) * (Math.PI / 180);
  const r = i % 2 ? 2.0 : 2.6;
  return [BIRU_M[0] + 0.6 + Math.sin(a) * r * 1.15, 0, BIRU_M[2] - 0.6 - Math.cos(a) * r * 0.7];
};
/** barisan senja: dua baris di kiri & kanan karpet, menghadap tengah */
const rowSpot = (i: number): V3 => {
  const side = i % 2 ? 1 : -1;
  const k = Math.floor(i / 2);
  return [side * (2.3 + (k % 2) * 0.5), 0, -0.2 - k * 0.75];
};

export type Place = { pos: V3; rot: number; on: boolean; walk?: "walk" | "run" };
const OFF: Place = { pos: [0, -50, 0], rot: 0, on: false };

const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

export const placeAt = (id: ActorId, t: number): Place => {
  const st = stageAt(t);
  if (id === "kaisar") {
    // jatuh dari tahta di l45: melorot ke lantai depan undakan
    const fall = pr(t, T("l45") + 0.25, 0.45, EASE.in);
    return { pos: lerp3(KAISAR_M, [0, 0, THRONE_Z + 1.55], fall), rot: 0, on: true };
  }
  if (id === "biru") {
    const rot = st === "court" || st === "senja" ? face2(BIRU_M, [0, 0, THRONE_Z]) : st === "crowd" ? 0.35 : face2(BIRU_M, P1) - 0.85;
    return { pos: BIRU_M, rot, on: true };
  }
  if (id === "kasim") {
    if (st === "end") {
      // berlari masuk dari kiri
      const k = pr(t, T("l47") - 0.15, 0.7, EASE.out);
      return { pos: lerp3([-4.6, 0, 0.6], KASIM_M, k), rot: k < 1 ? Math.PI / 2 : face2(KASIM_M, BIRU_M), on: true, walk: k < 1 ? "run" : undefined };
    }
    return { pos: KASIM_M, rot: face2(KASIM_M, BIRU_M) + 0.25, on: true };
  }
  const pi = PATIENTS.indexOf(id);
  if (st === "crowd") {
    const p = crowdSpot(pi);
    return { pos: p, rot: face2(p, BIRU_M), on: true };
  }
  if (st === "senja") {
    const p = rowSpot(pi);
    return { pos: p, rot: face2(p, [0, 0, -1.4]), on: true };
  }
  const pair = PAIR[st];
  if (pair) {
    if (id === pair[0]) {
      if (st === "sandal") {
        // selir sandal jepit berjalan masuk dari kanan depan
        const k = pr(t, T("walk") - 0.1, 1.05, EASE.inOut);
        const at = lerp3([3.4, 0, 2.2], P1, k);
        return { pos: at, rot: k < 1 ? face2([3.4, 0, 2.2], P1) : face2(P1, BIRU_M) + 0.75, on: true, walk: k > 0 && k < 1 ? "walk" : undefined };
      }
      return { pos: P1, rot: face2(P1, BIRU_M) + 0.75, on: true };
    }
    if (id === pair[1]) {
      if (st === "sandal") {
        // jenderal kaki baja melangkah sombong ke depan saat menyombong
        const k = pr(t, T("l27") + 0.2, 1.0, EASE.inOut);
        const to: V3 = [1.75, 0, 1.25];
        return { pos: lerp3(P2, to, k), rot: face2(P2, BIRU_M) + 0.35, on: true, walk: k > 0 && k < 1 ? "walk" : undefined };
      }
      return { pos: P2, rot: face2(P2, BIRU_M) + 0.35, on: true };
    }
    return OFF;
  }
  if (st === "dejavu") return id === "dejavu" ? { pos: P1, rot: face2(P1, BIRU_M) + 0.75, on: true } : OFF;
  if (st === "montage") {
    if (id === "kebelet") {
      // berlari melintas depan layar
      const a = T("l35") - 0.2;
      const b = E("l35") + 0.3;
      if (t < a - 0.1 || t > b + 0.1) return OFF;
      const k = pr(t, a, b - a, (x) => x);
      return { pos: lerp3([3.8, 0, 2.0], [-3.8, 0, 2.0], k), rot: -Math.PI / 2 + 0.35, on: true, walk: "run" };
    }
    const own: Partial<Record<ActorId, string>> = { garuk: "l36", bantal: "l38", rebahan: "l39" };
    const l = own[id];
    if (!l) return OFF;
    // tampil di P1 dari kalimatnya sampai kalimat berikut selesai
    const nextEnd = id === "garuk" ? E("l37") : E(l);
    return t >= T(l) - 0.05 && t < nextEnd + 0.05 ? { pos: P1, rot: face2(P1, BIRU_M) + 0.75, on: true } : OFF;
  }
  return OFF;
};

/** titik wajah dunia (berdiri / kaisar duduk di tahta) */
export const faceOf = (id: ActorId, t: number): V3 => {
  const p = placeAt(id, t);
  if (id === "kaisar") return [p.pos[0] + 0.12, p.pos[1] + 2.32, p.pos[2] + 0.42];
  return [p.pos[0] + Math.sin(p.rot) * 0.22, p.pos[1] + STAND_FACE_Y, p.pos[2] + Math.cos(p.rot) * 0.22];
};

/* --------------------------------- kamera --------------------------------- */

/** lawan bicara default (arah datangnya kamera close-up) */
const listenerOf = (b: Beat, t: number): ActorId => {
  const who = b.kind === "line" ? b.who : "biru";
  const st = stageAt(t);
  if (who === "biru") {
    if (st === "court" || st === "senja") return "kaisar";
    if (st === "crowd" || st === "end") return "kasim";
    const pair = PAIR[st];
    if (pair) return pair[0];
    if (st === "dejavu") return "dejavu";
    return "garuk";
  }
  return "biru";
};

const orbit = (f: V3, yaw: number, dist: number, dy: number, lookDy: number): Pose =>
  P(f[0] + Math.sin(yaw) * dist, f[1] + dy, f[2] + Math.cos(yaw) * dist, f[1] + lookDy, f[0], f[2]);

/** close-up 3/4: kamera di antara arah hadap pembicara & arah ke lawan bicara */
const closeUp = (who: ActorId, other: ActorId, t: number, dist = 3.3): Pose => {
  const f = faceOf(who, t);
  const o = faceOf(other, t);
  const toOther = Math.atan2(o[0] - f[0], o[2] - f[2]);
  const front = placeAt(who, t).rot;
  // kasim berdiri di belakang-kiri si biru: ambil dari depan-luar supaya kepala si biru tidak menghalangi
  if (who === "kasim") return orbit(f, front + 0.6, dist, -0.05, -0.6);
  // condong ke depan wajah supaya mata terlihat, tetap dari sisi lawan bicara
  let d = toOther - front;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return orbit(f, front + Math.max(-0.55, Math.min(0.55, d * 0.45)), dist, -0.05, -0.6);
};

const WIDE = P(0, 3.7, 8.6, 2.45, 0, -0.5);
const TWO = P(0.0, 3.0, 7.5, 2.4, 0.0, 0.7);
const THRONE = P(0, 3.2, 3.6, 3.0, 0, THRONE_Z);

const lerpPose = (a: Pose, b: Pose, k: number): Pose => ({
  x: a.x + (b.x - a.x) * k,
  y: a.y + (b.y - a.y) * k,
  z: a.z + (b.z - a.z) * k,
  lx: a.lx + (b.lx - a.lx) * k,
  ly: a.ly + (b.ly - a.ly) * k,
  lz: a.lz + (b.lz - a.lz) * k,
  fov: a.fov + (b.fov - a.fov) * k,
});

/** beat aktif pada waktu t (termasuk jeda sebelum beat berikut) */
export const beatAt = (t: number): Beat => BEATS.reduce((m, b) => (t >= b.start - 0.12 ? b : m), BEATS[0]);

/** 3 sudut reaksi: rendah dari samping, tinggi dari sisi lain, lalu ekstrem close-up mata */
export const TRIPLE_AT = [0, 0.22, 0.44];
const triple = (who: ActorId, t: number, i: number): Pose => {
  const f = faceOf(who, t);
  const r = placeAt(who, t).rot;
  return [orbit(f, r + 0.9, 2.4, -0.6, -0.05), orbit(f, r + 0.3, 2.2, 0.6, -0.35), orbit(f, r, 1.6, 0.06, 0.02)][i];
};

const shotPose = (b: Beat, t: number): Pose => {
  const who: ActorId = b.kind === "line" ? b.who : "biru";
  const shot = b.shot ?? "cu";
  switch (shot) {
    case "wide":
      return WIDE;
    case "two":
      return TWO;
    case "throne":
      return THRONE;
    case "kaisarLow": {
      const f = faceOf("kaisar", t);
      return P(f[0] - 0.9, f[1] - 1.35, f[2] + 3.4, f[1] - 0.15, f[0], f[2]);
    }
    case "dolly": {
      // dolly zoom (vertigo): kamera maju mendekat sementara lensa melebar → wajah tetap, latar "tertarik"
      const f = faceOf(who, t);
      const r = placeAt(who, t).rot;
      const k = pr(t, b.start + 0.05, Math.max(0.3, b.end - b.start - 0.1), EASE.inOut);
      const d0 = 5.6;
      const d = d0 + (2.0 - d0) * k;
      const half = Math.atan(Math.tan((FOV * Math.PI) / 360) * (d0 / d));
      return { ...orbit(f, r + 0.15, d, -0.05, -0.55), fov: Math.min(150, (half * 360) / Math.PI) };
    }
    case "triple": {
      const d = t - b.start;
      const i = d < TRIPLE_AT[1] ? 0 : d < TRIPLE_AT[2] ? 1 : 2;
      return d < 0.9 ? triple(who, t, i) : closeUp(who, listenerOf(b, t), t, 3.0);
    }
    case "ots":
    case "cu":
    default:
      return closeUp(who, listenerOf(b, t), t);
  }
};

/** cut tegas di tiap beat + dorongan pelan selama beat + getar di benturan */
const SHAKES: { at: number; amp: number }[] = [
  { at: T("l25"), amp: 0.08 },
  { at: T("l28"), amp: 0.1 },
  { at: T("gas") + 0.05, amp: 0.06 },
  { at: T("gas2") + 0.05, amp: 0.09 },
  { at: T("l45") + 0.7, amp: 0.14 },
  { at: T("l40") + 0.2, amp: 0.06 },
];
const PATTERN = [1, -0.8, 0.6, -0.4, 0.2];

export const cameraAt = (t: number): Pose => {
  const b = beatAt(t);
  let pose = shotPose(b, t);
  // dorongan dramatis: kamera maju pelan sepanjang beat (cu 6%, kaisar 10%)
  const k = pr(t, b.start, Math.max(0.5, b.end - b.start), EASE.inOut);
  const push = b.shot === "kaisarLow" ? 0.12 : b.shot === "wide" || b.shot === "throne" ? 0.05 : 0.06;
  pose = lerpPose(pose, { ...pose, x: pose.lx + (pose.x - pose.lx) * (1 - push), y: pose.ly + (pose.y - pose.ly) * (1 - push), z: pose.lz + (pose.z - pose.lz) * (1 - push) }, k);
  // judul & sunset: crane naik pelan ke tahta
  if (b.id === "title" || b.id === "sunset") pose = { ...pose, y: pose.y - 0.6 * (1 - k), ly: pose.ly - 0.4 * (1 - k) };
  const sh = SHAKES.reduce((acc, s) => {
    const dt = t - s.at;
    return dt < 0 || dt >= 0.3 ? acc : acc + s.amp * (1 - dt / 0.3) * PATTERN[Math.floor(dt / 0.06)];
  }, 0);
  // tekanan kata (hit): dorongan kecil
  const hitPush = LINES.reduce((m, l) => (l.hit ? m + punch(t, hitTime(l.id), 0.35) : m), 0) * 0.18;
  // crash zoom ×3 (dung) di awal beat reaksi: lensa menyempit bertahap lalu tahan
  const crash = CRASH.includes(b.id) ? [0.05, 0.21, 0.37].reduce((m, d) => m + pr(t, b.start + d, 0.06, EASE.out), 0) : 0;
  return { ...pose, x: pose.x + sh, y: pose.y - sh * 0.6, z: pose.z - hitPush, fov: pose.fov * (1 - 0.06 * crash) };
};

/** beat yang dibuka crash zoom ×3 */
export const CRASH = ["l07", "l20", "l33", "l47"];

/** kemiringan kamera (dutch angle, radian): ancaman kaisar, vertigo, sudut reaksi */
export const rollAt = (t: number) => {
  const b = beatAt(t);
  if (b.shot === "kaisarLow") return 0.13 * pr(t, b.start, 0.8, EASE.out);
  if (b.shot === "dolly") return -0.12 * pr(t, b.start, b.end - b.start, EASE.inOut);
  if (b.shot === "triple") {
    const d = t - b.start;
    return d < 0.9 ? [0.14, -0.1, 0][d < TRIPLE_AT[1] ? 0 : d < TRIPLE_AT[2] ? 1 : 2] : 0;
  }
  return 0;
};

const hitCache = new Map<string, number>();
export const hitTime = (id: string) => {
  if (!hitCache.has(id)) {
    const l = B(id);
    hitCache.set(id, l.kind === "line" && l.hit ? W(id, l.hit) : -99);
  }
  return hitCache.get(id)!;
};

/* ------------------------------ proyeksi layar ------------------------------ */

const FULL_H = 2520;
export const applyLens = (cam: THREE.PerspectiveCamera, fov: number) => {
  cam.fov = fov;
  cam.near = 0.05;
  cam.far = 80;
  cam.setViewOffset(1080, FULL_H, 0, 0, 1080, 1920);
  cam.updateProjectionMatrix();
};
const projCam = new THREE.PerspectiveCamera(FOV, 1080 / FULL_H, 0.05, 80);
export const toScreen = (t: number, p: V3) => {
  const cam = cameraAt(t);
  applyLens(projCam, cam.fov);
  projCam.position.set(cam.x, cam.y, cam.z);
  projCam.lookAt(cam.lx, cam.ly, cam.lz);
  projCam.rotateZ(rollAt(t));
  projCam.updateMatrixWorld(true);
  const v = new THREE.Vector3(...p).project(projCam);
  return { x: ((v.x + 1) / 2) * 1080, y: ((1 - v.y) / 2) * 1920, behind: v.z > 1 };
};
