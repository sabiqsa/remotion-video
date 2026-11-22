// Ketukan animasi (detik absolut) yang dipakai bersama scene 3D, overlay, dan SFX.
// Dijangkarkan ke kata narasi lewat `beat()`, jadi ikut bergeser saat voiceover berubah.

import { beat, END } from "./script";

export const BEATS = {
  // hook: notif chat bos pop → "bos" → syok + zoom wajah
  notif: beat("hook", "padahal", 2.0),
  boss: beat("hook", "bos", 3.5),
  // janji: sirene alarm di atas kepala
  alarm: beat("janji", "alarm", 1.0),
  three: beat("janji", "tiga", 2.3),
  // p1: gelembung pikiran: chat bos → macan
  brain: beat("p1", "otak", 1.1),
  siren: beat("p1", "alarm", 2.0),
  threat: beat("p1", "ancaman", 3.2),
  tiger: beat("p1", "macan", 4.3),
  // p2: adrenalin → jantung, napas, otot
  adren: beat("p2", "adrenalin", 0.85),
  heart: beat("p2", "jantung", 2.7),
  breath: beat("p2", "napas", 3.9),
  muscle: beat("p2", "otot", 4.9),
  // p3: kortisol → gula darah → energi → siap tempur
  kort: beat("p3", "kortisol", 0.9),
  sugar: beat("p3", "gula", 2.2),
  energy: beat("p3", "energi", 3.1),
  ready: beat("p3", "siap", 3.8),
  // twist: stres sebentar (fokus) vs terus-terusan (bahaya)
  eh: beat("twist", "eh", 0.1),
  good: beat("twist", "sebentar", 2.2),
  focus: beat("twist", "fokus", 3.0),
  bad: beat("twist", "bahaya", 3.6),
  long: beat("twist", "terus", 4.3),
  // tips: checklist 4 item
  t1: beat("tips", "tarik", 0.7),
  t2: beat("tips", "tidur", 1.8),
  t3: beat("tips", "gerak", 2.8),
  t4: beat("tips", "cerita", 3.9),
  // bantuan
  weeks: beat("bantuan", "berminggu", 0.5),
  psi: beat("bantuan", "psikolog", 3.8),
  // komen
  teamA: beat("komen", "kerjaan", 1.7),
  teamB: beat("komen", "duit", 2.7),
};

/** Syok (mata melotot, rahang jatuh): [mulai, selesai, kekuatan]. */
export const SHOCK: [number, number, number][] = [
  [BEATS.boss - 0.05, END("hook") - 0.1, 1],
  [BEATS.tiger - 0.05, END("p1") - 0.05, 0.8],
];

/** Tegang (bahu naik, keringat, meringis): [mulai, selesai, kekuatan]. */
export const TENSE: [number, number, number][] = [
  [BEATS.heart - 0.1, END("p2") - 0.05, 1],
  [BEATS.long - 0.1, END("twist") - 0.05, 0.6],
];

export type ZoomTarget = "face" | "face2";
/** Zoom macro: [mulai dorong, mulai tarik keluar, target]. */
export const ZOOMS: [number, number, ZoomTarget][] = [
  [BEATS.boss - 0.1, END("hook") - 0.35, "face"],
  [BEATS.heart - 0.3, BEATS.muscle + 0.1, "face2"],
];
