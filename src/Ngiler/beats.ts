// Ketukan animasi (detik absolut), dijangkarkan ke kata narasi lewat `beat()`.
import type { DracinSpec } from "../brand/short/overlay";
import { beat, S } from "./script";

export const BEATS = {
  // hook: tertidur miring, mulut mangap → air liur menetes panjang → tersentak bangun, lap mulut
  drip: 0.2,
  wake: beat("hook", "tidur", 1.7),
  // p1: pabrik air liur jalan terus
  make: beat("p1", "dibuat", 1.6),
  // p2: otot mulut rileks → jarang nelan
  relax: beat("p2", "rileks", 2.0),
  swallow: beat("p2", "nelan", 3.1),
  // p3: miring → mangap → keluar
  tilt: beat("p3", "miring", 1.0),
  gape: beat("p3", "mangap", 1.6),
  out: beat("p3", "keluar", 2.8),
  // tips: telentang → hidung mampet → dokter
  back: beat("tips", "telentang", 0.9),
  nose: beat("tips", "mampet", 2.8),
  doctor: beat("tips", "dokter", 3.8),
  // komen
  teamA: beat("komen", "sering", 0.6),
  teamB: beat("komen", "pernah", 1.6),
};

export const PUNCHES = [BEATS.wake, BEATS.make, BEATS.relax, BEATS.out, BEATS.back];
export const SHAKES = [{ at: BEATS.wake, amp: 0.045 }];

export const DRACIN: DracinSpec = {
  zoom: [0.1, 0.3, 0.5],
  release: 0.75,
  stamp: { at: BEATS.wake, until: S("p1") - 0.15, text: "NGILER!!", size: 150 },
  vs: S("komen") + 0.5,
};
