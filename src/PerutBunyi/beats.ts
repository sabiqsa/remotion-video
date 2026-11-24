// Ketukan animasi (detik absolut) yang dipakai bersama scene 3D, overlay, dan SFX.
// Dijangkarkan ke kata narasi lewat `beat()`, jadi ikut bergeser saat voiceover berubah.

import { beat, END, sceneById } from "./script";

const H = sceneById("hook").start;

export const BEATS = {
  // hook: rapat hening → KRUUUK! → rekan menoleh → si biru membeku, pegang perut
  growl: H + 0.12,
  turn: H + 0.45,
  freeze: H + 0.25,
  hold: H + 0.7,
  // p1: gelombang remasan → gelembung udara → blub; tepuk perut
  squeeze: beat("p1", "meremas", 2.7),
  push: beat("p1", "dorong", 3.1),
  blub: beat("p1", "bunyi", 4.5),
  pat: beat("p1", "otot", 1.1),
  // p2: sapu menyapu usus + jam berputar; lirik jam tangan
  sweep: beat("p2", "gelombang", 2.8),
  clock: beat("p2", "tiap", 3.8),
  watch: beat("p2", "satu", 4.0),
  // p3: penuh (teredam) vs kosong (nyaring)
  full: beat("p3", "makanan", 1.2),
  empty: beat("p3", "nyaring", 3.5),
  // tips: stempel normal → ngemil → minum
  stamp: beat("tips", "normal", 0.5),
  snack: beat("tips", "ngemil", 2.5),
  drink: beat("tips", "minum", 3.3),
  // komen
  teamA: beat("komen", "batuk", 1.4),
  teamB: beat("komen", "cuek", 2.4),
};

/** dorongan kamera kecil di kata kunci */
export const PUNCHES = [BEATS.squeeze, BEATS.sweep, BEATS.empty, BEATS.stamp];

export type ZoomTarget = "face";
/** Zoom macro: [mulai dorong, mulai tarik keluar, target]. */
export const ZOOMS: [number, number, ZoomTarget][] = [[BEATS.growl + 0.05, END("hook") - 0.3, "face"]];
