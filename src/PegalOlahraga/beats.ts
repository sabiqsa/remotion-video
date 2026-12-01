// Ketukan animasi (detik absolut), dijangkarkan ke kata narasi lewat `beat()`.
import type { DracinSpec } from "../brand/short/overlay";
import { beat, S } from "./script";

export const BEATS = {
  // hook: kalender Senin → Rabu; coba angkat lengan → macet di tengah, gemetar → meringis
  cal: -0.3,
  lift: 0.45,
  stuck: beat("hook", "pegal", 1.0),
  // p1: angkat dumbel 3× → serabut otot robek kecil
  curl: beat("p1", "otot", 0.9),
  tear: beat("p1", "robekan", 1.5),
  // p2: perbaikan 🔧 → bengkak
  fix: beat("p2", "memperbaiki", 1.0),
  swell: beat("p2", "bengkak", 3.4),
  // p3: grafik H0 → H1 → H2 (puncak) → pegal, pijat bahu
  peak: beat("p3", "puncak", 1.6),
  sore: beat("p3", "pegal", 3.8),
  // tips: gerak ringan → naik pelan
  light: beat("tips", "ringan", 1.4),
  slow: beat("tips", "pelan", 3.0),
  // komen
  teamA: beat("komen", "rajin", 0.6),
  teamB: beat("komen", "rebahan", 1.8),
};

export const PUNCHES = [BEATS.stuck, BEATS.tear, BEATS.swell, BEATS.peak, BEATS.light];
export const SHAKES = [{ at: BEATS.stuck, amp: 0.035 }];

export const DRACIN: DracinSpec = {
  zoom: [0.1, 0.3, 0.5],
  release: 0.75,
  stamp: { at: BEATS.stuck, until: S("p1") - 0.15, text: "PEGALLL!!", size: 140 },
  vs: S("komen") + 0.5,
};
