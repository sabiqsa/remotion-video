// Ketukan animasi (detik absolut), dijangkarkan ke kata narasi lewat `beat()`.
import type { DracinSpec } from "../brand/short/overlay";
import { beat, S } from "./script";

export const BEATS = {
  // hook: menoleh kiri → kanan → MEMBEKU (glitch, bayangan ganda) → "pernah…?"
  lookL: 0.15,
  lookR: 0.55,
  freeze: beat("hook", "kayak", 0.9),
  ever: beat("hook", "pernah", 1.8),
  // p1: tempat baru ≈ ingatan lama → gak sadar
  place: beat("p1", "tempat", 0.8),
  similar: beat("p1", "mirip", 1.7),
  unaware: beat("p1", "sadar", 3.6),
  // p2: otak mengecek folder ingatan → janggal!
  check: beat("p2", "ngecek", 1.0),
  odd: beat("p2", "janggal", 2.6),
  weird: beat("p2", "aneh", 3.8),
  // p3: grafik umur → capek → stres
  young: beat("p3", "anak", 1.6),
  tired: beat("p3", "capek", 3.2),
  stress: beat("p3", "stres", 3.9),
  // tips: 👍 normal → 🩺 dokter
  normal: beat("tips", "normal", 1.0),
  doctor: beat("tips", "dokter", 3.4),
  // komen
  teamA: beat("komen", "sering", 0.6),
  teamB: beat("komen", "jarang", 2.1),
};

export const PUNCHES = [BEATS.freeze, BEATS.similar, BEATS.odd, BEATS.young, BEATS.normal];
export const SHAKES = [{ at: BEATS.freeze, amp: 0.04 }, { at: BEATS.odd, amp: 0.025 }];

export const DRACIN: DracinSpec = {
  zoom: [0.1, 0.3, 0.5],
  release: 0.75,
  stamp: { at: BEATS.freeze, until: S("p1") - 0.15, text: "PERNAH??", size: 150 },
  vs: S("komen") + 0.5,
};
