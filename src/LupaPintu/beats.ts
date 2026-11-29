// Ketukan animasi (detik absolut) yang dipakai bersama scene 3D, overlay, dan SFX.
// Dijangkarkan ke kata narasi lewat `beat()`, jadi ikut bergeser saat voiceover berubah.

import { beat, END, sceneById } from "./script";

const H = sceneById("hook").start;

export const BEATS = {
  // hook: jalan → lewat pintu (gelembung pecah) → berhenti → ??? → garuk kepala
  walk1: H,
  door1: H + 0.68,
  stop1: H + 1.3,
  huh: H + 1.45,
  scratch: H + 1.75,
  // p1: pita film ganti episode
  ep1: beat("p1", "otak", 1.0),
  cut: beat("p1", "pintu", 1.7),
  ep2: beat("p1", "episode", 3.4),
  // p2: rencana terkunci di ep. 1
  lock: beat("p2", "ketinggalan", 1.2),
  empty: beat("p2", "susah", 3.2),
  tap: beat("p2", "diingat", 3.6),
  // p3: balik badan, jalan ke belakang lewat pintu → 💡
  turn: beat("p3", "balik", 1.2) - 0.2,
  walk2: beat("p3", "balik", 1.2),
  stop2: beat("p3", "balik", 1.2) + 1.2,
  bulb: beat("p3", "inget", 3.0),
  // tips: ucapkan → jalan lagi lewat pintu (gelembung tetap utuh)
  say: beat("tips", "ucapin", 1.1),
  walk3: beat("tips", "sebelum", 2.0),
  door3: beat("tips", "sebelum", 2.0) + 0.55,
  stop3: beat("tips", "sebelum", 2.0) + 1.2,
  // komen
  teamA: beat("komen", "balik", 0.5),
  teamB: beat("komen", "pasrah", 2.0),
};

/** dorongan kamera kecil di kata kunci */
export const PUNCHES = [BEATS.cut, BEATS.lock, BEATS.bulb, BEATS.door3];

export type ZoomTarget = "face";
/** Zoom macro: [mulai dorong, mulai tarik keluar, target]. */
export const ZOOMS: [number, number, ZoomTarget][] = [[BEATS.huh - 0.05, END("hook") - 0.3, "face"]];

/** Mode dracin: 3 zoom dramatis di pembuka (dung! dung! DUNG!), stempel kuas + gong di puncak hook, VS di komen. */
export const DRACIN = {
  zoom: [0.08, 0.24, 0.4],
  release: 0.5,
  stamp: { at: BEATS.huh, until: BEATS.scratch + 0.6, text: "LUPA!!", size: 150 },
  vs: sceneById("komen").start + 0.5,
};
