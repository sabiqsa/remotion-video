// Ketukan animasi (detik absolut) yang dipakai bersama scene 3D, overlay, dan SFX.
// Dijangkarkan ke kata narasi lewat `beat()`, jadi ikut bergeser saat voiceover berubah.

import { beat, END, sceneById } from "./script";

const H = sceneById("hook").start;

export const BEATS = {
  // hook: "pret!" langsung di frame awal → awan hijau → tutup hidung → tanaman layu
  pret: H + 0.03,
  lookL: H + 0.3,
  lookR: H + 0.6,
  fan: H + 0.95,
  wilt: H + 1.05,
  nose: H + 1.75,
  // p1: tabung gas 99% tawar + 1% bau
  jar: beat("p1", "hampir", 0.9),
  point: beat("p1", "semua", 1.1),
  stink: beat("p1", "gak", 3.0),
  // p2: bakteri usus → belerang → telur busuk
  gut: beat("p2", "baunya", 0.6),
  sulfur: beat("p2", "belerang", 2.1),
  bacteria: beat("p2", "bakteri", 3.0),
  egg: beat("p2", "telur", 4.1),
  // p3: empat makanan
  f1: beat("p3", "telur", 1.6),
  f2: beat("p3", "daging", 2.2),
  f3: beat("p3", "brokoli", 2.8),
  f4: beat("p3", "bawang", 3.6),
  sniff: beat("p3", "brokoli", 2.8) - 0.15,
  // tips: penghitung 1→20 + dokter
  count: beat("tips", "dua", 0.9),
  normal: beat("tips", "normal", 2.4),
  doctor: beat("tips", "perut", 3.9),
  // komen
  teamA: beat("komen", "ngaku", 0.5),
  teamB: beat("komen", "nuduh", 1.9),
};

/** dorongan kamera kecil di kata kunci */
export const PUNCHES = [BEATS.stink, BEATS.sulfur, BEATS.egg, BEATS.f4, BEATS.normal, BEATS.doctor];

export type ZoomTarget = "face";
/** Zoom macro: [mulai dorong, mulai tarik keluar, target]. */
export const ZOOMS: [number, number, ZoomTarget][] = [[BEATS.nose - 0.05, END("hook") - 0.3, "face"]];
