// Ketukan animasi (detik absolut), dijangkarkan ke kata narasi lewat `beat()`.
import type { DracinSpec } from "../brand/short/overlay";
import { beat, S } from "./script";

export const BEATS = {
  // hook: menguap bangun → tangan menangkup mulut, hah! → cium → BAU (awan hijau)
  yawn: 0.05,
  cup: 0.75,
  stink: beat("hook", "bau", 1.6),
  // p1: meter air liur turun (siang → tidur) → mulut kering
  drop: beat("p1", "berkurang", 1.8),
  dry: beat("p1", "kering", 3.4),
  // p2: bakteri muncul berurutan → pesta 🎉 → gas bau
  bact: beat("p2", "bakteri", 0.9),
  party: beat("p2", "pesta", 1.4),
  gas: beat("p2", "gas", 3.0),
  // p3: kepala menengadah, mulut mangap (posisi tidur) → makin kering
  gape: beat("p3", "mangap", 1.6),
  drier: beat("p3", "kering", 2.8),
  // tips: sikat gigi → lidah → minum air
  brush: beat("tips", "sikat", 1.0),
  tongue: beat("tips", "lidah", 2.0),
  drink: beat("tips", "minum", 3.1),
  // komen
  teamA: beat("komen", "sikat", 0.9),
  teamB: beat("komen", "sarapan", 2.0),
};

export const PUNCHES = [BEATS.stink, BEATS.drop, BEATS.party, BEATS.gape, BEATS.drink];
export const SHAKES = [{ at: BEATS.stink, amp: 0.04 }, { at: BEATS.party, amp: 0.02 }];

export const DRACIN: DracinSpec = {
  zoom: [0.1, 0.3, 0.5],
  release: 0.75,
  stamp: { at: BEATS.stink, until: S("p1") - 0.15, text: "BAU!!", size: 170 },
  vs: S("komen") + 0.5,
};
