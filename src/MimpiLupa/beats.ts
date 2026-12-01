// Ketukan animasi (detik absolut), dijangkarkan ke kata narasi lewat `beat()`.
import type { DracinSpec } from "../brand/short/overlay";
import { beat, S } from "./script";

export const BEATS = {
  // hook: bermimpi (gelembung 🦄🏰🍕) → bangun → gelembung PECAH → garuk kepala, bingung
  dream: -0.4,
  wake: beat("hook", "cepat", 1.1),
  forget: beat("hook", "lupa", 1.8),
  // p1: meter zat ingatan rendah
  low: beat("p1", "rendah", 3.0),
  // p2: buku catatan kosong → ✗ → arsip terkunci
  note: beat("p2", "dicatat", 1.3),
  archive: beat("p2", "panjang", 3.0),
  // p3: bangun → kartu lain menimpa mimpi
  think: beat("p3", "mikir", 1.6),
  cover: beat("p3", "ketimpa", 3.6),
  // tips: buku + pensil, menulis
  write: beat("tips", "tulis", 1.2),
  before: beat("tips", "sebelum", 3.0),
  // komen
  teamA: beat("komen", "ingat", 0.6),
  teamB: beat("komen", "lupa", 1.8),
};

export const PUNCHES = [BEATS.wake, BEATS.low, BEATS.note, BEATS.cover, BEATS.write];
export const SHAKES = [{ at: BEATS.wake, amp: 0.04 }];

export const DRACIN: DracinSpec = {
  zoom: [0.1, 0.3, 0.5],
  release: 0.75,
  stamp: { at: BEATS.wake, until: S("p1") - 0.15, text: "HILANG!!", size: 150 },
  vs: S("komen") + 0.5,
};
