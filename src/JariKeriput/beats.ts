// Ketukan animasi (detik absolut) yang dipakai bersama scene 3D, overlay, dan SFX.
// Dijangkarkan ke kata narasi lewat `beat()`, jadi ikut bergeser saat voiceover berubah.

import { beat, END } from "./script";

export const BEATS = {
  // hook: tangan diangkat dari air → lihat jari keriput → kaget
  raise: beat("hook", "jari", 0.35) - 0.1,
  shock: beat("hook", "keriput", 0.65),
  // p1: stempel "bukan nyerap air" → sinyal saraf otak ke jari
  notWater: beat("p1", "bukan", 1.0),
  nerve: beat("p1", "saraf", 3.2),
  // p2: pembuluh darah → menyempit → kulit berkerut
  vessel: beat("p2", "pembuluh", 0.6),
  narrow: beat("p2", "menyempit", 2.05),
  wrinkle: beat("p2", "berkerut", 3.4),
  // p3: tetes air licin → kembangan ban → masih diteliti
  slip: beat("p3", "licin", 2.7),
  tire: beat("p3", "ban", 3.9),
  study: beat("p3", "diteliti", 4.9),
  // tips
  normal: beat("tips", "normal", 0.85),
  dry: beat("tips", "kering", 3.6),
  doc: beat("tips", "dokter", 4.1),
  // komen
  teamA: beat("komen", "brendam", 0.45),
  teamB: beat("komen", "kilat", 2.2),
};

export type ZoomTarget = "hand";
/** Zoom macro: [mulai dorong, mulai tarik keluar, target]. */
export const ZOOMS: [number, number, ZoomTarget][] = [[BEATS.shock - 0.1, END("hook") - 0.3, "hand"]];
