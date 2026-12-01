// Ketukan animasi (detik absolut), dijangkarkan ke kata narasi lewat `beat()`.
import type { DracinSpec } from "../brand/short/overlay";
import { beat, S } from "./script";

export const BEATS = {
  // hook: keran menyala (currr) → mata melebar → gelisah, lompat-lompat kecil
  tap: 0.1,
  notice: beat("hook", "air", 0.9),
  urge: beat("hook", "kebelet", 1.5),
  // p1: 💧🔊 ↔ 🚽 dikaitkan rantai
  link: beat("p1", "ngaitin", 1.6),
  pee: beat("p1", "pipis", 3.0),
  // p2: 🧠 → ⚡ → kandung kemih
  signal: beat("p2", "sinyal", 2.4),
  bladder: beat("p2", "kandung", 3.2),
  // p3: meter kandung kemih → makin kebelet
  full: beat("p3", "penuh", 1.8),
  worse: beat("p3", "kebelet", 3.2),
  // tips: keran dimatikan, lega; trik untuk yang susah pipis
  hard: beat("tips", "susah", 1.4),
  flow: beat("tips", "ngalir", 3.2),
  // komen
  teamA: beat("komen", "kebelet", 0.8),
  teamB: beat("komen", "kebal", 1.8),
};

export const PUNCHES = [BEATS.urge, BEATS.link, BEATS.signal, BEATS.worse, BEATS.hard];
export const SHAKES = [{ at: BEATS.urge, amp: 0.03 }, { at: BEATS.worse, amp: 0.025 }];

export const DRACIN: DracinSpec = {
  zoom: [0.1, 0.3, 0.5],
  release: 0.75,
  stamp: { at: BEATS.urge, until: S("p1") - 0.15, text: "KEBELET!!", size: 140 },
  vs: S("komen") + 0.5,
};
