// Ketukan animasi (detik absolut) yang dipakai bersama scene 3D, overlay, dan SFX.
// Dijangkarkan ke kata narasi lewat `beat()`, jadi ikut bergeser saat voiceover berubah.

import { beat, END, sceneById } from "./script";

const H = sceneById("hook").start;

export const BEATS = {
  // hook: menyuap mi → "hik!" dua kali (badan tersentak)
  slurp: H + 0.15,
  hic1: beat("hook", "chegukan", 0.9) + 0.15,
  hic2: H + 2.2,
  // p1: diafragma kejang
  diaphragm: beat("p1", "diafragma", 0.9),
  spasm: beat("p1", "kejang", 3.1),
  // p2: pita suara menutup → hik
  cords: beat("p2", "pita", 0.7),
  close: beat("p2", "menutup", 1.9),
  hic3: beat("p2", "hik", 3.15),
  // p3: tiga pemicu
  fast: beat("p3", "makan", 1.2),
  soda: beat("p3", "soda", 2.6),
  spicy: beat("p3", "pedas", 3.6),
  // tips: checklist 2 item + dokter
  t1: beat("tips", "tahan", 0.35),
  t2: beat("tips", "minum", 1.75),
  days: beat("tips", "dua", 4.6),
  // komen
  teamA: beat("komen", "tahan", 0.45),
  teamB: beat("komen", "dikagetin", 1.85),
};

/** detik tiap "hik!" (badan tersentak + teks pop) */
export const HICS = [BEATS.hic1, BEATS.hic2, BEATS.hic3];

export type ZoomTarget = "face";
/** Zoom macro: [mulai dorong, mulai tarik keluar, target]. */
export const ZOOMS: [number, number, ZoomTarget][] = [[BEATS.hic2 - 0.15, END("hook") - 0.3, "face"]];
