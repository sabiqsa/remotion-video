// Ketukan animasi (detik absolut) yang dipakai bersama scene 3D, overlay, dan SFX.
// Dijangkarkan ke kata narasi lewat `beat()`, jadi ikut bergeser saat voiceover berubah.

import { beat, END, sceneById } from "./script";

const H = sceneById("hook").start;

export const BEATS = {
  // hook: jilat → gigit besar → membeku → pegang kepala → NYUT ×3
  lick: H + 0.15,
  bite: H + 0.7,
  freeze: H + 0.85,
  grab: H + 1.1,
  nyut1: H + 1.35,
  nyut2: H + 1.85,
  nyut3: H + 2.35,
  // p1: gelombang dingin → menyempit → melebar
  cold: beat("p1", "dingin", 1.1),
  aaa: beat("p1", "langit", 1.6),
  narrow: beat("p1", "menyempit", 3.9),
  widen: beat("p1", "melebar", 4.8),
  // p2: sinyal berjalan → dahi berkedip → salah alamat; usap dahi
  signal: beat("p2", "sinyalnya", 0.6),
  forehead: beat("p2", "dahi", 2.9),
  rub: beat("p2", "sakitnya", 3.6),
  // p3: hitung mundur → hilang → lega
  count: beat("p3", "hilang", 1.6),
  gone: beat("p3", "berbahaya", 3.3),
  // tips: pelan → lidah
  t1: beat("tips", "pelan-pelan", 1.3),
  t2: beat("tips", "lidah", 2.4),
  // komen
  teamA: beat("komen", "pelan", 0.8),
  teamB: beat("komen", "gigit", 2.1),
};

export const NYUTS = [BEATS.nyut1, BEATS.nyut2, BEATS.nyut3];

/** dorongan kamera kecil di kata kunci */
export const PUNCHES = [BEATS.narrow, BEATS.widen, BEATS.forehead, BEATS.gone];

export type ZoomTarget = "face";
/** Zoom macro: [mulai dorong, mulai tarik keluar, target]. */
export const ZOOMS: [number, number, ZoomTarget][] = [[BEATS.freeze, END("hook") - 0.3, "face"]];

/** Mode dracin: 3 zoom dramatis di pembuka (dung! dung! DUNG!), stempel kuas + gong di puncak hook, VS di komen. */
export const DRACIN = {
  zoom: [0.1, 0.3, 0.5],
  release: 0.66,
  stamp: { at: BEATS.freeze, until: BEATS.grab + 0.2, text: "BEKU!!", size: 150 },
  vs: sceneById("komen").start + 0.5,
};
