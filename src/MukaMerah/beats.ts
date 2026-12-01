// Ketukan animasi (detik absolut), dijangkarkan ke kata narasi lewat `beat()`.
import type { DracinSpec } from "../brand/short/overlay";
import { beat, S } from "./script";

export const BEATS = {
  // hook: "ciee~" → merah naik dari leher ke dahi → tutup pipi (malu)
  ciee: 0.1,
  red: beat("hook", "merah", 0.9),
  shy: beat("hook", "malu", 1.5),
  // p1: adrenalin → jantung berdebar 3×
  adren: beat("p1", "adrenalin", 1.2),
  // p2: pembuluh melebar → darah mengalir
  widen: beat("p2", "melebar", 2.1),
  flow: beat("p2", "ngalir", 3.4),
  // p3: kulit tipis → banyak pembuluh → kelihatan
  thin: beat("p3", "tipis", 1.4),
  many: beat("p3", "banyak", 2.2),
  seen: beat("p3", "kelihatan", 3.5),
  // tips: tenang → jujur 👍
  calm: beat("tips", "tenang", 0.5),
  honest: beat("tips", "jujur", 2.6),
  // komen
  teamA: beat("komen", "merah", 0.7),
  teamB: beat("komen", "datar", 1.9),
};

export const PUNCHES = [BEATS.red, BEATS.adren, BEATS.widen, BEATS.seen, BEATS.honest];
export const SHAKES = [{ at: BEATS.shy, amp: 0.025 }];

export const DRACIN: DracinSpec = {
  zoom: [0.1, 0.3, 0.5],
  release: 0.75,
  stamp: { at: BEATS.shy, until: S("p1") - 0.15, text: "MALUUU!!", size: 140 },
  vs: S("komen") + 0.5,
};
