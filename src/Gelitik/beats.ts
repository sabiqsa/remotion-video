// Ketukan animasi (detik absolut), dijangkarkan ke kata narasi lewat `beat()`.
import type { DracinSpec } from "../brand/short/overlay";
import { beat, S } from "./script";

export const BEATS = {
  // hook: bulu menggelitik hidung sendiri (3 sapuan) → muka datar → "😐"
  tickle: 0.15,
  flat: beat("hook", "sendiri", 2.0),
  // p1: tangan diangkat & dilihat; otak: "aku tahu!"
  know: beat("p1", "tahu", 1.2),
  move: beat("p1", "gerakan", 2.2),
  // p2: bulu di pipi; otak kecil menebak 🔮 → meter geli turun
  guess: beat("p2", "nebak", 1.5),
  damp: beat("p2", "diredam", 2.9),
  // p3: kejutan ✓ vs ketebak ✗ → angkat bahu
  surprise: beat("p3", "kejutan", 1.4),
  predicted: beat("p3", "ketebak", 2.9),
  shrug: beat("p3", "geli", 3.6, 2.5),
  // tips: teman datang menggelitik → NGAKAK → coba sendiri → datar lagi
  friend: beat("tips", "digelitik", 0.6),
  laugh: beat("tips", "ngakak", 1.8),
  self: beat("tips", "sendiri", 3.2),
  // komen
  teamA: beat("komen", "gelian", 0.6),
  teamB: beat("komen", "kebal", 1.7),
};

export const PUNCHES = [BEATS.flat, BEATS.know, BEATS.damp, BEATS.predicted, BEATS.laugh];
export const SHAKES = [
  { at: BEATS.laugh, amp: 0.03 },
  { at: BEATS.laugh + 0.35, amp: 0.02 },
];

export const DRACIN: DracinSpec = {
  zoom: [0.1, 0.3, 0.5],
  release: 0.75,
  stamp: { at: BEATS.flat, until: S("p1") - 0.15, text: "GAK MEMPAN!!", size: 110 },
  vs: S("komen") + 0.5,
};
