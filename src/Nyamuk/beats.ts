// Ketukan animasi (detik absolut) yang dipakai bersama scene 3D, overlay, dan SFX.
// Dijangkarkan ke kata narasi lewat `beat()`, jadi ikut bergeser saat voiceover berubah.

import { beat, END, sceneById } from "./script";

const H = sceneById("hook").start;

export const BEATS = {
  // hook: nyamuk datang → hinggap → PLAK! → garuk-garuk; teman santai
  swarm: H + 0.1,
  land: H + 0.85,
  slap: H + 1.15,
  scratch: H + 1.55,
  // p1: hembus napas CO2 → nyamuk mendeteksi & berbelok
  breath: beat("p1", "napas", 1.6),
  radar: beat("p1", "karbon", 2.6),
  track: beat("p1", "jauh", 3.6),
  // p2: cium ketiak → bakteri → gelombang asam → magnet
  sniff: beat("p2", "bau", 0.8),
  bacteria: beat("p2", "bakteri", 1.8),
  acid: beat("p2", "beda", 3.0),
  magnet: beat("p2", "paling", 3.7),
  // p3: kamera panas → kunci target → lap keringat
  thermal: beat("p3", "badan", 0.6),
  lock: beat("p3", "keringetan", 1.8),
  wipe: beat("p3", "ketahuan", 3.3),
  // tips: 3 cara
  t1: beat("tips", "losion", 1.2),
  t2: beat("tips", "mandi", 2.4),
  t3: beat("tips", "kipas", 4.4),
  // komen
  teamA: beat("komen", "magnet", 1.2),
  teamB: beat("komen", "digigit", 2.8),
};

/** dorongan kamera kecil di kata kunci */
export const PUNCHES = [BEATS.radar, BEATS.magnet, BEATS.lock, BEATS.t3];

export type ZoomTarget = "face";
/** Zoom macro: [mulai dorong, mulai tarik keluar, target]. */
export const ZOOMS: [number, number, ZoomTarget][] = [[BEATS.slap - 0.05, END("hook") - 0.3, "face"]];
