// Ketukan animasi (detik absolut) yang dipakai bersama scene 3D, overlay, dan SFX.
// Dijangkarkan ke kata narasi lewat `beat()`, jadi ikut bergeser saat voiceover berubah.

import { beat, sceneById } from "./script";

const H = sceneById("hook").start;

export const BEATS = {
  // hook: frame 0 sudah "ha—" mau bersin (kepala mendongak), tarik keluar, HACHOO, gosok hidung, lihat matahari lagi
  ha: H - 0.1,
  achoo: H + 0.75,
  rub: H + 1.35,
  look: H + 1.95,
  ha2: H + 2.4,
  // p1: sinar masuk mata → saraf mata & hidung dempetan → sinyal bocor → otak "gatal?" → bersin kecil
  light: beat("p1", "saraf", 0.9),
  eye: beat("p1", "mata", 1.3),
  nose: beat("p1", "hidung", 1.9),
  leak: beat("p1", "dempetan", 2.4),
  brain: beat("p1", "otak", 3.2),
  itch: beat("p1", "gatal", 4.3),
  // p2: DNA → kartu ortu bersin → koin dilempar → mendarat 50%
  dna: beat("p2", "turunan", 1.0),
  parent: beat("p2", "orang", 2.2),
  coin: beat("p2", "peluangmu", 3.2),
  land: beat("p2", "separuh", 3.8),
  // p3: 4 orang muncul berurutan → satu menyala & bersin → "1 dari 4"
  crowd: beat("p3", "sendiri", 1.3),
  one: beat("p3", "satu", 2.2),
  four: beat("p3", "empat", 2.8),
  sneeze3: beat("p3", "ngalamin", 3.3),
  // tips: ambil kacamata hitam → pakai → matahari berkilat, tidak bersin → jempol → ikon mobil
  grab: beat("tips", "pakai", 1.4),
  wear: beat("tips", "kacamata", 1.8) + 0.3,
  flash: beat("tips", "hitam", 2.3) + 0.25,
  car: beat("tips", "nyetir", 3.5),
  // komen
  teamA: beat("komen", "hachoo", 0.9),
  teamB: beat("komen", "kebal", 1.9),
};

/** dorongan kamera kecil di kata kunci */
export const PUNCHES = [BEATS.leak, BEATS.land, BEATS.four, BEATS.flash];

export type ZoomTarget = "face";
/** Zoom macro: [mulai dorong, mulai tarik keluar, target] — p1 dari "mata" sampai bersin kecil. */
export const ZOOMS: [number, number, ZoomTarget][] = [[BEATS.eye - 0.25, BEATS.brain + 0.1, "face"]];

/** Mode dracin: 3 zoom dramatis sebelum bersin (dung! dung! DUNG!), lepas tepat sebelum HACHOO, lalu VS di komen. */
export const DRACIN = {
  zoom: [0.1, 0.3, 0.5],
  release: BEATS.achoo - 0.04,
  vs: sceneById("komen").start + 0.5,
};
