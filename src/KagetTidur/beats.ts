// Ketukan animasi (detik absolut), dijangkarkan ke kata narasi lewat `beat()`.
import type { DracinSpec } from "../brand/short/overlay";
import { beat, S } from "./script";

export const BEATS = {
  // hook: frame 0 sudah terkantuk (Z sudah ada) → TERSENTAK di 0.3 dtk → bertanya sambil pegang dada;
  // kata "beneran" = sentakan ulang kecil + stempel KAGET!!
  z: [-0.3, -0.15, 0.0],
  droop: -0.5,
  jolt: 0.3,
  kaget: beat("hook", "beneran", 2.3),
  // p1: setengah sadar (mata sayu, kepala terangguk pelan) → otot rileks → badan merosot, mata terpejam → otak: "jatuh!?"
  half: beat("p1", "setengah", 2.4),
  relax: beat("p1", "rileks", 1.4),
  sudden: beat("p1", "mendadak", 1.9),
  fall: beat("p1", "jatuh", 3.6),
  // p2: refleks → sentakan kedua → aman
  reflex: beat("p2", "refleks", 1.2),
  jerk: beat("p2", "nyentak", 1.6),
  safe: beat("p2", "beneran", 3.2),
  // p3: capek → stres → kafein (minum kopi) → makin sering
  tired: beat("p3", "capek", 0.9),
  stress: beat("p3", "stres", 1.5),
  coffee: beat("p3", "kafein", 2.4),
  often: beat("p3", "sering", 3.3),
  // tips: kopi ditaruh → jam → 👍
  noCoffee: beat("tips", "kopi", 1.2),
  sameTime: beat("tips", "jam", 2.4),
  normal: beat("tips", "normal", 3.4),
  // komen
  teamA: beat("komen", "sering", 0.6),
  teamB: beat("komen", "pernah", 1.6),
};

export const PUNCHES = [BEATS.jolt, BEATS.kaget, BEATS.fall, BEATS.jerk, BEATS.coffee, BEATS.normal];
export const SHAKES = [
  { at: BEATS.jolt, amp: 0.06 },
  { at: BEATS.fall, amp: 0.02 },
  { at: BEATS.jerk, amp: 0.035 },
];

export const DRACIN: DracinSpec = {
  zoom: [0.1, 0.3, 0.5],
  release: 0.75,
  stamp: { at: BEATS.kaget, until: S("q1") - 0.15, text: "KAGET!!", size: 150 },
  vs: S("komen") + 0.5,
};

