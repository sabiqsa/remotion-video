// Ketukan animasi (detik absolut), dijangkarkan ke kata narasi lewat `beat()`.
import type { DracinSpec } from "../brand/short/overlay";
import { beat, S } from "./script";

export const BEATS = {
  // hook: menangis sejak frame 0 → hidung meler → sroot (isak)
  runny: beat("hook", "meler", 1.4),
  // p1: 👁️ → dua jalan
  two: beat("p1", "cuma", 1.2),
  // p2: saluran mata → hidung, tetes mengalir sekali
  duct: beat("p2", "saluran", 1.2),
  nose: beat("p2", "hidung", 2.8),
  // p3: banyak air mata → ke hidung → kayak ingus
  lots: beat("p3", "banyak", 1.4),
  flow: beat("p3", "ngalir", 2.4),
  like: beat("p3", "ingus", 3.8),
  // tips: tisu → lap pelan
  tissue: beat("tips", "air", 1.0),
  wipe: beat("tips", "lap", 2.4),
  // komen
  teamA: beat("komen", "nangis", 0.7),
  teamB: beat("komen", "tahan", 1.8),
};

export const PUNCHES = [BEATS.runny, BEATS.two, BEATS.nose, BEATS.like, BEATS.wipe];
export const SHAKES = [{ at: BEATS.runny, amp: 0.03 }];

export const DRACIN: DracinSpec = {
  zoom: [0.1, 0.3, 0.5],
  release: 0.75,
  stamp: { at: BEATS.runny, until: S("p1") - 0.15, text: "MELER!!", size: 150 },
  vs: S("komen") + 0.5,
};
