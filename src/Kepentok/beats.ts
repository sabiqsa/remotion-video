// Ketukan animasi (detik absolut), dijangkarkan ke kata narasi lewat `beat()`.
import type { DracinSpec } from "../brand/short/overlay";
import { beat, S } from "./script";

export const BEATS = {
  // hook: kaki kanan menendang kaki meja → DUK! → melompat 3× sambil meringis
  hit: 0.3,
  hops: [0.6, 1.15, 1.7],
  // p1: lihat ke jari kaki; saraf menyala; bantalan tipis
  nerve: beat("p1", "saraf", 1.6),
  thin: beat("p1", "tipis", 3.4),
  // p2: kaki diayun cepat sekali → tenaga besar
  swing: beat("p2", "ngayun", 1.2),
  force: beat("p2", "tenaga", 2.2),
  // p3: tajam (sentak) → nyut-nyut (3 denyut)
  sharp: beat("p3", "tajam", 2.4),
  throb: beat("p3", "nyut", 3.4),
  // tips: gosok → redam
  rub: beat("tips", "gosok", 0.9),
  calm: beat("tips", "redam", 3.4),
  // komen
  teamA: beat("komen", "teriak", 0.6),
  teamB: beat("komen", "nahan", 1.6),
};

export const PUNCHES = [BEATS.hit, BEATS.nerve, BEATS.force, BEATS.sharp, BEATS.calm];
export const SHAKES = [
  { at: BEATS.hit, amp: 0.07 },
  ...BEATS.hops.map((at) => ({ at: at + 0.32, amp: 0.015 })),
  { at: BEATS.force, amp: 0.03 },
  { at: BEATS.sharp, amp: 0.025 },
];

export const DRACIN: DracinSpec = {
  zoom: [0.45, 0.65, 0.85],
  release: 1.4,
  stamp: { at: BEATS.hit + 0.05, until: S("p1") - 0.15, text: "ADUHHH!!", size: 140 },
  vs: S("komen") + 0.5,
};
