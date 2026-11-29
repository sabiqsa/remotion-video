// Ketukan animasi (detik absolut) yang dipakai bersama scene 3D, overlay, dan SFX.
// Dijangkarkan ke kata narasi lewat `beat()`, jadi ikut bergeser saat voiceover berubah.

import { beat, sceneById } from "./script";

const H = sceneById("hook").start;

export const BEATS = {
  // hook: frame 0 sudah kepedesan (HAAAH), uap keluar telinga, lalu nekat suap lagi
  haah: H - 0.1,
  steam: H + 0.55,
  fan: H + 1.1,
  again: H + 1.9,
  // p1: cabai → sensor lidah → alarm PANAS ×3 → termometer → "aslinya 36°C"
  chili: beat("p1", "cabai", 0.5),
  sensor: beat("p1", "kapsaisin", 1.9),
  alarm: beat("p1", "otak", 2.6),
  burn: beat("p1", "kebakar", 3.6),
  real: beat("p1", "kebakar", 3.6) + 0.7,
  // p2: meringis → endorfin menyembur → senyum lega
  pain: beat("p2", "sakit", 1.2),
  endo: beat("p2", "endorfin", 2.0),
  relief: beat("p2", "lega", 3.2),
  // p3: kereta naik → meluncur + tangan ke atas
  climb: beat("p3", "sensasi", 1.0),
  safe: beat("p3", "aman", 2.2),
  wheee: beat("p3", "kayak", 2.9),
  // tips: air ✗ → susu ✓ → minum, merah memudar
  water: beat("tips", "kepedesan", 0.5),
  milk: beat("tips", "susu", 1.1),
  drink: beat("tips", "bukan", 1.8),
  // komen
  teamA: beat("komen", "lima", 1.2),
  teamB: beat("komen", "kuat", 2.2),
};

/** dorongan kamera kecil di kata kunci */
export const PUNCHES = [BEATS.again, BEATS.alarm, BEATS.endo, BEATS.wheee, BEATS.milk];

export type ZoomTarget = "face";
/** Zoom macro: [mulai dorong, mulai tarik keluar, target]. */
export const ZOOMS: [number, number, ZoomTarget][] = [[BEATS.pain - 0.25, BEATS.relief + 0.5, "face"]];

/** Mode dracin: 3 zoom dramatis di pembuka (dung! dung! DUNG!), stempel kuas + gong di puncak hook, VS di komen. */
export const DRACIN = {
  zoom: [0.08, 0.24, 0.4],
  release: 0.52,
  stamp: { at: BEATS.again + 0.3, until: sceneById("p1").start - 0.2, text: "LEVEL 5!!", size: 140 },
  vs: sceneById("komen").start + 0.5,
};
