// Ketukan animasi (detik absolut) yang dipakai bersama scene 3D, overlay, dan SFX.
// Dijangkarkan ke kata narasi lewat `beat()`, jadi ikut bergeser saat voiceover berubah.

import { beat, sceneById } from "./script";

const H = sceneById("hook").start;

export const BEATS = {
  // hook: lagu "drop" langsung di awal → tersentak, gemetar, rambut berdiri
  // drop sedikit sebelum frame 0: wajah sudah tersentak & braam berbunyi sejak frame pertama
  drop: H - 0.12,
  shiver: H + 0.55,
  shiver2: H + 1.3,
  wow: H + 2.0,
  // p1: equalizer naik → not emas melompat masuk → mata melotot
  rise: beat("p1", "otakmu", 0.8),
  surprise: beat("p1", "kejutan", 1.4),
  up: beat("p1", "naik", 2.6),
  newVoice: beat("p1", "baru", 3.4),
  // p2: kamera ke kepala → otak menyala → partikel dopamin → meleleh senang
  brain: beat("p2", "otak", 0.9),
  dopa: beat("p2", "dopamin", 1.9),
  melt: beat("p2", "senang", 3.0),
  // p3: lengan diangkat → bintil merinding muncul berurutan → gemetar
  arms: beat("p3", "tubuh", 0.7),
  kaget: beat("p3", "kaget", 1.9),
  bumps: beat("p3", "bulu", 2.6),
  stand: beat("p3", "berdiri", 3.4),
  // tips: teman muncul, datar, menguap
  friend: beat("tips", "gak", 0.5),
  meh: beat("tips", "semua", 1.0),
  friendYawn: beat("tips", "lho", 2.4),
  // komen
  teamA: beat("komen", "merinding", 1.4),
  teamB: beat("komen", "biasa", 2.4),
};

/** dorongan kamera kecil di kata kunci */
export const PUNCHES = [BEATS.drop, BEATS.newVoice, BEATS.dopa, BEATS.stand, BEATS.meh];

export type ZoomTarget = "face" | "arms";
/** Zoom macro: [mulai dorong, mulai tarik keluar, target]. */
export const ZOOMS: [number, number, ZoomTarget][] = [
  [BEATS.brain - 0.2, BEATS.melt + 0.4, "face"],
  [BEATS.arms + 0.2, BEATS.stand + 0.9, "arms"],
];

/** saat gemetar merinding (badan bergetar sekali, teredam) */
export const SHIVERS = [BEATS.drop, BEATS.shiver, BEATS.shiver2, BEATS.newVoice, BEATS.bumps, BEATS.stand];

/** Mode dracin: 3 zoom dramatis di pembuka (dung! dung! DUNG!), stempel kuas + gong di puncak hook, VS di komen. */
export const DRACIN = {
  zoom: [0.08, 0.24, 0.4],
  release: 0.5,
  stamp: { at: BEATS.shiver, until: BEATS.wow - 0.1, text: "MERINDING!!", size: 112 },
  vs: sceneById("komen").start + 0.5,
};
