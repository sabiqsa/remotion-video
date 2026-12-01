// Ketukan animasi (detik absolut) yang dipakai bersama scene 3D, overlay, dan SFX.
// Dijangkarkan ke kata narasi lewat `beat()`, jadi ikut bergeser saat voiceover berubah.

import { beat, sceneById } from "./script";

const H = sceneById("hook").start;

export const BEATS = {
  // hook: tangan sudah menutup telinga sejak frame 0, not terus muncul mengitari kepala, geleng sekali
  shake: beat("hook", "nempel", 0.9),
  loop: beat("hook", "terus", 1.9),
  notes: [H + 0.05, H + 0.35, H + 0.65, H + 0.95, H + 1.25, H + 1.55],
  // p1: penghitung putar 1× → 99× → panah ulang berputar sekali, kepala mengangguk ikut irama
  play: beat("p1", "lagu", 1.8),
  count: beat("p1", "sering", 2.1),
  hafal: beat("p1", "hafal", 3.3),
  ulang: beat("p1", "ulang", 4.1),
  // p2: bar lagu berhenti di tengah → otak penasaran (garuk kepala) → potongan hilang berkedip
  cut: beat("p2", "sepotong", 1.4),
  curious: beat("p2", "penasaran", 2.2),
  seek: beat("p2", "lanjutannya", 3.0),
  // p3: tangga nada cepat → simpel → satu not meloncat beda
  fast: beat("p3", "cepat", 2.5),
  simple: beat("p3", "simpel", 3.4),
  odd: beat("p3", "beda", 5.0),
  // tips: permen ke mulut → kunyah → gelembung → POP → bar lagu penuh ✓
  gum: beat("tips", "tipsnya", 0.3),
  chew: beat("tips", "kunyah", 1.5),
  // gelembung butuh ±0.8 dtk untuk membesar supaya terbaca → dijangkarkan ke kunyah, bukan ke kata berikutnya
  bubble: beat("tips", "kunyah", 1.5) + 0.7,
  pop: beat("tips", "kunyah", 1.5) + 1.5,
  full: beat("tips", "habis", 3.4) + 0.3,
  // komen
  teamA: beat("komen", "tiktok", 0.7),
  teamB: beat("komen", "jadul", 2.0),
};

/** dorongan kamera kecil di kata kunci */
export const PUNCHES = [BEATS.loop, BEATS.ulang, BEATS.cut, BEATS.odd, BEATS.pop];

/** Mode dracin: 3 zoom dramatis di pembuka (dung! dung! DUNG!), stempel kuas + gong di puncak hook, VS di komen. */
export const DRACIN = {
  zoom: [0.1, 0.3, 0.5],
  release: 0.75,
  stamp: { at: BEATS.shake, until: sceneById("p1").start - 0.15, text: "NEMPEL!!", size: 150 },
  vs: sceneById("komen").start + 0.5,
};
