// Ketukan animasi (detik absolut), dijangkarkan ke kata narasi lewat `beat()`.
import type { DracinSpec } from "../brand/short/overlay";
import { beat, S } from "./script";

export const BEATS = {
  // hook: garuk cepat sejak frame 0 → bekas merah melebar → "MAKIN GATAL!!"
  more: beat("hook", "makin", 1.3, 1.0),
  // p1: garuk = sakit kecil → gatal hilang sebentar (lega)
  pain: beat("p1", "sakit", 1.6),
  gone: beat("p1", "hilang", 3.4),
  // p2: otak melepas serotonin → sakit diredam
  sero: beat("p2", "serotonin", 1.4),
  calm: beat("p2", "redam", 2.6),
  // p3: serotonin menyalakan saraf gatal → gatal lagi (garuk lagi)
  ignite: beat("p3", "nyalain", 1.6),
  again: beat("p3", "gatal", 3.6, 3.0),
  // tips: kompres es → tepuk pelan → jangan garuk
  ice: beat("tips", "kompres", 1.1),
  pat: beat("tips", "tepuk", 2.6),
  dont: beat("tips", "jangan", 3.4),
  // komen
  teamA: beat("komen", "garuk", 0.6),
  teamB: beat("komen", "tahan", 1.6),
};

export const PUNCHES = [BEATS.more, BEATS.pain, BEATS.sero, BEATS.ignite, BEATS.ice];
export const SHAKES = [{ at: BEATS.more, amp: 0.03 }, { at: BEATS.again, amp: 0.025 }];

export const DRACIN: DracinSpec = {
  zoom: [0.1, 0.3, 0.5],
  release: 0.75,
  stamp: { at: BEATS.more, until: S("p1") - 0.15, text: "MAKIN GATAL!!", size: 110 },
  vs: S("komen") + 0.5,
};
