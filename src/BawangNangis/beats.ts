// Ketukan animasi (detik absolut) yang dipakai bersama scene 3D, overlay, dan SFX.
// Dijangkarkan ke kata narasi lewat `beat()`, jadi ikut bergeser saat voiceover berubah.

import { beat, END, sceneById } from "./script";

const H = sceneById("hook").start;

export const BEATS = {
  // hook: potong 3× berirama → uap naik → kedip cepat → air mata menyembur → lap mata
  chop1: H + 0.15,
  chop2: H + 0.45,
  chop3: H + 0.75,
  gas: H + 0.9,
  blink: H + 1.0,
  cry: H + 1.3,
  wipe: H + 2.25,
  // p1: pisau menyabet → sel retak → enzim tumpah
  slice: beat("p1", "dipotong", 1.2),
  point: beat("p1", "sel", 2.1),
  crack: beat("p1", "pecah", 2.8),
  enzyme: beat("p1", "enzimnya", 3.1),
  // p2: enzim → gas ungu → terbang ke mata
  mix: beat("p2", "enzim", 0.6),
  fume: beat("p2", "gas", 1.4),
  fly: beat("p2", "terbang", 2.3),
  eye: beat("p2", "mata", 3.0),
  // p3: saraf tersetrum → kelenjar memompa → banjir
  zap: beat("p3", "kaget", 1.4),
  pump: beat("p3", "air", 2.1),
  flood: beat("p3", "membilas", 3.2),
  // tips: 3 cara
  t1: beat("tips", "dinginkan", 1.2),
  t2: beat("tips", "pisau", 3.8),
  t3: beat("tips", "kipas", 5.5),
  // komen
  teamA: beat("komen", "renang", 1.4),
  teamB: beat("komen", "nangis", 2.6),
};

export const CHOPS = [BEATS.chop1, BEATS.chop2, BEATS.chop3, BEATS.slice];

/** dorongan kamera kecil di kata kunci */
export const PUNCHES = [BEATS.crack, BEATS.fume, BEATS.flood, BEATS.t2];

export type ZoomTarget = "face";
/** Zoom macro: [mulai dorong, mulai tarik keluar, target]. */
export const ZOOMS: [number, number, ZoomTarget][] = [[BEATS.cry - 0.1, END("hook") - 0.3, "face"]];
