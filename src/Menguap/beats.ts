// Ketukan animasi (detik absolut) yang dipakai bersama scene 3D, overlay, dan SFX.
// Dijangkarkan ke kata narasi lewat `beat()`, jadi ikut bergeser saat voiceover berubah.

import { beat, sceneById } from "./script";

const H = sceneById("hook").start;

export const BEATS = {
  // hook: rantai menguap A → si biru → B
  // teman A sudah menguap lebar sejak frame 0 (close-up pembuka)
  yawnA: H - 0.2,
  yawnMe: H + 1.0,
  yawnB: H + 1.9,
  // p1: mata lihat → otak menyala → mulut ikut
  see: beat("p1", "lihat", 1.2),
  brain: beat("p1", "otak", 2.6),
  copy: beat("p1", "meniru", 3.8),
  // p2: orang asing vs sahabat
  stranger: beat("p2", "makin", 0.8),
  friend: beat("p2", "gampang", 2.5),
  // p3: udara dingin masuk → suhu turun; menguap kecil
  cool: beat("p3", "mendinginkan", 1.7),
  drop: beat("p3", "otak", 2.4),
  miniYawn: beat("p3", "menguap", 0.7),
  // tips: tahan → gagal
  hold: beat("tips", "tahan", 0.4),
  fail: beat("tips", "habis", 3.1),
  // komen
  teamA: beat("komen", "ketularan", 2.0),
  teamB: beat("komen", "kebal", 3.0),
};

export const YAWNS = [BEATS.yawnA, BEATS.yawnMe, BEATS.yawnB];

/** dorongan kamera kecil di kata kunci */
export const PUNCHES = [BEATS.brain, BEATS.friend, BEATS.drop, BEATS.fail];

export type ZoomTarget = "face";
/** Zoom macro: [mulai dorong, mulai tarik keluar, target]. */
export const ZOOMS: [number, number, ZoomTarget][] = [[BEATS.yawnMe - 0.15, BEATS.yawnB - 0.15, "face"]];

/** Mode dracin: 3 zoom dramatis di pembuka (dung! dung! DUNG!), stempel kuas + gong di puncak hook, VS di komen. */
export const DRACIN = {
  zoom: [0.1, 0.3, 0.5],
  release: 0.85,
  stamp: { at: BEATS.yawnMe + 0.1, until: BEATS.yawnB - 0.05, text: "HOAAAM!!", size: 130 },
  vs: sceneById("komen").start + 0.5,
};
