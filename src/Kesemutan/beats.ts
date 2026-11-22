// Ketukan animasi (detik absolut) yang dipakai bersama scene 3D, overlay, dan SFX.
// Dijangkarkan ke kata narasi lewat `beat()`, jadi ikut bergeser saat voiceover berubah.

import { beat, END, sceneById } from "./script";

export const BEATS = {
  // hook: duduk sila → berdiri di "kesemutan" → kaki "mati", oleng → semut muncul di kaki
  stand: beat("hook", "kesemutan", 1.1) - 0.1,
  wobble: beat("hook", "kesemutan", 1.1) + 0.45,
  ants: beat("hook", "padahal", 2.2),
  // janji: semut protes "BUKAN KAMI!"
  notUs: beat("janji", "bukan", 1.1),
  three: beat("janji", "tiga", 2.5),
  // p1: diagram kaki → beban menekan saraf
  diagram: beat("p1", "saraf", 1.0) - 0.15,
  press: beat("p1", "ketekan", 1.3),
  sila: beat("p1", "sila", 3.2),
  // p2: darah mengalir lalu berhenti, sinyal macet
  blood: beat("p2", "darah", 0.5),
  block: beat("p2", "terhambat", 1.2),
  jam: beat("p2", "macet", 2.4),
  // p3: beban diangkat → darah balik → sinyal berantakan → tusuk-tusuk
  release: beat("p3", "dilepas", 1.15),
  chaos: beat("p3", "berantakan", 3.0),
  needles: beat("p3", "tusuk", 4.1),
  // twist: semut pergi, lega
  eh: beat("twist", "eh", 0.1),
  normal: beat("twist", "normal", 0.85),
  minutes: beat("twist", "menit", 2.7),
  // tips: checklist 2 item
  t1: beat("tips", "ganti", 0.35),
  t2: beat("tips", "gerakin", 2.3),
  // dokter
  weak: beat("dokter", "lemas", 1.4),
  numb: beat("dokter", "mati", 2.1),
  doc: beat("dokter", "dokter", 3.1),
  // komen
  teamA: beat("komen", "kaki", 1.9),
  teamB: beat("komen", "tangan", 2.6),
};

/** Meringis (kaki kesemutan): [mulai, selesai, kekuatan]. */
export const PAIN: [number, number, number][] = [
  [BEATS.wobble - 0.05, sceneById("janji").start + 0.9, 1],
  [BEATS.chaos - 0.1, END("p3") - 0.05, 1],
];

export type ZoomTarget = "leg" | "face";
/** Zoom macro: [mulai dorong, mulai tarik keluar, target]. */
export const ZOOMS: [number, number, ZoomTarget][] = [
  [BEATS.needles - 0.25, END("p3") - 0.3, "face"],
];
