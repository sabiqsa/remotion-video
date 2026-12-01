// Ketukan animasi (detik absolut), dijangkarkan ke kata narasi lewat `beat()`.
import type { DracinSpec } from "../brand/short/overlay";
import { beat, S } from "./script";

export const BEATS = {
  // hook: kuku digores ke bawah 2× (garis muncul) → si biru tutup telinga & merinding
  scratch1: 0.05,
  scratch2: 1.25,
  cringe: beat("hook", "ngilu", 1.8),
  // p1: kurva frekuensi → pita 2–4 kHz menyala → telinga paling peka
  freq: beat("p1", "frekuensi", 1.8),
  peka: beat("p1", "peka", 2.9),
  // p2: lubang telinga → diperkeras
  canal: beat("p2", "lubang", 1.1),
  loud: beat("p2", "keras", 2.6),
  // p3: amigdala menyala → bahaya!
  emo: beat("p3", "emosi", 1.2),
  danger: beat("p3", "bahaya", 3.2),
  // tips: tutup telinga → menjauh → jangan dicoba
  cover: beat("tips", "tutup", 0.9),
  away: beat("tips", "jauhin", 1.9),
  dont: beat("tips", "jangan", 2.6),
  // komen
  teamA: beat("komen", "ngilu", 0.6),
  teamB: beat("komen", "biasa", 1.7),
};

export const PUNCHES = [BEATS.cringe, BEATS.peka, BEATS.loud, BEATS.danger, BEATS.cover];
export const SHAKES = [
  { at: BEATS.scratch1 + 0.2, amp: 0.02 },
  { at: BEATS.cringe, amp: 0.04 },
  { at: BEATS.danger, amp: 0.03 },
];

export const DRACIN: DracinSpec = {
  zoom: [0.45, 0.65, 0.85],
  release: 1.5,
  stamp: { at: BEATS.cringe, until: S("p1") - 0.15, text: "NGILUUU!!", size: 130 },
  vs: S("komen") + 0.5,
};
