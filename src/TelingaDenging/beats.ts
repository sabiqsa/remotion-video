// Ketukan animasi (detik absolut), dijangkarkan ke kata narasi lewat `beat()`.
import type { DracinSpec } from "../brand/short/overlay";
import { beat, S } from "./script";

export const BEATS = {
  // hook: santai → NGIIING → membeku, telunjuk ke telinga, kepala miring
  ring: 0.35,
  freeze: beat("hook", "telinga", 0.9),
  // p1: koklea → sel rambut muncul berurutan
  cells: beat("p1", "rambut", 1.8),
  catch: beat("p1", "penangkap", 2.8),
  // p2: capek / suara keras → sel bengkok → sinyal ngawur
  tired: beat("p2", "capek", 0.9),
  loud: beat("p2", "keras", 2.0),
  wild: beat("p2", "ngawur", 3.6),
  // p3: otak menerjemahkan → nging
  brain: beat("p3", "otak", 0.8),
  nging: beat("p3", "nging", 2.4),
  // tips: sebentar normal 👍 → lama → dokter
  normal: beat("tips", "normal", 1.2),
  doctor: beat("tips", "dokter", 3.4),
  // komen
  teamA: beat("komen", "sering", 0.6),
  teamB: beat("komen", "jarang", 1.7),
};

export const PUNCHES = [BEATS.freeze, BEATS.cells, BEATS.wild, BEATS.nging, BEATS.normal];
export const SHAKES = [{ at: BEATS.ring, amp: 0.03 }, { at: BEATS.loud, amp: 0.035 }];

export const DRACIN: DracinSpec = {
  zoom: [0.1, 0.3, 0.5],
  release: 0.75,
  stamp: { at: BEATS.freeze, until: S("p1") - 0.15, text: "NGIIING!!", size: 130 },
  vs: S("komen") + 0.5,
};
