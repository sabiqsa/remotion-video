// Daftar efek suara (dipisah dari komponen supaya bisa dicek terukur tanpa React).
import { BEATS } from "./beats";

/** Efek suara: [detik, file, volume]. Puncak file −6 dBFS; narasi di-duck saat efek berbunyi. */
export const SFX: [number, string, number][] = [
  [BEATS.notif, "ding", 0.45],
  [BEATS.boss, "sting", 0.5],
  [BEATS.boss + 0.03, "whoosh", 0.2],
  [BEATS.alarm, "buzz", 0.4],
  [BEATS.three, "pop", 0.3],
  [BEATS.brain, "pop", 0.3],
  [BEATS.threat, "whoosh", 0.25],
  [BEATS.tiger, "growl", 0.5],
  [BEATS.adren, "rocket", 0.3],
  [BEATS.heart, "thud", 0.5],
  [BEATS.heart + 0.25, "thud", 0.4],
  [BEATS.breath, "huff", 0.4],
  [BEATS.muscle, "twitch", 0.35],
  [BEATS.sugar, "pop", 0.3],
  [BEATS.energy, "glint", 0.4],
  [BEATS.ready, "kaching", 0.35],
  [BEATS.eh, "boing", 0.3],
  [BEATS.good, "ding", 0.3],
  [BEATS.bad, "buzz", 0.35],
  [BEATS.t1, "click", 0.7],
  [BEATS.t2, "click", 0.7],
  [BEATS.t3, "click", 0.7],
  [BEATS.t4, "click", 0.7],
  [BEATS.psi, "ding", 0.3],
  [BEATS.teamA, "click", 0.9],
  [BEATS.teamB, "click", 0.9],
];
