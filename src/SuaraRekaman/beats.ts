// Ketukan animasi (detik absolut) yang dipakai bersama scene 3D, overlay, dan SFX.
// Dijangkarkan ke kata narasi lewat `beat()`, jadi ikut bergeser saat voiceover berubah.

import { beat, END } from "./script";

export const BEATS = {
  // hook: HP diangkat → voice note diputar → malu
  raise: beat("hook", "kenapa", 0.15) - 0.05,
  cringe: beat("hook", "aneh", 0.85),
  // p1: gelombang udara → getaran tulang
  air: beat("p1", "udara", 2.95),
  bone: beat("p1", "tulang", 3.5),
  // p2: mic menangkap udara saja → suara menipis
  mic: beat("p2", "mikrofon", 0.55),
  airOnly: beat("p2", "udara", 2.4),
  thin: beat("p2", "tipis", 4.0),
  // p3: otak kaget → label voice confrontation
  brain: beat("p3", "otak", 0.7),
  confront: beat("p3", "voice", 3.1),
  // tips
  calm: beat("tips", "tenang", 0.2),
  others: beat("tips", "orang", 1.95),
  // komen
  teamA: beat("komen", "pede", 0.4),
  teamB: beat("komen", "skip", 2.85),
};

export type ZoomTarget = "face";
/** Zoom macro: [mulai dorong, mulai tarik keluar, target]. */
export const ZOOMS: [number, number, ZoomTarget][] = [[BEATS.cringe - 0.1, END("hook") - 0.3, "face"]];
